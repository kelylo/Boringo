import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

function makeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = OFF;");
  const norm = (a) => a.map((v) => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : v));
  const prep = (sql) => {
    let args = [];
    const st = {
      bind(...a) { args = norm(a); return st; },
      async first() { return db.prepare(sql).get(...args) ?? null; },
      async all() { return { results: db.prepare(sql).all(...args), success: true }; },
      async run() {
        const r = db.prepare(sql).run(...args);
        return { success: true, meta: { changes: Number(r.changes || 0), last_row_id: Number(r.lastInsertRowid || 0) } };
      },
    };
    return st;
  };
  return { prepare: prep, async batch(sts) { const out = []; for (const s of sts) out.push(await s.run()); return out; }, async exec(q) { db.exec(q); } };
}

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.resolve(here, "../../.");
const worker = (await import(pathToFileURL(path.join(up, "_worker.js")).href)).default;

const env = {
  DB: makeD1(),
  ASSETS: {
    fetch: async (req) => {
      const p = new URL(req.url).pathname;
      if (p === "/icons/og-image.png") return new Response(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), { status: 200, headers: { "content-type": "image/png" } });
      if (p === "/index.html") return new Response("<!doctype html><title>Boringo</title>", { status: 200, headers: { "content-type": "text/html" } });
      return new Response("Not found", { status: 404 });
    },
  },
};
const ctx = { waitUntil: () => {} };
const req = (url, init = {}) => worker.fetch(new Request("https://boringo.pages.dev" + url, init), env, ctx);
const jsonReq = (url, body, tok) => req(url, {
  method: "POST",
  headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) },
  body: JSON.stringify(body),
});

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log("ok  ", name);
  passed++;
}

// Valid minimal JPEG base64 (FF D8 FF E0 + padding >= 32 bytes)
const validJpgBytes = new Uint8Array(48);
validJpgBytes[0] = 0xff; validJpgBytes[1] = 0xd8; validJpgBytes[2] = 0xff; validJpgBytes[3] = 0xe0;
const validJpgDataUrl = "data:image/jpeg;base64," + Buffer.from(validJpgBytes).toString("base64");

let aliceTok, aliceSlug, bobTok;

await test("Larger frameless tab favicons & mood SVGs updated cleanly", () => {
  const favSvg = fs.readFileSync(path.join(up, "icons/favicon.svg"), "utf8");
  assert.ok(favSvg.includes('viewBox="12 12 96 96"'), "favicon.svg should use tight full-bleed viewBox");
  assert.ok(favSvg.includes('stroke="#0A0B0A"'), "favicon.svg should have crisp dark border");
  for (const m of ["calm", "happy", "fire", "legend", "sad", "worried"]) {
    const svg = fs.readFileSync(path.join(up, "icons/mood", m + ".svg"), "utf8");
    assert.ok(svg.includes('viewBox="12 12 96 96"'), `mood/${m}.svg missing tight viewBox`);
  }
  assert.ok(fs.statSync(path.join(up, "icons/favicon-32.png")).size > 500, "favicon-32.png missing");
  assert.ok(fs.statSync(path.join(up, "favicon.ico")).size > 800, "favicon.ico missing");
  for (const fn of ["index.html", "about.html", "privacy.html", "terms.html", "offline.html", "brand.html"]) {
    const html = fs.readFileSync(path.join(up, fn), "utf8");
    assert.ok(html.includes("favicon.svg?v=217"), `${fn} missing favicon.svg link`);
    assert.ok(!/<img[^>]+favicon\.svg/.test(html), `${fn} img tag should keep boringo.svg`);
  }
  const sh = fs.readFileSync(path.join(up, "assets/shell.js"), "utf8");
  assert.ok(sh.includes("/icons/mood/${t}.svg?v=217"), "shell.js should switch dynamic favicon to /icons/mood/");
});

await test("Service worker bypasses /s/ share routes", () => {
  const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
  assert.ok(sw.includes('url.pathname.startsWith("/s/")'), "sw.js must bypass /s/");
});

await test("Authenticated user creates stable public share link & saves positive stats + OG image", async () => {
  const reg = await jsonReq("/api/auth/register", { email: "alice@example.com", password: "password123", name: "Alice Mercer" });
  assert.equal(reg.status, 200);
  const rj = await reg.json();
  aliceTok = rj.token;

  const g1 = await req("/api/share-card", { headers: { authorization: "Bearer " + aliceTok } });
  assert.equal(g1.status, 200);
  const j1 = await g1.json();
  assert.match(j1.slug, /^[a-z0-9]{10}$/);
  aliceSlug = j1.slug;

  // Reject invalid image signature
  const bad = await jsonReq("/api/share-card", { ogImage: "data:image/jpeg;base64," + Buffer.from("NOT_A_REAL_JPEG_123456789012345678901234").toString("base64") }, aliceTok);
  assert.equal(bad.status, 400);

  // Save valid card with private task bait ignored & negative stage sanitized to calm
  const sv = await jsonReq("/api/share-card", {
    enabled: true,
    showAvatar: true,
    displayName: "Alice Mercer",
    avatarUrl: "https://lh3.googleusercontent.com/a/alice-photo",
    streak: 14,
    weekPct: 86,
    activeDays: 6,
    weekDots: [{ d: "M", s: 2 }, { d: "T", s: 2 }, { d: "W", s: 1 }, { d: "T", s: 2 }, { d: "F", s: 2 }, { d: "S", s: 2 }, { d: "S", s: 0 }],
    stage: "sad",
    tagline: "Showing up daily. Keeping the promise.",
    ogImage: validJpgDataUrl,
    privateTasks: ["SECRET_TASK"],
  }, aliceTok);
  assert.equal(sv.status, 200);
  const sj = await sv.json();
  assert.equal(sj.slug, aliceSlug, "slug must remain stable");
  assert.equal(sj.enabled, true);
  assert.equal(sj.hasOgImage, true);
});

await test("Public API returns only safe fields (no owner ID, email, or private data)", async () => {
  const res = await req(`/api/public-card/${aliceSlug}`);
  assert.equal(res.status, 200);
  const txt = await res.text();
  assert.ok(!txt.includes("alice@example.com"), "must never leak email");
  assert.ok(!txt.includes("SECRET_TASK"), "must never leak private tasks");
  assert.ok(!txt.includes("owner"), "must never leak internal owner ID");
  const j = JSON.parse(txt);
  assert.equal(j.card.displayName, "Alice Mercer");
  assert.equal(j.card.streak, 14);
  assert.equal(j.card.weekPct, 86);
  assert.equal(j.card.activeDays, 6);
  assert.equal(j.card.stage, "calm", "negative mood must sanitize to positive stage");
  assert.equal(j.card.avatarUrl, "https://lh3.googleusercontent.com/a/alice-photo");
});

await test("SSR /s/:slug serves dynamic Open Graph metadata, smart CTAs & binary OG image", async () => {
  const page = await req(`/s/${aliceSlug}`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-type") || "", /text\/html/);
  const html = await page.text();
  assert.ok(html.includes(`property="og:title" content="Alice Â· 14-day streak on Boringo"`), "missing dynamic og:title");
  assert.ok(html.includes(`property="og:image" content="https://boringo.pages.dev/s/${aliceSlug}/card.jpg?v=`), "missing dynamic og:image");
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'), "missing twitter card");
  assert.ok(html.includes("Start your journey"), "missing primary CTA");
  assert.ok(html.includes("Already have an account? Sign in"), "missing secondary CTA");
  assert.ok(html.includes(`/?ref=${aliceSlug}&amp;entry=start`), "missing ref start link");
  assert.ok(html.includes(`return=/s/${aliceSlug}`), "missing return URL on sign-in link");
  assert.ok(html.includes("lh3.googleusercontent.com/a/alice-photo"), "missing circular avatar");
  assert.ok(!html.includes("alice@example.com"), "must never leak email in SSR HTML");

  const img = await req(`/s/${aliceSlug}/card.jpg`);
  assert.equal(img.status, 200);
  assert.equal(img.headers.get("content-type"), "image/jpeg");
  const bytes = new Uint8Array(await img.arrayBuffer());
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
});

await test("Hiding photo omits avatarUrl from public API and SSR HTML", async () => {
  const sv = await jsonReq("/api/share-card", { showAvatar: false }, aliceTok);
  assert.equal(sv.status, 200);
  const api = await (await req(`/api/public-card/${aliceSlug}`)).json();
  assert.equal(api.card.avatarUrl, "");
  const html = await (await req(`/s/${aliceSlug}`)).text();
  assert.ok(!html.includes("lh3.googleusercontent.com/a/alice-photo"), "hidden avatar must not render");
});

await test("Referral attribution works once, blocks self-referral and duplicates", async () => {
  // Self-referral blocked
  const selfRef = await (await jsonReq("/api/referral/claim", { slug: aliceSlug }, aliceTok)).json();
  assert.equal(selfRef.attributed, false);

  // New user registers with ref=aliceSlug
  const reg2 = await jsonReq("/api/auth/register", { email: "bob@example.com", password: "password123", name: "Bob", ref: aliceSlug });
  assert.equal(reg2.status, 200);
  const bj = await reg2.json();
  bobTok = bj.token;

  // Duplicate attribution blocked
  const dup = await (await jsonReq("/api/referral/claim", { slug: aliceSlug }, bobTok)).json();
  assert.equal(dup.attributed, false);

  const row = await env.DB.prepare("SELECT COUNT(*) as n FROM referrals WHERE referrer_slug = ?").bind(aliceSlug).first();
  assert.equal(row.n, 1, "exactly one referral row should exist");
});

await test("Disabling public link stops exposing data and returns 404 everywhere", async () => {
  const off = await jsonReq("/api/share-card", { enabled: false }, aliceTok);
  assert.equal(off.status, 200);
  assert.equal((await req(`/api/public-card/${aliceSlug}`)).status, 404);
  assert.equal((await req(`/s/${aliceSlug}`)).status, 404);
  assert.equal((await req(`/s/${aliceSlug}/card.jpg`)).status, 404);
});

await test("Invalid public slug returns clean 404 page", async () => {
  const res = await req("/s/nonexistent99");
  assert.equal(res.status, 404);
  const html = await res.text();
  assert.ok(html.includes("This progress card isn\u2019t available"));
  assert.ok(html.includes("Start your journey"));
});

await test("Deleting account removes public share row immediately", async () => {
  // Re-enable Alice first, verify 200, then delete account
  await jsonReq("/api/share-card", { enabled: true }, aliceTok);
  assert.equal((await req(`/s/${aliceSlug}`)).status, 200);
  const del = await jsonReq("/api/account/delete", { confirm: "delete" }, aliceTok);
  assert.equal(del.status, 200);
  assert.equal((await req(`/s/${aliceSlug}`)).status, 404);
});

await test("All 4 Share Streak entry points, platform specs, 6 presets & Boringo fallback wired", () => {
  const td = fs.readFileSync(path.join(up, "assets/today.js"), "utf8");
  const sh = fs.readFileSync(path.join(up, "assets/shell.js"), "utf8");
  const se = fs.readFileSync(path.join(up, "assets/settings.js"), "utf8");
  const pg = fs.readFileSync(path.join(up, "assets/progress.js"), "utf8");
  const st = fs.readFileSync(path.join(up, "assets/store.js"), "utf8");
  const ob = fs.readFileSync(path.join(up, "assets/onboarding.js"), "utf8");
  const wk = fs.readFileSync(path.join(up, "_worker.js"), "utf8");
  assert.ok(td.includes("data-open-share"), "today.js missing Share streak button");
  assert.ok(sh.includes('class="s-share" data-open-share'), "shell.js sidebar missing Share streak button");
  assert.ok(se.includes('p("share","share","Share &amp; privacy"'), "settings.js missing Share & privacy tile");
  assert.ok(pg.includes("openShareSheet()"), "progress.js must open unified openShareSheet");
  for (const needle of [
    "boringo-story.png", "boringo-feed.png", "boringo-x.png", "boringo-whatsapp.png",
    "[1080,1920]", "[1080,1350]", "[1200,675]", "[1080,1080]",
    "Proud", "Milestone", "Simple", "Spark", "Glass", "Editorial", "Ring",
    "Show profile picture", "navigator.share({files:[file],text})",
  ]) assert.ok(st.includes(needle), `store.js missing ${needle}`);
  assert.ok(!st.includes("navigator.share({files:[file],title:"), "Must NOT split share with separate url/title alongside files");
  assert.ok(wk.includes('src="/icons/boringo.svg?v=217"'), "SSR /s/:slug missing Boringo icon fallback");
  assert.ok(ob.includes("data-tick-practice") && ob.includes("PRACTICE") && ob.includes("ob4-hero") && ob.includes("?v=217"), "onboarding.js missing 4-screen reactive markers");
});

await test("Hardcoded boringo-timer cron key works, rejects wrong keys & VAPID subject is valid", async () => {
  const ok = await req("/api/cron", { method: "POST", headers: { "x-cron-key": "brg-cron-2026-9f4e7c1a8b3d5e2f" } });
  assert.equal(ok.status, 200);
  const bad = await req("/api/cron", { method: "POST", headers: { "x-cron-key": "wrong-key" } });
  assert.equal(bad.status, 403);
  const miss = await req("/api/cron", { method: "POST" });
  assert.equal(miss.status, 403);
  const wk = fs.readFileSync(path.join(up, "_worker.js"), "utf8");
  assert.ok(wk.includes("mailto:niyonsabakevin15@gmail.com"), "VAPID subject should use valid mailto");
  assert.ok(!wk.includes("mailto:compass@"), "old compass VAPID subject must be removed");
  const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
  assert.ok(sw.includes("renotify: true"), "sw.js push should set renotify: true");
});

console.log(`\n${passed} passed, 0 failed`);
