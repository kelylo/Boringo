// Boringo v3.0 Automated QA Suite
import fs from "fs";
import path from "path";
import assert from "node:assert/strict";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const rd = (f) => fs.readFileSync(path.join(root, f), "utf8");

let pass = 0;
const ok = (name, cond, detail = "") => {
  if (!cond) throw new Error(`FAIL: ${name}${detail ? " -> " + detail : ""}`);
  pass++;
  console.log("  ✓ " + name);
};

console.log("=== 1. Static Product & Asset Checks ===");
ok("gym.js removed", !fs.existsSync(path.join(root, "assets/gym.js")));
ok("body-front.jpg removed", !fs.existsSync(path.join(root, "icons/body-front.jpg")));
ok("body-back.jpg removed", !fs.existsSync(path.join(root, "icons/body-back.jpg")));
ok("screenshots/gym.jpg removed", !fs.existsSync(path.join(root, "screenshots/gym.jpg")));
ok("tasks.js & roadmap.js merged into plan.js", fs.existsSync(path.join(root, "assets/plan.js")) && !fs.existsSync(path.join(root, "assets/tasks.js")) && !fs.existsSync(path.join(root, "assets/roadmap.js")));
ok("Gumroad completely removed from store.js", !rd("assets/store.js").includes("gumroad.com") && !rd("assets/store.js").includes("ea976dbab423913bbb42081b"));
ok("AdSense ca-pub kept for Free users", rd("assets/store.js").includes("ca-pub-2018487631294775") && rd("index.html").includes("ca-pub-2018487631294775"));
ok("AdSense gated on Premium/Pro in index.html", rd("index.html").includes('u.tier==="premium"||u.tier==="pro"'));
const stripComments = (txt) => txt.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
ok("Zero Telegram UI in onboarding/settings/about/index/manifest",
  !/telegram/i.test(stripComments(rd("assets/onboarding.js"))) &&
  !/telegram/i.test(stripComments(rd("assets/settings.js"))) &&
  !/telegram/i.test(rd("about.html")) &&
  !/telegram/i.test(rd("index.html")) &&
  !/telegram/i.test(rd("manifest.webmanifest"))
);
ok("Messaging A + B + C live in index.html & about.html",
  /show up for what matters\./i.test(rd("index.html")) &&
  /turn meaningful goals into consistent action/i.test(rd("index.html")) &&
  /whatever you(&rsquo;|')re working toward, keep showing up\./i.test(rd("index.html")) &&
  /five push-ups/i.test(rd("about.html"))
);
const shell = rd("assets/shell.js");
ok("4-tab navigation (Today, Plan, Progress, Settings)",
  shell.includes('["index","Today","compass"],["plan","Plan","target"],["progress","Progress","chart"],["settings","Settings","gear"]')
);
ok("All 6 mascot moods preserved in shell.js & brand.html",
  ["calm", "happy", "fire", "legend", "worried", "sad"].every((m) => shell.includes(`"${m}":`) && rd("brand.html").includes(`${m}.svg`))
);
const manifest = JSON.parse(rd("manifest.webmanifest"));
ok("Manifest has 4 clean shortcuts & no gym", manifest.shortcuts.length === 4 && !JSON.stringify(manifest).toLowerCase().includes("gym"));

console.log("\n=== 2. 1 Action = 1 Tick Logic Verification ===");
const stSrc = rd("assets/store.js");
ok("store.js Ot(e,t) computes 1 action = 1 tick without motivator multiplication",
  stSrc.includes('all:l.length,done:doneCnt,gymAll:0,gymDone:0,taskAll:l.length,taskDone:doneCnt')
);
ok("store.js supports legacy tday key migration", stSrc.includes('k.startsWith(d.id+"|")'));

console.log("\n=== 3. Live Local D1 API & Tier Enforcement ===");
const base = "http://127.0.0.1:8790";
const hRes = await fetch(base + "/api/health");
const health = await hRes.json();
ok("/api/health returns ok & version 1.001", hRes.status === 200 && health.ok && health.version === "1.001" && health.build.startsWith("1.001-"), JSON.stringify(health));

// Create a guest device session
const devRes = await fetch(base + "/api/device", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
const dev = await devRes.json();
ok("Guest device created", devRes.status === 200 && !!dev.token, JSON.stringify(dev));
const authH = { "content-type": "application/json", authorization: "Bearer " + dev.token };

// Check /api/me defaults to Free tier
const meFree = await (await fetch(base + "/api/me", { headers: authH })).json();
dev.owner = meFree.owner;
ok("Default user is Free tier (adFree=false, limit=8, maxTargets=1)",
  !!dev.owner && meFree.tier === "free" && meFree.adFree === false && meFree.ai?.limit === 8 && meFree.maxTargets === 1,
  JSON.stringify(meFree)
);

// Wrong admin key must be rejected
const badAdm = await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "wrong" }, body: JSON.stringify({ owner: dev.owner, tier: "pro" }) });
ok("/api/admin/tier rejects bad secret (403)", badAdm.status === 403);

// Upgrade to Premium via ADMIN_SECRET ("ak" in run-all.mjs)
const premRes = await (await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "ak" }, body: JSON.stringify({ owner: dev.owner, tier: "premium", days: 30 }) })).json();
ok("Admin upgrades user to Premium (adFree=true, limit=40, maxTargets=5, allowSnap=true)",
  premRes.ok && premRes.tier === "premium" && premRes.adFree === true && premRes.limit === 40 && premRes.maxTargets === 5 && premRes.allowSnap === true,
  JSON.stringify(premRes)
);

// Upgrade to Pro
const proRes = await (await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "ak" }, body: JSON.stringify({ owner: dev.owner, tier: "pro", days: 30 }) })).json();
ok("Admin upgrades user to Pro (Deep Reasoning, limit=120, allowVoice=true, allowResearch=true)",
  proRes.ok && proRes.tier === "pro" && proRes.adFree === true && proRes.limit === 120 && proRes.allowVoice === true && proRes.allowResearch === true,
  JSON.stringify(proRes)
);

// Check /api/bobo reflects Pro tier metadata
const boInfo = await (await fetch(base + "/api/bobo", { headers: authH })).json();
ok("/api/bobo returns Pro Paid AI metadata", boInfo.tier === "pro" && boInfo.limit === 120 && boInfo.allowResearch === true && boInfo.allowVoice === true, JSON.stringify(boInfo));

// Check /api/billing/checkout degrades gracefully when Stripe keys aren't set yet
const co = await (await fetch(base + "/api/billing/checkout", { method: "POST", headers: authH, body: JSON.stringify({ plan: "premium" }) })).json();
ok("/api/billing/checkout gracefully handles unconfigured Stripe", co.ok === false && co.configured === false && /launching soon/i.test(co.message || ""), JSON.stringify(co));

// Downgrade back to Free and verify /api/sync carries tier & adFree accurately
await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "ak" }, body: JSON.stringify({ owner: dev.owner, tier: "free" }) });
const syncRes = await (await fetch(base + "/api/sync", { method: "POST", headers: authH, body: JSON.stringify({ since: 0, items: [] }) })).json();
ok("/api/sync returns Free tier & adFree=false", syncRes.svc?.tier === "free" && syncRes.svc?.adFree === false, JSON.stringify(syncRes.svc));

// Verify /api/bobo/chat blocks Free user from Snap & Plan
await fetch(base + "/api/bobo/consent", { method: "POST", headers: authH, body: JSON.stringify({ ok: true }) });
const snapRes = await fetch(base + "/api/bobo/chat", {
  method: "POST",
  headers: authH,
  body: JSON.stringify({ rid: "snaptest1234", text: "Read this", image: { data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", mimeType: "image/png" } }),
});
const snapTxt = await snapRes.text();
ok("Free user blocked from Snap & Plan with clear tier message", snapTxt.includes('"code":"tier"') || snapTxt.includes("Premium and Pro"), snapTxt);

console.log(`\nALL ${pass} v3.0 CHECKS PASSED!`);
