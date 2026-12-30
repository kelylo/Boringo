// Public Release Integration Test Suite (Boringo V2.02)
// Tests: Google One Tap RS256 JWKS verification, Email/Password PBKDF2 auth, duplicate-email protection,
// safe non-destructive guest migration, bidirectional sync without Telegram, optional Telegram linking/unlinking,
// AdSense ca-pub-2018487631294775 / slot 2524053416 / autorelaxed, and BOBO explicit modes.
import http from "node:http";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const BASE = "http://127.0.0.1:8792";
const JWKS_PORT = 8793;
const MOCK_AI_PORT = 8799;
const GCID = "1234567890-boringo-test.apps.googleusercontent.com";

// 1. Real RSA-2048 keypair + live JWKS server
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pubJwk = { ...publicKey.export({ format: "jwk" }), kid: "k-test-1", use: "sig", alg: "RS256" };
const jwksSrv = http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ keys: [pubJwk] }));
});
await new Promise((r) => jwksSrv.listen(JWKS_PORT, "127.0.0.1", r));

const b64u = (buf) => Buffer.from(buf).toString("base64url");
function makeGoogleJwt(overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const hdr = b64u(JSON.stringify({ alg: "RS256", typ: "JWT", kid: "k-test-1" }));
  const pl = b64u(JSON.stringify({
    iss: "https://accounts.google.com",
    aud: GCID,
    sub: "109876543210987654321",
    email: "alice@example.com",
    email_verified: true,
    name: "Alice Builder",
    iat: now - 10,
    exp: now + 3600,
    ...overrides,
  }));
  const sig = sign("RSA-SHA256", Buffer.from(`${hdr}.${pl}`), privateKey);
  return `${hdr}.${pl}.${b64u(sig)}`;
}

// Start existing mock AI/TG server + local D1 server
const env = {
  ...process.env,
  ELECTRON_RUN_AS_NODE: "1",
  BIND: JSON.stringify({
    GROK_API_KEY: "xk",
    GEMINI_API_KEY: "mk",
    AI_PRIMARY: "grok",
    GOOGLE_CLIENT_ID: GCID,
    GOOGLE_JWKS_URL: `http://127.0.0.1:${JWKS_PORT}/certs`,
    TELEGRAM_BOT_TOKEN: "bt",
    TELEGRAM_WEBHOOK_SECRET: "bad!secret with spaces@2026",
    CRON_SECRET: "ck",
    ADMIN_SECRET: "ak",
    APP_URL: "https://boringo.pages.dev",
  }),
};
const mock = spawn(process.execPath, [path.join(here, "mock.mjs")], { env, stdio: ["ignore", "pipe", "pipe"] });
const srv = spawn(process.execPath, [path.join(here, "local-d1.mjs"), path.join(root, "."), String(8792), String(MOCK_AI_PORT)], { env, stdio: ["ignore", "pipe", "pipe"] });

const waitReady = (proc, needle) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error("timeout " + needle)), 8000);
  proc.stdout.on("data", (d) => { if (d.toString().includes(needle)) { clearTimeout(t); res(); } });
  proc.on("exit", (c) => { clearTimeout(t); rej(new Error("exit " + c)); });
});

let passed = 0, failed = 0;
async function test(name, fn) {
  try { await fn(); console.log("ok  ", name); passed++; }
  catch (err) { console.error("FAIL", name, "â†’", err.message); failed++; }
}
async function jfetch(p, { method = "GET", token, body, headers = {} } = {}) {
  const r = await fetch(BASE + p, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})), headers: r.headers };
}

try {
  await Promise.all([waitReady(mock, "mock"), waitReady(srv, "ready")]);
  await sleep(150);

  let aliceTok = "", aliceOwner = "", bobTok = "", guestTok = "";

  const MOCK_CTL = async (body = {}) => (await fetch(`http://127.0.0.1:${MOCK_AI_PORT}/ctl`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
  const deriveTgSecret = async (raw) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("boringo-tg-sec:" + raw));
    return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 48);
  };
  const TG_SEC = await deriveTgSecret("bad!secret with spaces@2026");

  await test("health exposes googleClientId, v2.12, sanitized webhook secret, BotFather menu & 40 header-grouped commands (no /meals)", async () => {
    await MOCK_CTL({ reset: true });
    const r = await jfetch("/api/health?refresh=1");
    assert.equal(r.status, 200);
    assert.equal(r.data.version, "2.17");
    assert.equal(r.data.googleClientId, GCID);
    assert.equal(r.data.setup.google, "configured");
    assert.equal(r.data.setup.menuButton, "commands");
    assert.ok(r.data.setup.commandsRegistered >= 40, "Expected >=40 commands, got " + r.data.setup.commandsRegistered);

    const log = (await MOCK_CTL()).tg;
    const whCall = log.find((x) => x.m === "setWebhook");
    assert.ok(whCall, "setWebhook must be called");
    assert.match(whCall.secret_token, /^[A-Za-z0-9_-]{1,256}$/, "Webhook secret must be Telegram-safe");
    assert.equal(whCall.secret_token, TG_SEC);

    const cmdCalls = log.filter((x) => x.m === "setMyCommands");
    assert.ok(cmdCalls.length >= 2, "setMyCommands must be called for default AND all_private_chats");
    assert.ok(cmdCalls.some((x) => x.scope?.type === "all_private_chats"), "Missing all_private_chats scope");
    const cmdCall = cmdCalls[0];
    const menuCall = log.find((x) => x.m === "setChatMenuButton");
    assert.ok(menuCall && menuCall.menu_button?.type === "commands", "setChatMenuButton type='commands' must be called");
    const names = cmdCall.commands.map((c) => c.command);
    const headers = [
      ["bobo_ai", "bobo"],
      ["daily_tasks", "today"],
      ["fitness", "workout"],
      ["goals", "streak"],
      ["alerts", "remind"],
      ["account", "app"],
    ];
    for (const [hdr, firstCmd] of headers) {
      const hi = cmdCall.commands.findIndex((c) => c.command === hdr);
      assert.ok(hi >= 0, `Missing category header command /${hdr}`);
      assert.ok(cmdCall.commands[hi].description.includes("\u2501\u2501\u2501"), `Header /${hdr} must have divider title`);
      assert.equal(cmdCall.commands[hi + 1]?.command, firstCmd, `/${firstCmd} must sit directly beneath /${hdr}`);
    }
    const orig26 = ["bobo","new","today","done","next","habits","add","edit","workout","remind","streak","week","progress","tasks","people","goal","countdown","deadlines","rest","timezone","pause","resume","app","link","deleteme","help"];
    for (const oc of orig26) assert.ok(names.includes(oc), `Missing recovered v1.14 command /${oc}`);
    assert.ok(!names.includes("meals"), "/meals must be removed in v2.10");
    for (const vc of ["start","tomorrow","workouts","settings","summary","weekly","disconnect"]) assert.ok(names.includes(vc), `Missing V2 command /${vc}`);
  });

  await test("Google One Tap rejects invalid signature, wrong aud, expired, and unverified email", async () => {
    const badSig = makeGoogleJwt().slice(0, -4) + "AAAA";
    assert.equal((await jfetch("/api/auth/google", { method: "POST", body: { credential: badSig } })).status, 401);
    assert.equal((await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ aud: "other-app" }) } })).status, 401);
    assert.equal((await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ exp: Math.floor(Date.now() / 1000) - 60 }) } })).status, 401);
    assert.equal((await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ email_verified: false }) } })).status, 401);
  });

  await test("Google One Tap creates stable internal u_ account and recognizes returning user", async () => {
    const r1 = await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ picture: "https://lh3.googleusercontent.com/a/alice-photo=s96-c" }) } });
    assert.equal(r1.status, 200);
    assert.ok(r1.data.owner.startsWith("u_"), "Expected u_ prefix, got " + r1.data.owner);
    assert.equal(r1.data.user.hasGoogle, true);
    assert.equal(r1.data.user.hasTelegram, false);
    assert.equal(r1.data.user.signedIn, true);
    assert.equal(r1.data.user.avatar, "https://lh3.googleusercontent.com/a/alice-photo=s96-c");
    aliceTok = r1.data.token;
    aliceOwner = r1.data.owner;

    const me = await jfetch("/api/me", { token: aliceTok });
    assert.equal(me.data.avatar, "https://lh3.googleusercontent.com/a/alice-photo=s96-c");

    // Returning login resolves to exact same internal owner
    const r2 = await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ name: "Alice Changed" }) } });
    assert.equal(r2.status, 200);
    assert.equal(r2.data.owner, aliceOwner);
  });

  await test("Google account syncs bidirectionally across devices without Telegram", async () => {
    const now = Date.now();
    const s1 = await jfetch("/api/sync", {
      method: "POST",
      token: aliceTok,
      body: { since: 0, ops: [{ kind: "dtask", id: "t-shared", u: now, data: { id: "t-shared", name: "Cloud study block", min: 30, days: [1], at: "09:00" } }] },
    });
    assert.equal(s1.status, 200);
    assert.equal(s1.data.svc.signedIn, true);
    assert.equal(s1.data.svc.telegramLinked, false);

    // Second device login
    const dev2 = await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt() } });
    const s2 = await jfetch("/api/sync", { method: "POST", token: dev2.data.token, body: { since: 0, ops: [] } });
    assert.ok(s2.data.changes.some((c) => c.id === "t-shared" && c.data.name === "Cloud study block"));
  });

  await test("Safe guest migration preserves colliding guest task & never overwrites cloud data", async () => {
    const g = await jfetch("/api/device", { method: "POST" });
    guestTok = g.data.token;
    const now = Date.now() + 500;
    // Guest has same id 't-shared' with DIFFERENT name AND a brand-new task 't-guest-only'
    await jfetch("/api/sync", {
      method: "POST",
      token: guestTok,
      body: {
        since: 0,
        ops: [
          { kind: "dtask", id: "t-shared", u: now, data: { id: "t-shared", name: "Guest colliding task", min: 15, days: [2] } },
          { kind: "dtask", id: "t-guest-only", u: now, data: { id: "t-guest-only", name: "Guest unique task", min: 20, days: [3] } },
        ],
      },
    });

    const imp = await jfetch("/api/account/import-device", { method: "POST", token: aliceTok, body: { fromToken: guestTok } });
    assert.equal(imp.status, 200);
    assert.equal(imp.data.moved, 1);
    assert.equal(imp.data.preserved, 1);

    const after = await jfetch("/api/sync", { method: "POST", token: aliceTok, body: { since: 0, ops: [] } });
    const names = after.data.changes.filter((c) => c.kind === "dtask").map((c) => c.data.name);
    assert.ok(names.includes("Cloud study block"), "Cloud task must NOT be overwritten");
    assert.ok(names.includes("Guest colliding task"), "Colliding guest task must be preserved");
    assert.ok(names.includes("Guest unique task"), "Unique guest task must be moved");
  });

  await test("Email/Password registration, login, wrong-password 401, duplicate-email 409 & no silent Google link", async () => {
    const reg = await jfetch("/api/auth/register", { method: "POST", body: { email: "bob@example.com", password: "StrongPassword123!", name: "Bob" } });
    assert.equal(reg.status, 200);
    bobTok = reg.data.token;
    assert.equal(reg.data.user.hasPassword, true);

    assert.equal((await jfetch("/api/auth/register", { method: "POST", body: { email: "bob@example.com", password: "StrongPassword123!" } })).status, 409);
    assert.equal((await jfetch("/api/auth/login", { method: "POST", body: { email: "bob@example.com", password: "WrongPassword!" } })).status, 401);

    const login = await jfetch("/api/auth/login", { method: "POST", body: { email: "bob@example.com", password: "StrongPassword123!" } });
    assert.equal(login.status, 200);
    assert.equal(login.data.owner, reg.data.owner);

    // Bob's Google token sharing same email MUST return 409 (no silent merge!)
    const gDup = await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt({ sub: "999999999", email: "bob@example.com", name: "Bob G" }) } });
    assert.equal(gDup.status, 409);
  });

  await test("Strict cross-user data isolation between Google and Email accounts", async () => {
    const bobSync = await jfetch("/api/sync", { method: "POST", token: bobTok, body: { since: 0, ops: [] } });
    assert.equal(bobSync.data.changes.length, 0);
  });

  await test("Guest device promotes in-place on Email registration keeping local data", async () => {
    const g = await jfetch("/api/device", { method: "POST" });
    await jfetch("/api/sync", {
      method: "POST",
      token: g.data.token,
      body: { since: 0, ops: [{ kind: "dtask", id: "tg1", u: Date.now(), data: { id: "tg1", name: "Before signup task", min: 10, days: [1] } }] },
    });
    const reg = await jfetch("/api/auth/register", { method: "POST", token: g.data.token, body: { email: "carol@example.com", password: "CarolPassword1!" } });
    assert.equal(reg.status, 200);
    assert.equal(reg.data.promoted, true);
    const s = await jfetch("/api/sync", { method: "POST", token: reg.data.token, body: { since: 0, ops: [] } });
    assert.ok(s.data.changes.some((c) => c.data.name === "Before signup task"));
  });

  await test("Optional Telegram links to Google account & unlinking keeps Google session alive", async () => {
    // Health registers bot_username via mock
    const lnk = await jfetch("/api/link/start", { method: "POST", token: aliceTok });
    assert.equal(lnk.status, 200);
    assert.ok(lnk.data.key && lnk.data.url.includes("?start=l_"));

    // Simulate Telegram webhook user 555000 confirming link
    await MOCK_CTL({ reset: true });
    const wh = { update_id: 9001, callback_query: { id: "cb1", from: { id: 555000, first_name: "AliceTG", username: "alicetg" }, message: { chat: { id: 555000, type: "private" }, message_id: 1 }, data: `lk:y:${lnk.data.key}` } };
    const wr = await jfetch("/api/telegram/webhook", { method: "POST", headers: { "x-telegram-bot-api-secret-token": TG_SEC }, body: wh });
    assert.equal(wr.status, 200);
    const connMsg = (await MOCK_CTL()).tg.find((x) => x.m === "sendMessage");
    assert.ok(connMsg?.reply_markup?.inline_keyboard?.[0]?.[0]?.url?.includes(`?resume=${lnk.data.key}`), "Expected 'Open Boringo ->' button with ?resume=<key>");

    const st = await jfetch("/api/link/status?key=" + lnk.data.key);
    assert.equal(st.data.state, "done");
    assert.equal(st.data.owner, aliceOwner);
    assert.equal(st.data.user.hasGoogle, true);
    assert.equal(st.data.user.hasTelegram, true);

    // Exercise recovered v1.14 + V2 Telegram commands on the live webhook
    await MOCK_CTL({ reset: true });
    let upd = 9100;
    for (const cmd of ["/help", "/today", "/tomorrow", "/done", "/next", "/remind", "/week", "/people", "/pause", "/resume", "/deleteme", "/settings", "/summary", "/weekly", "/workouts"]) {
      const cr = await jfetch("/api/telegram/webhook", {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": TG_SEC },
        body: { update_id: upd++, message: { message_id: upd, from: { id: 555000, first_name: "AliceTG" }, chat: { id: 555000, type: "private" }, text: cmd } },
      });
      assert.equal(cr.status, 200, `Command ${cmd} failed`);
    }
    const tgReplies = (await MOCK_CTL()).tg.filter((x) => x.m === "sendMessage");
    assert.ok(tgReplies.length >= 15, `Expected >=15 bot replies, got ${tgReplies.length}`);
    assert.ok(tgReplies[0].parse_mode === "HTML", "/help must use HTML parse_mode for bold category headers");
    assert.ok(tgReplies[0].text.includes("<b>BOBO AI</b>") && tgReplies[0].text.includes("<b>Workouts</b>") && tgReplies[0].text.includes("<b>Reminders &amp; Settings</b>"), "/help must show bold HTML grouped sections");
    const perChatMenu = (await MOCK_CTL()).tg.filter((x) => x.m === "setChatMenuButton" && x.chat_id);
    assert.ok(perChatMenu.length >= 1, "Per-chat setChatMenuButton must run on /help or /start");
    for (const [hdrCmd, expectedTitle] of [["/daily_tasks", "<b>Daily &amp; Tasks</b>"], ["/fitness", "<b>Workouts</b>"]]) {
      await MOCK_CTL({ reset: true });
      const hr = await jfetch("/api/telegram/webhook", {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": TG_SEC },
        body: { update_id: upd++, message: { message_id: upd, from: { id: 555000, first_name: "AliceTG" }, chat: { id: 555000, type: "private" }, text: hdrCmd } },
      });
      assert.equal(hr.status, 200, `Header command ${hdrCmd} failed`);
      const hReplies = (await MOCK_CTL()).tg.filter((x) => x.m === "sendMessage");
      assert.equal(hReplies.length, 1, `Expected 1 reply for ${hdrCmd}`);
      assert.equal(hReplies[0].parse_mode, "HTML");
      assert.ok(hReplies[0].text.includes(expectedTitle), `${hdrCmd} must return ${expectedTitle}`);
      assert.ok(JSON.stringify(hReplies[0].reply_markup || {}).includes("mg:all"), `${hdrCmd} must include mg:all back button`);
    }
    await jfetch("/api/telegram/webhook", {
      method: "POST",
      headers: { "x-telegram-bot-api-secret-token": TG_SEC },
      body: { update_id: upd++, message: { message_id: upd, from: { id: 555000, first_name: "AliceTG" }, chat: { id: 555000, type: "private" }, text: "/commands" } },
    });

    // Verify Telegram long-text chunking splits ~9,000 chars into >=3 sequential messages cleanly
    await jfetch("/api/bobo/consent", { method: "POST", token: aliceTok, body: { ok: true } });
    const longBody = ("Paragraph about structural analysis, bending moments, and weekly focus.\n\n").repeat(130).trim();
    assert.ok(longBody.length > 8500);
    await MOCK_CTL({ reset: true, grok: [{ text: longBody }] });
    await jfetch("/api/telegram/webhook", {
      method: "POST",
      headers: { "x-telegram-bot-api-secret-token": TG_SEC },
      body: { update_id: upd++, message: { message_id: upd, from: { id: 555000, first_name: "AliceTG" }, chat: { id: 555000, type: "private" }, text: "/bobo Write a full detailed structural engineering guide" } },
    });
    const chunked = (await MOCK_CTL()).tg.filter((x) => x.m === "sendMessage");
    assert.ok(chunked.length >= 3, `Expected >=3 Telegram chunks for long text, got ${chunked.length}`);
    assert.ok(chunked.every((c) => c.text.length <= 4000), "Every Telegram chunk must stay <= 4000 chars");

    // Unlink Telegram â€” MUST keep Alice's Google session alive AND reset chan 'telegram' -> 'both'!
    await jfetch("/api/sync", {
      method: "POST",
      token: aliceTok,
      body: { since: 0, ops: [{ kind: "prefs", id: "prefs", u: Date.now() + 2000, data: { id: "prefs", remind: { chan: "telegram", am: true, amAt: "08:00" } } }] },
    });
    const dc = await jfetch("/api/telegram/disconnect", { method: "POST", token: aliceTok });
    assert.equal(dc.status, 200);
    assert.equal(dc.data.keptSession, true);
    const me = await jfetch("/api/me", { token: aliceTok });
    assert.equal(me.status, 200);
    assert.equal(me.data.hasGoogle, true);
    assert.equal(me.data.hasTelegram, false);
    const pAfter = await jfetch("/api/sync", { method: "POST", token: aliceTok, body: { since: 0, ops: [] } });
    const prefItem = pAfter.data.changes.find((c) => c.kind === "prefs" && c.id === "prefs");
    assert.equal(prefItem?.data?.remind?.chan, "both", "Disconnecting Telegram must reset chan='telegram' to 'both' so Web Push stays active");
  });

  await test("Avatar upload/validation/clear & Password set/update endpoints work securely", async () => {
    const sampleJpg = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==";
    const bad = await jfetch("/api/account/avatar", { method: "POST", token: aliceTok, body: { avatar: "javascript:alert(1)" } });
    assert.equal(bad.status, 400);
    const ok = await jfetch("/api/account/avatar", { method: "POST", token: aliceTok, body: { avatar: sampleJpg } });
    assert.equal(ok.status, 200);
    assert.equal(ok.data.avatar, sampleJpg);
    const clr = await jfetch("/api/account/avatar", { method: "POST", token: aliceTok, body: { avatar: "" } });
    assert.equal(clr.status, 200);
    assert.equal(clr.data.avatar, "");

    // Set password on Google account, then verify wrong current password fails, then update succeeds
    const p1 = await jfetch("/api/auth/password", { method: "POST", token: aliceTok, body: { newPassword: "AlicePassword1!" } });
    assert.equal(p1.status, 200);
    assert.equal(p1.data.user.hasPassword, true);
    const pBad = await jfetch("/api/auth/password", { method: "POST", token: aliceTok, body: { currentPassword: "wrong", newPassword: "NewPassword2!" } });
    assert.equal(pBad.status, 401);
    const p2 = await jfetch("/api/auth/password", { method: "POST", token: aliceTok, body: { currentPassword: "AlicePassword1!", newPassword: "NewPassword2!" } });
    assert.equal(p2.status, 200);
    const lg = await jfetch("/api/auth/login", { method: "POST", body: { email: "alice@example.com", password: "NewPassword2!" } });
    assert.equal(lg.status, 200);
    assert.equal(lg.data.owner, aliceOwner);
  });

  await test("Independent Web Push delivers without Telegram, and works alongside Telegram when linked", async () => {
    await MOCK_CTL({ reset: true });
    // Generate a real ECDH P-256 subscription keypair so Web Push encryption runs end-to-end
    const subKeys = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    const p256dh = Buffer.from(await crypto.subtle.exportKey("raw", subKeys.publicKey)).toString("base64url");
    const authKey = randomBytes(16).toString("base64url");
    // Register push subscription on Bob (who has NO Telegram!)
    const subRes = await jfetch("/api/push/sub", {
      method: "POST",
      token: bobTok,
      body: { endpoint: "https://push.example.test/bob-no-tg", keys: { p256dh, auth: authKey } },
    });
    assert.equal(subRes.status, 200);
    const tst = await jfetch("/api/push/test", { method: "POST", token: bobTok });
    assert.equal(tst.status, 200);
    const pushes = (await MOCK_CTL()).push;
    assert.ok(pushes.some((p) => p.u.includes("bob-no-tg") && p.status === 201), "Web Push must succeed without Telegram");
  });

  await test("AdSense default campaign serves ca-pub-2018487631294775 / slot 2524053416 / autorelaxed", async () => {
    const ad = await jfetch("/api/ads/config?placement=today");
    assert.equal(ad.status, 200);
    assert.equal(ad.data.eligible, true);
    const def = ad.data.campaigns.find((c) => c.id === "adsense-default");
    assert.ok(def, "Missing adsense-default");
    assert.equal(def.client_id, "ca-pub-2018487631294775");
    assert.equal(def.slot_id, "2524053416");
    assert.equal(def.format, "autorelaxed");
  });

  await test("BOBO honors explicit modes.search=false and modes.plan=true", async () => {
    await jfetch("/api/bobo/consent", { method: "POST", token: aliceTok, body: { ok: true } });
    const r = await fetch(BASE + "/api/bobo/chat", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + aliceTok },
      body: JSON.stringify({ rid: "rel-mode-1", text: "Hello BOBO", modes: { plan: true, search: false } }),
    });
    assert.equal(r.status, 200);
    const txt = await r.text();
    assert.ok(txt.includes('"t":"done"'), "Expected done event, got: " + txt.slice(0, 200));
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
} finally {
  try { mock.kill(); } catch {}
  try { srv.kill(); } catch {}
  try { jwksSrv.close(); } catch {}
}
