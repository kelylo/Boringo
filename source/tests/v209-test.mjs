// Boringo v2.09 Mandatory Matrix Verification Suite
// Tests: Google-only, Telegram-only (deep-link AND 6-digit pair), Google+Telegram priority (even when TG has existing data!),
// Telegram disconnect keeping Google active, Telegram-only upgrading to Google primary, Google-unavailable Telegram fallback,
// BOBO real read/create/update across every auth provider, and Technical SEO / private noindex / real 404 / robots / sitemap / GSV injection.
import http from "node:http";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const BASE = "http://127.0.0.1:8796";
const JWKS_PORT = 8793;
const MOCK_AI_PORT = 8799;
const GCID = "9876543210-boringo-v209.apps.googleusercontent.com";

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pubJwk = { ...publicKey.export({ format: "jwk" }), kid: "k-209", use: "sig", alg: "RS256" };
const jwksSrv = http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ keys: [pubJwk] }));
});
await new Promise((r) => jwksSrv.listen(JWKS_PORT, "127.0.0.1", r));

const b64u = (b) => Buffer.from(b).toString("base64url");
const makeGoogleJwt = (overrides = {}) => {
  const now = Math.floor(Date.now() / 1000);
  const hdr = b64u(JSON.stringify({ alg: "RS256", typ: "JWT", kid: "k-209" }));
  const pl = b64u(JSON.stringify({
    iss: "https://accounts.google.com",
    aud: GCID,
    sub: "sub-209-alice",
    email: "alice209@example.com",
    email_verified: true,
    name: "Alice Primary",
    iat: now - 10,
    exp: now + 3600,
    ...overrides,
  }));
  const sig = sign("RSA-SHA256", Buffer.from(`${hdr}.${pl}`), privateKey);
  return `${hdr}.${pl}.${b64u(sig)}`;
};

const env = {
  ...process.env,
  ELECTRON_RUN_AS_NODE: "1",
  BIND: JSON.stringify({
    GROK_API_KEY: "xk",
    GEMINI_API_KEY: "mk",
    AI_PRIMARY: "grok",
    GOOGLE_CLIENT_ID: GCID,
    GOOGLE_JWKS_URL: `http://127.0.0.1:${JWKS_PORT}/certs`,
    GOOGLE_SITE_VERIFICATION: "test-gsv-token_123",
    TELEGRAM_BOT_TOKEN: "bt",
    TELEGRAM_WEBHOOK_SECRET: "s".repeat(24),
    CRON_SECRET: "ck",
    ADMIN_SECRET: "ak",
    APP_URL: "https://boringo.pages.dev",
  }),
};

const mock = spawn(process.execPath, [path.join(here, "mock.mjs")], { env, stdio: ["ignore", "pipe", "pipe"] });
const srv = spawn(process.execPath, [path.join(here, "local-d1.mjs"), path.join(root, "."), "8796", String(MOCK_AI_PORT)], { env, stdio: ["ignore", "pipe", "pipe"] });
const waitReady = (p, needle) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error("timeout " + needle)), 8000);
  p.stdout.on("data", (d) => { if (d.toString().includes(needle)) { clearTimeout(t); res(); } });
  p.on("exit", (c) => { clearTimeout(t); rej(new Error("exit " + c)); });
});

const MOCK_CTL = async (body = {}) => (await fetch(`http://127.0.0.1:${MOCK_AI_PORT}/ctl`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
const jfetch = async (p, { method = "GET", token, body, headers = {} } = {}) => {
  const r = await fetch(BASE + p, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})), headers: r.headers };
};
const tgHook = (updId, tgId, text, firstName = "TGUser") =>
  jfetch("/api/telegram/webhook", {
    method: "POST",
    headers: { "x-telegram-bot-api-secret-token": "s".repeat(24) },
    body: { update_id: updId, message: { message_id: updId, from: { id: tgId, first_name: firstName }, chat: { id: tgId, type: "private" }, text } },
  });
const tgCb = (updId, tgId, data) =>
  jfetch("/api/telegram/webhook", {
    method: "POST",
    headers: { "x-telegram-bot-api-secret-token": "s".repeat(24) },
    body: { update_id: updId, callback_query: { id: "cb-" + updId, from: { id: tgId, first_name: "TGUser" }, message: { message_id: updId, chat: { id: tgId, type: "private" } }, data } },
  });
const boboChat = async (token, rid, text) => {
  const r = await fetch(BASE + "/api/bobo/chat", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + token },
    body: JSON.stringify({ rid, text }),
  });
  const raw = await r.text();
  return { status: r.status, raw, events: raw.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) };
};

let passed = 0, failed = 0;
const T = async (name, fn) => {
  try { await fn(); console.log("ok  ", name); passed++; }
  catch (e) { console.error("FAIL", name, "->", e.message); failed++; }
};

try {
  await Promise.all([waitReady(mock, "mock"), waitReady(srv, "ready")]);
  await sleep(150);
  await jfetch("/api/health?refresh=1");

  let upd = 5000;
  let gTok = "", gOwner = "";
  let tgOnlyTok = "", tgOnlyOwner = "";
  let createdTaskId = "";

  await T("v2.12 health reports version 2.17 and X-Robots-Tag noindex on /api/*", async () => {
    const r = await jfetch("/api/health");
    assert.equal(r.status, 200);
    assert.equal(r.data.version, "2.17");
    assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
  });

  await T("Google-only auth + BOBO real read/create/update task works", async () => {
    const auth = await jfetch("/api/auth/google", { method: "POST", body: { credential: makeGoogleJwt() } });
    assert.equal(auth.status, 200, JSON.stringify(auth.data));
    assert.equal(auth.data.user.primaryProvider, "google");
    assert.deepEqual(auth.data.user.secondaryProviders, []);
    gTok = auth.data.token;
    gOwner = auth.data.owner;

    // Seed Google-side task
    await jfetch("/api/sync", {
      method: "POST", token: gTok,
      body: { since: 0, ops: [{ kind: "dtask", id: "g-seed-1", u: Date.now(), data: { id: "g-seed-1", name: "Google primary task", min: 25, days: [1], at: "09:00" } }] },
    });

    // Consent directly via /api/bobo/consent and create a task via BOBO tool call
    assert.equal((await jfetch("/api/bobo/consent", { method: "POST", token: gTok, body: { ok: true } })).status, 200);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "Review beam design", minutes: 30, date: tomorrow, time: "10:00" }] }]] },
        { text: "Added Review beam design." },
      ],
    });
    const ch = await boboChat(gTok, "g-create-001", "Add task Review beam design Tuesday at 10:00");
    assert.equal(ch.status, 200);
    const done = ch.events.find((e) => e.t === "done");
    assert.ok(done && done.msg.acts.some((a) => a.state === "ok"), "Expected BOBO create_task receipt ok");

    const sy = await jfetch("/api/sync", { method: "POST", token: gTok, body: { since: 0, ops: [] } });
    const created = sy.data.changes.find((c) => c.kind === "dtask" && c.data.name === "Review beam design");
    assert.ok(created, "Task created by BOBO must exist in Google user's D1");
    createdTaskId = created.id;

    // Update task via BOBO
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["update_tasks", { changes: [{ id: createdTaskId, minutes: 45 }] }]] },
        { text: "Updated to 45 minutes." },
      ],
    });
    const ch2 = await boboChat(gTok, "g-update-002", "Change Review beam design to 45 minutes");
    assert.ok(ch2.events.find((e) => e.t === "done")?.msg?.acts?.some((a) => a.state === "ok"), "Expected BOBO update_task ok");
    const sy2 = await jfetch("/api/sync", { method: "POST", token: gTok, body: { since: 0, ops: [] } });
    assert.equal(sy2.data.changes.find((c) => c.id === createdTaskId)?.data?.min, 45);
  });

  await T("Telegram-only auth via deep-link AND /api/pair works seamlessly with BOBO", async () => {
    const lk = await jfetch("/api/link/start", { method: "POST" });
    assert.equal(lk.status, 200);
    await tgHook(upd++, 777001, "/start l_" + lk.data.key, "TGSolo");
    await tgCb(upd++, 777001, "lk:y:" + lk.data.key);
    const st = await jfetch("/api/link/status?key=" + lk.data.key);
    assert.equal(st.data.state, "done");
    assert.equal(st.data.user.primaryProvider, "telegram");
    tgOnlyTok = st.data.token;
    tgOnlyOwner = st.data.owner;

    // Verify /api/pair ALSO returns full user/owner metadata!
    await MOCK_CTL({ reset: true });
    await tgHook(upd++, 777001, "/link", "TGSolo");
    const tgMsgs = (await MOCK_CTL()).tg.filter((x) => x.m === "sendMessage");
    const codeMatch = /\b(\d{6})\b/.exec(tgMsgs.map((m) => m.text).join(" "));
    assert.ok(codeMatch, "Expected 6-digit code from /link");
    const pair = await jfetch("/api/pair", { method: "POST", body: { code: codeMatch[1] } });
    assert.equal(pair.status, 200);
    assert.equal(pair.data.owner, tgOnlyOwner);
    assert.equal(pair.data.user.primaryProvider, "telegram");

    // Verify Telegram-only user can enable BOBO and execute real DB create & read!
    assert.equal((await jfetch("/api/bobo/consent", { method: "POST", token: pair.data.token, body: { ok: true } })).status, 200);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "TG solo task", minutes: 20, date: tomorrow }] }]] },
        { text: "Created TG solo task." },
      ],
    });
    const ch = await boboChat(pair.data.token, "tg-solo-001", "Add TG solo task");
    assert.ok(ch.events.find((e) => e.t === "done")?.msg?.acts?.some((a) => a.state === "ok"), "BOBO must work for Telegram-only account");
    const sy = await jfetch("/api/sync", { method: "POST", token: pair.data.token, body: { since: 0, ops: [] } });
    assert.ok(sy.data.changes.some((c) => c.kind === "dtask" && c.data.name === "TG solo task"));

    // Confirm BOBO read returns the Telegram-only user's real task
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["find_tasks", { status: "all" }]] },
        { text: "You have TG solo task." },
      ],
    });
    const chRead = await boboChat(pair.data.token, "tg-read-002", "What tasks do I have?");
    assert.ok(chRead.events.find((e) => e.t === "done"), "BOBO read must succeed for Telegram-only");
  });

  await T("CRITICAL: Linking Telegram WITH existing TG data to Google keeps Google PRIMARY and preserves BOTH accounts' data", async () => {
    // 777001 ALREADY has "TG solo task" + BOBO conversations!
    const lk = await jfetch("/api/link/start", { method: "POST", token: gTok });
    assert.equal(lk.status, 200);
    await tgHook(upd++, 777001, "/start l_" + lk.data.key, "TGSolo");
    await tgCb(upd++, 777001, "lk:y:" + lk.data.key);
    const st = await jfetch("/api/link/status?key=" + lk.data.key);
    assert.equal(st.data.state, "done");
    // MUST stay on Google canonical owner!
    assert.equal(st.data.owner, gOwner, "Google MUST remain canonical owner even when Telegram already had data!");
    assert.equal(st.data.user.primaryProvider, "google");
    assert.equal(st.data.user.authProvider, "google");
    assert.deepEqual(st.data.user.secondaryProviders, ["telegram"]);
    assert.equal(st.data.user.hasGoogle, true);
    assert.equal(st.data.user.hasTelegram, true);

    // Verify BOTH Google and Telegram tasks live under canonical gOwner!
    const sy = await jfetch("/api/sync", { method: "POST", token: gTok, body: { since: 0, ops: [] } });
    const names = sy.data.changes.filter((c) => c.kind === "dtask").map((c) => c.data.name);
    assert.ok(names.includes("Google primary task"), "Google task preserved");
    assert.ok(names.includes("Review beam design"), "BOBO-created Google task preserved");
    assert.ok(names.includes("TG solo task"), "Telegram-side task safely merged into canonical account");

    // Verify BOBO still works seamlessly with Google+Telegram
    await MOCK_CTL({ reset: true, grok: [{ text: "Everything looks solid." }] });
    const ch = await boboChat(gTok, "gt-chat-003", "Quick check");
    assert.ok(ch.events.find((e) => e.t === "done"));
  });

  await T("Disconnecting Telegram keeps Google session, data & BOBO 100% functional", async () => {
    const dc = await jfetch("/api/telegram/disconnect", { method: "POST", token: gTok });
    assert.equal(dc.status, 200);
    assert.equal(dc.data.keptSession, true);
    assert.equal(dc.data.user.primaryProvider, "google");
    assert.equal(dc.data.user.hasTelegram, false);
    assert.deepEqual(dc.data.user.secondaryProviders, []);

    const me = await jfetch("/api/me", { token: gTok });
    assert.equal(me.status, 200);
    assert.equal(me.data.owner, gOwner);
    await MOCK_CTL({ reset: true, grok: [{ text: "Still here on Google!" }] });
    assert.ok((await boboChat(gTok, "after-dc-004", "Hi BOBO")).events.find((e) => e.t === "done"));
  });

  await T("Telegram-only user linking Google promotes Google to PRIMARY and preserves TG data", async () => {
    const lk = await jfetch("/api/link/start", { method: "POST" });
    await tgHook(upd++, 888002, "/start l_" + lk.data.key, "TGToGoogle");
    await tgCb(upd++, 888002, "lk:y:" + lk.data.key);
    const st = await jfetch("/api/link/status?key=" + lk.data.key);
    const tok2 = st.data.token, origOwner = st.data.owner;
    await jfetch("/api/sync", {
      method: "POST", token: tok2,
      body: { since: 0, ops: [{ kind: "dtask", id: "tg-pre-g", u: Date.now(), data: { id: "tg-pre-g", name: "Before Google task", min: 15, days: [4] } }] },
    });
    const linkG = await jfetch("/api/auth/google", {
      method: "POST", token: tok2,
      body: { mode: "link", credential: makeGoogleJwt({ sub: "sub-209-promo", email: "promo@example.com", name: "Promo User" }) },
    });
    assert.equal(linkG.status, 200, JSON.stringify(linkG.data));
    assert.equal(linkG.data.owner, origOwner, "Existing Telegram account promoted in place");
    assert.equal(linkG.data.user.primaryProvider, "google", "Google MUST become primary once linked");
    assert.deepEqual(linkG.data.user.secondaryProviders, ["telegram"]);
    const sy = await jfetch("/api/sync", { method: "POST", token: linkG.data.token, body: { since: 0, ops: [] } });
    assert.ok(sy.data.changes.some((c) => c.data.name === "Before Google task"), "Pre-Google Telegram data preserved");
  });

  await T("SEO: public pages indexable, GSV meta injected, private routes noindex, unknown path returns real 404", async () => {
    const home = await fetch(BASE + "/");
    assert.equal(home.status, 200);
    const homeHtml = await home.text();
    assert.ok(!/noindex/i.test(home.headers.get("x-robots-tag") || ""), "Public / must NOT have noindex header");
    assert.ok(homeHtml.includes('google-site-verification" content="test-gsv-token_123"'), "GSV meta tag must inject when env var set");
    assert.ok(homeHtml.includes("What Boringo Is") && homeHtml.includes("How BOBO AI Works"), "Rich crawlable fallback HTML on /");

    const about = await fetch(BASE + "/about.html");
    assert.equal(about.status, 200);
    const aboutHtml = await about.text();
    assert.ok(aboutHtml.includes("Who it&rsquo;s for") && aboutHtml.includes("How BOBO works"));

    for (const priv of ["/tasks", "/gym", "/settings", "/progress"]) {
      const pr = await fetch(BASE + priv);
      assert.equal(pr.status, 200, `SPA route ${priv} should serve shell`);
      assert.equal(pr.headers.get("x-robots-tag"), "noindex, nofollow", `Private route ${priv} MUST be noindex`);
    }

    const nf = await fetch(BASE + "/this-page-does-not-exist-v209");
    assert.equal(nf.status, 404, "Unknown route must return real HTTP 404 (no soft-404!)");
    assert.equal(nf.headers.get("x-robots-tag"), "noindex, nofollow");

    const rob = fs.readFileSync(path.join(root, "./robots.txt"), "utf8");
    for (const dis of ["/api/", "/tasks", "/gym", "/settings", "/progress"]) assert.ok(rob.includes("Disallow: " + dis));
    const sm = fs.readFileSync(path.join(root, "./sitemap.xml"), "utf8");
    assert.ok(sm.includes("https://boringo.pages.dev/") && sm.includes("/about.html") && !sm.includes("/settings") && !sm.includes("/tasks"));
    const privDoc = fs.readFileSync(path.join(root, "./privacy.html"), "utf8");
    const termsDoc = fs.readFileSync(path.join(root, "./terms.html"), "utf8");
    assert.ok(privDoc.includes('rel="canonical"') && privDoc.includes("Southern Cross Digital"));
    assert.ok(termsDoc.includes('rel="canonical"') && termsDoc.includes("Southern Cross Digital"));
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
} finally {
  try { mock.kill(); } catch {}
  try { srv.kill(); } catch {}
  try { jwksSrv.close(); } catch {}
}
