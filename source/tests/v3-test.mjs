// Boringo v1.002 Automated QA Suite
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
ok("AdSense gated on Pro/Premium in index.html", rd("index.html").includes('u.tier==="premium"||u.tier==="pro"'));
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

console.log("\n=== 1b. v1.002 Code & Safety Checks ===");
const stSrc = rd("assets/store.js");
const wkSrc = rd("_worker.js");
const boSrv = rd("source/bobo.server.js");
const cssSrc = rd("assets/styles.css");
ok("Share carousel hides scrollbars across engines",
  cssSrc.includes(".sh-track::-webkit-scrollbar{display:none") &&
  cssSrc.includes("scrollbar-width:none") &&
  cssSrc.includes("dialog.sheet.sh-dialog")
);
ok("No fake prices or countdown urgency in store.js pricing modal",
  !/\$9|\$19|\$29|50%\s*off|limited\s*time/i.test(stSrc.slice(stSrc.indexOf("function openPlanSheet"), stSrc.indexOf("function openPlanSheet") + 3200))
);
ok("Worker cron has zero legacy gym pushes & zero /tasks URLs",
  !/url:\s*"\/tasks"/.test(wkSrc) &&
  !/people are waiting/i.test(wkSrc)
);
ok("boModel preserves existing free AI APIs when PAID_*_API_KEY unset",
  boSrv.includes("PAID_GEMINI_API_KEY") && boSrv.includes("PAID_GROK_API_KEY") && boSrv.includes("gemini-3.5-flash-lite")
);
ok("Onboarding requires explicit confirmation before completing",
  rd("assets/onboarding.js").includes("data-confirm") && rd("assets/onboarding.js").includes("if (!s.confirmed) {")
);

console.log("\n=== 2. 1 Action = 1 Tick Logic Verification ===");
ok("store.js Ot(e,t) computes 1 action = 1 tick without motivator multiplication",
  stSrc.includes('all:l.length,done:doneCnt,gymAll:0,gymDone:0,taskAll:l.length,taskDone:doneCnt')
);
ok("store.js supports legacy tday key migration", stSrc.includes('k.startsWith(d.id+"|")'));

console.log("\n=== 3. Live Local D1 API & Tier Enforcement (Free < Pro < Premium) ===");
const base = "http://127.0.0.1:8790";
const hRes = await fetch(base + "/api/health");
const health = await hRes.json();
ok("/api/health returns ok & version 1.002", hRes.status === 200 && health.ok && health.version === "1.002" && health.build.startsWith("1.002-"), JSON.stringify(health));

// Create a guest device session
const devRes = await fetch(base + "/api/device", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
const dev = await devRes.json();
ok("Guest device created", devRes.status === 200 && !!dev.token, JSON.stringify(dev));
const authH = { "content-type": "application/json", authorization: "Bearer " + dev.token };

// Check /api/me defaults to Free tier
const meFree = await (await fetch(base + "/api/me", { headers: authH })).json();
dev.owner = meFree.owner;
ok("Default user is Free tier (adFree=false, limit=10, maxTargets=1)",
  !!dev.owner && meFree.tier === "free" && meFree.adFree === false && meFree.ai?.limit === 10 && meFree.maxTargets === 1,
  JSON.stringify(meFree)
);

// Wrong admin key must be rejected
const badAdm = await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "wrong" }, body: JSON.stringify({ owner: dev.owner, tier: "pro" }) });
ok("/api/admin/tier rejects bad secret (403)", badAdm.status === 403);

// Upgrade to Pro (Recommended middle tier)
const proRes = await (await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "ak" }, body: JSON.stringify({ owner: dev.owner, tier: "pro", days: 30 }) })).json();
ok("Admin upgrades user to Pro (adFree=true, limit=40, maxTargets=5, allowSnap=false, allowVoice=false, allowPaidAi=false w/o paid key)",
  proRes.ok && proRes.tier === "pro" && proRes.adFree === true && proRes.limit === 40 && proRes.maxTargets === 5 && !proRes.allowSnap && !proRes.allowVoice && !proRes.allowPaidAi,
  JSON.stringify(proRes)
);

// Upgrade to Premium (Top tier)
const premRes = await (await fetch(base + "/api/admin/tier", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": "ak" }, body: JSON.stringify({ owner: dev.owner, tier: "premium", days: 30 }) })).json();
ok("Admin upgrades user to Premium (adFree=true, limit=120, maxTargets>=999, allowSnap=true, allowVoice=true, allowResearch=true, allowPaidAi=false w/o paid key)",
  premRes.ok && premRes.tier === "premium" && premRes.adFree === true && premRes.limit === 120 && premRes.maxTargets >= 999 && premRes.allowSnap === true && premRes.allowVoice === true && premRes.allowResearch === true && !premRes.allowPaidAi,
  JSON.stringify(premRes)
);

// Check /api/bobo reflects Premium tier metadata & free-key fallback flag
const boInfo = await (await fetch(base + "/api/bobo", { headers: authH })).json();
ok("/api/bobo returns Premium metadata", boInfo.tier === "premium" && boInfo.limit === 120 && boInfo.allowResearch === true && boInfo.allowVoice === true, JSON.stringify(boInfo));

// Check /api/billing/checkout degrades gracefully when Stripe keys aren't set yet
const co = await (await fetch(base + "/api/billing/checkout", { method: "POST", headers: authH, body: JSON.stringify({ plan: "pro" }) })).json();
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
ok("Free user blocked from Snap & Plan with clear tier message", snapTxt.includes('"code":"tier"') || /Pro|Premium/.test(snapTxt), snapTxt);

// Verify cron endpoint rejects bad secret (403) and accepts valid CRON_SECRET ("ck")
const badCron = await fetch(base + "/api/cron", { method: "POST", headers: { "x-cron-key": "wrong" } });
ok("/api/cron rejects invalid x-cron-key (403)", badCron.status === 403, String(badCron.status));
const cronRes = await fetch(base + "/api/cron", { method: "POST", headers: { "x-cron-key": "ck" } });
const cronBody = await cronRes.text();
ok("/api/cron runs cleanly with valid x-cron-key (200)", cronRes.status === 200, `${cronRes.status}: ${cronBody.slice(0, 120)}`);

console.log(`\nALL ${pass} v1.002 CHECKS PASSED!`);
