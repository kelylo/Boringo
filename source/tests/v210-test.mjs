// Boringo V2.10 Core Simplification & Atomic Habits Verification Suite
// Tests:
// 1. Zero preset motivators & zero groups on fresh accounts (no Mom/Dad/Myself/Niyokindi).
// 2. 0-motivator 1-click task & gym ticking (_self sentinel), daily progress & streaks,
//    AND preserving past _self ticks/streaks when adding the first motivator later.
// 3. Individual motivators: add (no group), rename, and remove all the way down to 0 via API & BOBO tools.
// 4. Meals & Library completely removed (HTTP 404 routes, no /meals in Telegram menu, no meal/lib BOBO tools).
// 5. Consistent version 2.10 across API health, manifest, SW, and HTML files.
// 6. Zero developer/infrastructure jargon leaked into user-facing UI strings.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const up = path.join(root, ".");
const BASE = "http://127.0.0.1:8797";
const MOCK_AI_PORT = 8799;

const env = {
  ...process.env,
  ELECTRON_RUN_AS_NODE: "1",
  BIND: JSON.stringify({
    GROK_API_KEY: "xk",
    GEMINI_API_KEY: "mk",
    AI_PRIMARY: "grok",
    TELEGRAM_BOT_TOKEN: "bt",
    TELEGRAM_WEBHOOK_SECRET: "v210secret_token_123456",
    CRON_SECRET: "ck",
    ADMIN_SECRET: "ak",
    APP_URL: "https://boringo.pages.dev",
  }),
};

const mock = spawn(process.execPath, [path.join(here, "mock.mjs")], { env, stdio: ["ignore", "pipe", "pipe"] });
const srv = spawn(process.execPath, [path.join(here, "local-d1.mjs"), up, "8797", String(MOCK_AI_PORT)], { env, stdio: ["ignore", "pipe", "pipe"] });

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

  await T("Version is 2.17 across health, manifest, SW, HTML files, stage Streak badges, share card & 1-click install", async () => {
    await MOCK_CTL({ reset: true });
    const h = await jfetch("/api/health?refresh=1");
    assert.equal(h.status, 200);
    assert.equal(h.data.version, "2.17");

    const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
    assert.match(sw, /const V = "boringo-2\.17-[0-9A-Fa-f-]+"/);
    assert.ok(!sw.includes("meals.js") && !sw.includes("library.js"));
    for (const m of ["calm", "happy", "fire", "legend", "worried", "sad"]) {
      assert.ok(sw.includes(`icons/stage/${m}.svg`), `SW must precache icons/stage/${m}.svg`);
      assert.ok(fs.existsSync(path.join(up, `icons/stage/${m}.svg`)), `Missing icons/stage/${m}.svg`);
    }

    const mf = JSON.parse(fs.readFileSync(path.join(up, "manifest.webmanifest"), "utf8"));
    assert.ok(JSON.stringify(mf).includes("?v=217"), "manifest icons/screenshots should reference ?v=217");
    assert.ok(!/meals|library|reserve/i.test(JSON.stringify(mf)), "manifest must not reference Meals/Library");
    assert.equal(mf.theme_color, "#D6FF00");
    assert.equal(mf.background_color, "#0A0B0A");

    const idx = fs.readFileSync(path.join(up, "index.html"), "utf8");
    assert.ok(idx.includes("icons/boringo.svg?v=217") || idx.includes("icons/stage/calm.svg?v=217"));
    assert.ok(!fs.existsSync(path.join(up, "assets/meals.js")));
    assert.ok(!fs.existsSync(path.join(up, "assets/library.js")));

    const stJs = fs.readFileSync(path.join(up, "assets/store.js"), "utf8");
    assert.ok(stJs.includes("stk-badge") && stJs.includes("xShareStreakCard") && stJs.includes("data-share-streak"), "V2.12 stage Streak badge and Share card must be present");
    assert.ok(!stJs.includes('class="buddy${'), "Old grey pebble rock SVG must be replaced by V2.12 stage icons");
    const shJs = fs.readFileSync(path.join(up, "assets/shell.js"), "utf8");
    assert.ok(shJs.includes("inst-btn") && shJs.includes("updatefound") && shJs.includes("r.update().catch"), "1-click install button and instant updatefound auto-update must be wired");
    for (const sc of ["today.jpg", "gym.jpg", "tasks.jpg", "desktop.jpg"]) {
      assert.ok(fs.existsSync(path.join(up, "screenshots", sc)), `Missing PWA install screenshot ${sc}`);
    }
  });

  await T("Removed routes return real HTTP 404 and Telegram menu has no /meals", async () => {
    for (const dead of ["/meals", "/meals.html", "/library", "/library.html", "/reserve", "/reserve.html"]) {
      const r = await fetch(BASE + dead);
      assert.equal(r.status, 404, `${dead} must return real HTTP 404, got ${r.status}`);
    }
    const tgCalls = (await MOCK_CTL()).tg.filter((x) => x.m === "setMyCommands");
    assert.ok(tgCalls.length >= 1, "Expected setMyCommands call");
    for (const c of tgCalls) {
      assert.ok(!c.commands.some((x) => x.command === "meals"), "Telegram menu must not contain /meals");
    }
  });

  await T("Removed BOBO tools (meals/library) are absent from live tool declarations", async () => {
    const boboSrc = fs.readFileSync(path.join(root, "source/bobo.server.js"), "utf8");
    for (const banned of ["set_meal", "save_to_library", "find_in_library", "remove_from_library", "curate_library", "meals_not_marked", "WebEtu"]) {
      assert.ok(!boboSrc.includes(banned), `bobo.server.js must not contain ${banned}`);
    }
    assert.ok(!boboSrc.includes("BO_LIB"), "BO_LIB must be removed");
  });

  await T("Fresh account has zero preset motivators and zero groups", async () => {
    const reg = await jfetch("/api/auth/register", { method: "POST", body: { email: "fresh210@example.com", password: "Password123!", name: "Fresh User" } });
    assert.equal(reg.status, 200);
    const tok = reg.data.token;
    await jfetch("/api/bobo/consent", { method: "POST", token: tok, body: { ok: true } });

    await MOCK_CTL({ reset: true, grok: [{ calls: [["get_people", {}]] }, { text: "No motivators yet." }] });
    await boboChat(tok, "v210-gp-1", "Who are my motivators?");
    const toolRes = JSON.parse((await MOCK_CTL()).log[1].body.messages.find((x) => x.role === "tool").content);
    assert.equal(toolRes.people.length, 0, "Fresh user must have 0 motivators");
    assert.ok(!("groups" in toolRes), "get_people must be flat without groups");

    const sy = await jfetch("/api/sync", { method: "POST", token: tok, body: { since: 0, ops: [] } });
    const raw = JSON.stringify(sy.data.changes);
    for (const preset of ["Niyokindi", "Dad & Mom", "Myself"]) {
      assert.ok(!raw.includes(preset), `Fresh account must not contain preset ${preset}`);
    }
  });

  await T("0-motivator 1-click task & gym ticking works (_self sentinel) and survives adding first motivator", async () => {
    const reg = await jfetch("/api/auth/register", { method: "POST", body: { email: "solo210@example.com", password: "Password123!", name: "Solo User" } });
    const tok = reg.data.token;
    const today = (await jfetch("/api/health")).data.today;
    await jfetch("/api/bobo/consent", { method: "POST", token: tok, body: { ok: true } });

    // Create 1 task & 1 gym session with ZERO motivators
    await jfetch("/api/sync", {
      method: "POST", token: tok,
      body: {
        since: 0,
        ops: [
          { kind: "dtask", id: "t-solo-1", u: Date.now(), data: { id: "t-solo-1", name: "Read 10 pages", min: 20, on: today, from: today, days: [] } },
          { kind: "ex", id: "L-pushups", u: Date.now(), data: { id: "L-pushups", name: "Push-ups", cat: "push", r: 15, place: "home" } },
          { kind: "gday", id: today, u: Date.now(), data: { p: [{ e: "L-pushups", r: 15, s: 2 }], t: {} } },
        ],
      },
    });

    // Tick both via BOBO mark_done with 0 motivators
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["mark_done", { date: today, ids: ["t-solo-1", "workout"] }]] },
        { text: "Both ticked." },
      ],
    });
    const ch = await boboChat(tok, "v210-tick-1", "Mark reading and workout done");
    assert.ok(ch.events.find((e) => e.t === "done")?.msg?.acts?.some((a) => a.state === "ok"), "0-motivator mark_done must succeed");

    // Verify _self ticks persisted in D1
    const sy1 = await jfetch("/api/sync", { method: "POST", token: tok, body: { since: 0, ops: [] } });
    const td1 = sy1.data.changes.find((c) => c.kind === "tday" && c.id === today);
    const gd1 = sy1.data.changes.find((c) => c.kind === "gday" && c.id === today);
    assert.ok(td1?.data?.t && Object.keys(td1.data.t).some((k) => k.includes("_self") && td1.data.t[k]), `Expected _self tick on task, got ${JSON.stringify(td1?.data)}`);
    assert.ok(gd1?.data?.t && Object.keys(gd1.data.t).some((k) => k.includes("_self") && gd1.data.t[k]), `Expected _self tick on workout, got ${JSON.stringify(gd1?.data)}`);

    // Now add the user's FIRST motivator via BOBO (no group)
    await MOCK_CTL({
      reset: true,
      grok: [
        { calls: [["add_person", { name: "Family", reason: "Stay steady for them" }]] },
        { text: "Added Family." },
      ],
    });
    const addM = await boboChat(tok, "v210-addm-1", "Add Family as a motivator");
    assert.ok(addM.events.find((e) => e.t === "done")?.msg?.acts?.some((a) => a.state === "ok"));

    // Confirm flat circle without groups & check progress still preserves past _self ticks!
    const sy2 = await jfetch("/api/sync", { method: "POST", token: tok, body: { since: 0, ops: [] } });
    const circle = sy2.data.changes.find((c) => c.kind === "circle")?.data;
    assert.equal(circle?.people?.length, 1);
    assert.equal(circle.people[0].name, "Family");
    assert.ok(!circle.groups || circle.groups.length === 0, "circle must have no groups");

    await MOCK_CTL({
      reset: true,
      grok: [{ calls: [["get_progress", { days: 7 }]] }, { text: "Progress checked." }],
    });
    await boboChat(tok, "v210-prog-1", "How am I doing?");
    const prog = JSON.parse((await MOCK_CTL()).log[1].body.messages.find((x) => x.role === "tool").content);
    assert.equal(prog.tasks_completed, 1, "Past _self task tick MUST be preserved in progress after adding first motivator");
    assert.equal(prog.workout_days, 1, "Past _self workout tick MUST be preserved in progress after adding first motivator");

    // Delete the sole motivator down to 0 via BOBO remove_person (confirm + yes)
    await MOCK_CTL({
      reset: true,
      grok: [{ calls: [["remove_person", { name: "Family" }]] }, { text: "Confirm removing Family." }],
    });
    const rem = await boboChat(tok, "v210-rem-1", "Remove Family from motivators");
    const waitAct = rem.events.find((e) => e.t === "done")?.msg?.acts?.find((a) => a.state === "wait");
    assert.ok(waitAct, "remove_person must ask confirmation");
    const yes = await jfetch("/api/bobo/answer", { method: "POST", token: tok, body: { id: waitAct.id, yes: true } });
    assert.equal(yes.data.state, "ok", "Removing last motivator down to 0 must succeed");

    const sy3 = await jfetch("/api/sync", { method: "POST", token: tok, body: { since: 0, ops: [] } });
    assert.equal(sy3.data.changes.find((c) => c.kind === "circle")?.data?.people?.length, 0, "people must be empty after removing last motivator");
  });

  await T("No developer/infrastructure jargon leaked into user-facing UI modules", async () => {
    const uiFiles = ["today.js", "tasks.js", "gym.js", "progress.js", "settings.js", "onboarding.js", "roadmap.js", "bobo-panel.js"];
    const jargonRe = /\b(Cloudflare|Cron Trigger|D1 database|service worker|Workers\b|timer-worker|VAPID|JWKS|PBKDF2)\b/i;
    for (const f of uiFiles) {
      const raw = fs.readFileSync(path.join(up, "assets", f), "utf8");
      // Strip single-line and block comments before checking user-facing copy
      const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      const m = jargonRe.exec(stripped);
      assert.ok(!m, `User-facing file assets/${f} contains developer jargon: "${m?.[0]}"`);
    }
  });

  await T("Privacy & Terms preserve Kevin's verbatim legal identity", async () => {
    for (const f of ["privacy.html", "terms.html"]) {
      const txt = fs.readFileSync(path.join(up, f), "utf8");
      assert.ok(txt.includes("Southern Cross Digital"), `${f} missing Southern Cross Digital`);
      assert.ok(txt.includes("niyonsabakevin15@gmail.com"), `${f} missing contact email`);
      assert.ok(txt.includes("Australia"), `${f} missing Australia`);
    }
  });

  await T("Invisible infrastructure: no sync pills, no manual Refresh, outbox-safe SW update, offline BOBO & 3D body map precached", async () => {
    const storeJs = fs.readFileSync(path.join(up, "assets/store.js"), "utf8");
    assert.ok(storeJs.includes('function Fa(){return""}'), "Fa() must return empty string (zero Synced/Offline header badges)");
    assert.ok(!storeJs.includes("Sync failed, will retry"), "store.js must never emit technical sync failure text");
    assert.ok(storeJs.includes('addEventListener("focus",()=>J())'), "store.js must silently sync on window focus");

    const settingsJs = fs.readFileSync(path.join(up, "assets/settings.js"), "utf8");
    assert.ok(!settingsJs.includes('data-a="sync"'), "Settings must not expose manual Refresh sync button");

    const shellJs = fs.readFileSync(path.join(up, "assets/shell.js"), "utf8");
    assert.ok(shellJs.includes("outboxEmpty()") && shellJs.includes("window.__bcUpd"), "SW auto-update must defer apply while outbox has unsynchronized changes");

    const boboPanel = fs.readFileSync(path.join(root, "source/bobo.panel.js"), "utf8");
    assert.ok(boboPanel.includes("function offlineReply("), "bobo.panel.js must implement offlineReply()");
    assert.ok(boboPanel.includes("OFF_EXTERNAL"), "bobo.panel.js must include varied natural offline responses");
    assert.ok(!boboPanel.includes("You\\u2019re offline. Your message stays here."), "Old dead-end offline toast must be gone");

    const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
    for (const img of ["icons/body-front.jpg", "icons/body-back.jpg"]) {
      assert.ok(fs.existsSync(path.join(up, img)), `Missing ${img}`);
      assert.ok(sw.includes(img), `SW must precache ${img}`);
    }
  });

  await T("Security hardening: headers, security.txt, CSRF 403, malware upload 400, phishing URL 400, auto-update & no-color body", async () => {
    // 1. Security headers on both / and /api/health
    const home = await fetch(BASE + "/");
    assert.ok(home.headers.get("content-security-policy")?.includes("object-src 'none'"));
    assert.equal(home.headers.get("x-frame-options"), "DENY");
    assert.ok(home.headers.get("strict-transport-security")?.includes("includeSubDomains"));
    assert.equal(home.headers.get("x-content-type-options"), "nosniff");
    assert.ok(home.headers.get("permissions-policy")?.includes("usb=()"));

    const apiH = await fetch(BASE + "/api/health");
    assert.equal(apiH.headers.get("x-frame-options"), "DENY");
    assert.equal(apiH.headers.get("x-content-type-options"), "nosniff");
    assert.equal(apiH.headers.get("cache-control"), "no-store");

    // 2. security.txt exists
    const secTxt = await fetch(BASE + "/.well-known/security.txt");
    assert.equal(secTxt.status, 200);
    assert.ok((await secTxt.text()).includes("niyonsabakevin15@gmail.com"));

    // 3. Cross-origin CSRF rejected
    const csrf = await jfetch("/api/sync", { method: "POST", headers: { origin: "https://evil-phish.example" }, body: { since: 0, ops: [] } });
    assert.equal(csrf.status, 403, "Cross-origin CSRF POST must return 403");

    // 4. Disguised HTML/script upload rejected by magic-byte check on avatar & Snap & Plan
    const reg = await jfetch("/api/auth/register", { method: "POST", body: { email: "sec210@example.com", password: "Password123!", name: "Sec User" } });
    const tok = reg.data.token;
    await jfetch("/api/bobo/consent", { method: "POST", token: tok, body: { ok: true } });
    const badB64 = Buffer.from("<script>alert(1)</script>").toString("base64");
    const badAv = await jfetch("/api/account/avatar", { method: "POST", token: tok, body: { avatar: `data:image/jpeg;base64,${badB64}` } });
    assert.equal(badAv.status, 400, "Disguised script avatar must return 400");
    const badSnap = await fetch(BASE + "/api/bobo/chat", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + tok },
      body: JSON.stringify({ rid: "sec-bad-img", text: "Scan this", image: { data: badB64, mimeType: "image/jpeg" } }),
    });
    const snapTxt = await badSnap.text();
    assert.ok(snapTxt.includes("valid JPEG, PNG, or WebP"), "Disguised script Snap & Plan image must be rejected: " + snapTxt);

    // 5. Malware/phishing audio upload rejected
    const badAud = await jfetch("/api/bobo/transcribe", { method: "POST", token: tok, body: { audio: Buffer.from("MZ" + "A".repeat(80)).toString("base64"), mimeType: "audio/webm" } });
    assert.equal(badAud.status, 400, "EXE-prefixed audio payload must return 400");

    // 6. Phishing/malware ad cta_url rejected
    for (const evil of ["https://evil.example/dropper.exe", "https://xn--pple-43d.com/login", "javascript:alert(1)", "https://bit.ly/free"]) {
      const adR = await jfetch("/api/ads/admin", {
        method: "POST",
        headers: { "x-admin-key": "ak" },
        body: { action: "campaign", campaign: { id: "bad-url-test", name: "Bad", kind: "direct", cta_url: evil } },
      });
      assert.equal(adR.status, 400, `Malicious/phishing cta_url must return 400: ${evil}`);
    }

    // 7. Prototype pollution key stripped cleanly
    const poll = await jfetch("/api/sync", {
      method: "POST", token: tok,
      body: JSON.parse('{"since":0,"ops":[{"kind":"dtask","id":"pp1","u":1700000000000,"data":{"id":"pp1","name":"Safe task","min":10,"__proto__":{"polluted":true}}}]}'),
    });
    assert.equal(poll.status, 200);
    assert.equal(({}).polluted, undefined, "Prototype pollution must never occur");

    // 8. Auto-update headers, SW no-store/SKIP_WAITING/sw-updated & zero color painted on body map
    const hdr = fs.readFileSync(path.join(up, "_headers"), "utf8");
    assert.ok(hdr.includes("Cache-Control: no-cache, no-store, must-revalidate"));
    const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
    assert.ok(sw.includes('cache: "reload"') && sw.includes("SKIP_WAITING") && sw.includes("sw-updated"));
    const sh = fs.readFileSync(path.join(up, "assets/shell.js"), "utf8");
    assert.ok(sh.includes("window.__bcUpd") && sh.includes("SKIP_WAITING"));
    const css = fs.readFileSync(path.join(up, "assets/styles.css"), "utf8");
    assert.ok(css.includes(".bm.sel { fill: transparent !important; stroke: transparent !important; filter: none !important;"), "Body map must paint ZERO color on anatomy image");
  });

  await T("Same user ID gets 100% identical data across 3 browsers (Email, linked Telegram, concurrent ticks & live updates)", async () => {
    // Static store.js cross-browser parity guards
    const storeJs = fs.readFileSync(path.join(up, "assets/store.js"), "utf8");
    for (const req of ['"theme","size"', 'localStorage.removeItem("bc_bobo_local")', 'pat:0,xat:0,xm:0', 'await J(),Ve(),De()', 'localStorage.removeItem("bc1")', 'addEventListener("bc-prof",Ve)']) {
      assert.ok(storeJs.includes(req), `store.js missing cross-browser parity logic: ${req}`);
    }

    const today = (await jfetch("/api/health")).data.today;
    const now = Date.now();
    // Minimal real 1x1 JPEG bytes for avatar verification
    const jpg1 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==";
    const jpg2 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==";

    // â”€â”€ Browser 1: Register & populate full dataset â”€â”€
    const b1 = await jfetch("/api/auth/register", { method: "POST", body: { email: "parity@example.com", password: "Password123!", name: "Kevin Parity" } });
    assert.equal(b1.status, 200);
    const owner = b1.data.owner, tok1 = b1.data.token;
    await jfetch("/api/account/avatar", { method: "POST", token: tok1, body: { avatar: jpg1 } });
    await jfetch("/api/bobo/consent", { method: "POST", token: tok1, body: { ok: true } });

    await jfetch("/api/sync", {
      method: "POST", token: tok1,
      body: {
        since: 0,
        ops: [
          { kind: "dtask", id: "pt1", u: now, data: { id: "pt1", name: "Study beams", min: 45, at: "08:00", on: today, from: today, days: [] } },
          { kind: "dtask", id: "pt2", u: now, data: { id: "pt2", name: "Evening run", min: 30, at: "18:00", on: today, from: today, days: [] } },
          { kind: "tday", id: today, u: now, data: { id: today, t: { "pt1|_self": [1, now] } } },
          { kind: "circle", id: "circle", u: now, data: { id: "circle", people: [{ id: "m1", name: "Family", what: "Show up daily" }] } },
          { kind: "prefs", id: "prefs", u: now, data: { id: "prefs", free: 5, profile: { name: "Kevin Parity", goal: "Build Boringo", theme: "dark", size: "l", at: now } } },
          { kind: "ex", id: "L-pushups", u: now, data: { id: "L-pushups", name: "Push-ups", cat: "push", r: 15, place: "home" } },
          { kind: "gday", id: today, u: now, data: { id: today, p: [{ e: "L-pushups", r: 15, s: 2 }], t: { "m1|L-pushups": [1, now] } } },
          { kind: "prefs", id: "lib", u: now, data: { id: "lib", road: { goal: "Master consistency", stops: [{ id: "rs1", t: "Start small", s: "2 minutes", done: 1 }] }, ck: { rs1: 1 }, at: now } },
          { kind: "reminder", id: "prem1", u: now, data: { id: "prem1", title: "Review notes", at: "09:00", on: today, from: today, days: [], arch: false } },
        ],
      },
    });
    await MOCK_CTL({ reset: true, grok: [{ text: "Saved for your other devices." }] });
    await boboChat(tok1, "parity-msg-1", "Hello from browser 1");

    // â”€â”€ Browser 2: Brand-new session signing in with SAME email/password â”€â”€
    const b2 = await jfetch("/api/auth/login", { method: "POST", body: { email: "parity@example.com", password: "Password123!" } });
    assert.equal(b2.status, 200);
    assert.equal(b2.data.owner, owner, "Browser 2 MUST resolve to exact same canonical owner ID");
    assert.equal(b2.data.hasServerData, true);
    const tok2 = b2.data.token;
    const s2 = await jfetch("/api/sync", { method: "POST", token: tok2, body: { since: 0, ops: [] } });
    const map2 = (kind) => Object.fromEntries(s2.data.changes.filter((c) => c.kind === kind).map((c) => [c.id, c.data]));
    assert.equal(map2("dtask").pt1?.name, "Study beams");
    assert.equal(map2("dtask").pt2?.name, "Evening run");
    assert.equal(map2("tday")[today]?.t?.["pt1|_self"]?.[0], 1);
    assert.equal(map2("circle").circle?.people?.[0]?.name, "Family");
    assert.equal(map2("prefs").prefs?.profile?.theme, "dark");
    assert.equal(map2("prefs").prefs?.profile?.size, "l");
    assert.equal(map2("prefs").prefs?.profile?.goal, "Build Boringo");
    assert.equal(s2.data.svc.avatar, jpg1, "Browser 2 must receive exact uploaded avatar");
    assert.equal(map2("gday")[today]?.t?.["m1|L-pushups"]?.[0], 1);
    assert.equal(map2("prefs").lib?.road?.goal, "Master consistency");
    assert.equal(map2("reminder").prem1?.title, "Review notes");
    const convs2 = await jfetch("/api/bobo", { token: tok2 });
    assert.ok(convs2.data.convs?.length >= 1, "Browser 2 must see Browser 1's BOBO conversation");

    // â”€â”€ Browser 3: Link Telegram to Browser 1, then sign in via Telegram /pair on brand-new Browser 3 â”€â”€
    const lk = await jfetch("/api/link/start", { method: "POST", token: tok1 });
    await jfetch("/api/telegram/webhook", {
      method: "POST", headers: { "x-telegram-bot-api-secret-token": "v210secret_token_123456" },
      body: { update_id: 9901, callback_query: { id: "cb9901", from: { id: 999111, first_name: "KevinTG" }, message: { message_id: 1, chat: { id: 999111, type: "private" } }, data: "lk:y:" + lk.data.key } },
    });
    const st3 = await jfetch("/api/link/status?key=" + lk.data.key);
    assert.equal(st3.data.state, "done");
    assert.equal(st3.data.owner, owner, "Browser 3 (Telegram) MUST resolve to exact same canonical owner ID");
    const s3 = await jfetch("/api/sync", { method: "POST", token: st3.data.token, body: { since: 0, ops: [] } });
    assert.ok(s3.data.changes.some((c) => c.kind === "dtask" && c.id === "pt1"), "Browser 3 sees pt1");
    assert.equal(s3.data.svc.avatar, jpg1, "Browser 3 sees avatar");

    // â”€â”€ Concurrent edits: Browser 1 keeps pt1 ticked while Browser 2 ticks pt2 simultaneously â”€â”€
    const tConc = Date.now() + 500;
    await Promise.all([
      jfetch("/api/sync", { method: "POST", token: tok1, body: { since: s2.data.now, ops: [{ kind: "tday", id: today, u: tConc, data: { id: today, t: { "pt1|_self": [1, tConc] } } }] } }),
      jfetch("/api/sync", { method: "POST", token: tok2, body: { since: s2.data.now, ops: [{ kind: "tday", id: today, u: tConc + 10, data: { id: today, t: { "pt2|_self": [1, tConc + 10] } } }] } }),
    ]);
    // Both browsers sync and MUST converge with BOTH pt1 and pt2 ticked!
    for (const [label, tk] of [["Browser 1", tok1], ["Browser 2", tok2], ["Browser 3", st3.data.token]]) {
      const sy = await jfetch("/api/sync", { method: "POST", token: tk, body: { since: 0, ops: [] } });
      const td = sy.data.changes.find((c) => c.kind === "tday" && c.id === today)?.data?.t || {};
      assert.equal(td["pt1|_self"]?.[0], 1, `${label} must retain pt1 tick after concurrent merge`);
      assert.equal(td["pt2|_self"]?.[0], 1, `${label} must receive pt2 tick after concurrent merge`);
    }

    // â”€â”€ Live update propagation: Browser 2 edits pt1, changes avatar, removes motivator â”€â”€
    const tUpd = tConc + 1000;
    await jfetch("/api/account/avatar", { method: "POST", token: tok2, body: { avatar: jpg2 } });
    await jfetch("/api/sync", {
      method: "POST", token: tok2,
      body: {
        since: 0,
        ops: [
          { kind: "dtask", id: "pt1", u: tUpd, data: { id: "pt1", name: "Study beams (updated)", min: 60, at: "08:00", on: today, from: today, days: [] } },
          { kind: "circle", id: "circle", u: tUpd, data: { id: "circle", people: [] } },
        ],
      },
    });
    const after1 = await jfetch("/api/sync", { method: "POST", token: tok1, body: { since: 0, ops: [] } });
    assert.equal(after1.data.changes.find((c) => c.id === "pt1")?.data?.name, "Study beams (updated)");
    assert.equal(after1.data.changes.find((c) => c.id === "pt1")?.data?.min, 60);
    assert.equal(after1.data.changes.find((c) => c.kind === "circle")?.data?.people?.length, 0);
    assert.equal(after1.data.svc.avatar, jpg2, "Browser 1 must immediately receive Browser 2's updated avatar");
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
} finally {
  try { mock.kill(); } catch {}
  try { srv.kill(); } catch {}
}