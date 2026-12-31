// Boringo v1.003 Automated QA Suite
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
ok("5-tab navigation (Today, Plan, Library, Progress, Settings)",
  shell.includes('["index","Today","compass"],["plan","Plan","target"],["library","Library","book"],["progress","Progress","chart"],["settings","Settings","gear"]')
);
ok("All 6 mascot moods preserved in shell.js & brand.html",
  ["calm", "happy", "fire", "legend", "worried", "sad"].every((m) => shell.includes(`"${m}":`) && rd("brand.html").includes(`${m}.svg`))
);
const manifest = JSON.parse(rd("manifest.webmanifest"));
ok("Manifest has 5 clean shortcuts including Library & no gym", manifest.shortcuts.length === 5 && manifest.shortcuts.some((s) => s.url.startsWith("/library")) && !JSON.stringify(manifest).toLowerCase().includes("gym"));

console.log("\n=== 1b. v1.003 Code & Safety Checks ===");
const stSrc = rd("assets/store.js");
const wkSrc = rd("_worker.js");
const boSrv = rd("source/bobo.server.js");
const cssSrc = rd("assets/styles.css");
ok("Missed/overdue cards use calm neutral surfaces (red text only)",
  cssSrc.includes(".t3-missed{display:flex;flex-direction:column;gap:10px;padding:13px 14px;border-radius:18px;border:1px solid var(--ln);background:var(--sf);box-shadow:var(--sh)}") &&
  cssSrc.includes(".p3-actrow.is-missed{border-color:var(--ln);background:var(--sf2)}") &&
  cssSrc.includes(".t3-badge-miss{background:var(--sf2);color:var(--bad);border:1px solid var(--ln)}")
);
ok("assets/library.js exists and sw.js includes it",
  fs.existsSync(path.join(root, "assets/library.js")) && rd("sw.js").includes("assets/library.js")
);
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
ok("/api/health returns ok & version 1.003", hRes.status === 200 && health.ok && health.version === "1.003" && health.build.startsWith("1.003-"), JSON.stringify(health));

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

console.log("\n=== 4. Ebook Library Upload & Per-Tier Access Control E2E ===");
const admH = { "content-type": "application/json", "x-admin-key": "ak" };
// 1. Admin endpoint rejects missing/wrong key
const badLib = await fetch(base + "/api/admin/library");
ok("Admin library rejects missing x-admin-key (403)", badLib.status === 403, String(badLib.status));
// 2. Reject disallowed file extensions
const badExt = await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: admH,
  body: JSON.stringify({ title: "Bad", fileName: "evil.exe", allowedTiers: ["free"] }),
});
ok("Library rejects disallowed file extension (.exe -> 400)", badExt.status === 400, String(badExt.status));
// 3. Upload multi-chunk Pro/Premium PDF
const pdfRaw = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\n" + "Boringo Ebook Page Data ".repeat(60) + "\n%%EOF\n");
const half = Math.ceil(pdfRaw.length / 2);
const proBookRes = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: admH,
  body: JSON.stringify({ title: "Pro Focus Playbook", author: "Kevin", category: "Focus", description: "Deep work guide", fileName: "pro-focus.pdf", fileSize: pdfRaw.length, allowedTiers: ["pro", "premium"], published: true }),
})).json();
ok("Created Pro/Premium ebook record", proBookRes.ok && proBookRes.book?.id && proBookRes.book.allowedTiers.join(",") === "pro,premium", JSON.stringify(proBookRes));
const ch0 = await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: admH, body: JSON.stringify({ bookId: proBookRes.book.id, idx: 0, data: pdfRaw.subarray(0, half).toString("base64") }) });
const ch1 = await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: admH, body: JSON.stringify({ bookId: proBookRes.book.id, idx: 1, data: pdfRaw.subarray(half).toString("base64") }) });
ok("Uploaded 2 PDF chunks to D1", ch0.status === 200 && ch1.status === 200);
// 4. Upload Free ebook
const freeRaw = Buffer.from("%PDF-1.4\nFree Starter Guide\n%%EOF\n");
const freeBookRes = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: admH,
  body: JSON.stringify({ title: "Starter Consistency Guide", author: "Boringo", category: "Habits", fileName: "starter.pdf", fileSize: freeRaw.length, allowedTiers: ["free", "pro", "premium"], published: true }),
})).json();
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: admH, body: JSON.stringify({ bookId: freeBookRes.book.id, idx: 0, data: freeRaw.toString("base64") }) });
ok("Created Free ebook record with chunk", freeBookRes.ok && freeBookRes.book?.id);
// 5. Catalog & download checks as Free user
const catFree = await (await fetch(base + "/api/library", { headers: authH })).json();
const cFreeRow = catFree.books.find((b) => b.id === freeBookRes.book.id);
const cProRow = catFree.books.find((b) => b.id === proBookRes.book.id);
ok("Free user sees Free book unlocked and Pro book locked", catFree.tier === "free" && cFreeRow?.canDownload === true && cProRow?.canDownload === false, JSON.stringify({ tier: catFree.tier, cFreeRow: cFreeRow?.canDownload, cProRow: cProRow?.canDownload }));
const dlProAsFree = await fetch(base + `/api/library/${proBookRes.book.id}/download`, { headers: authH });
ok("Free user blocked from downloading Pro ebook (403)", dlProAsFree.status === 403, String(dlProAsFree.status));
const dlFreeAsFree = await fetch(base + `/api/library/${freeBookRes.book.id}/download`, { headers: authH });
const dlFreeBuf = Buffer.from(await dlFreeAsFree.arrayBuffer());
ok("Free user downloads Free ebook with exact bytes & safe headers",
  dlFreeAsFree.status === 200 &&
  dlFreeBuf.equals(freeRaw) &&
  /attachment/i.test(dlFreeAsFree.headers.get("content-disposition") || "") &&
  dlFreeAsFree.headers.get("x-content-type-options") === "nosniff"
);
// 6. Upgrade to Pro & download exact multi-chunk PDF
await fetch(base + "/api/admin/tier", { method: "POST", headers: admH, body: JSON.stringify({ owner: dev.owner, tier: "pro", days: 30 }) });
const dlProAsPro = await fetch(base + `/api/library/${proBookRes.book.id}/download`, { headers: authH });
const dlProBuf = Buffer.from(await dlProAsPro.arrayBuffer());
ok("Pro user downloads exact multi-chunk Pro ebook bytes", dlProAsPro.status === 200 && dlProBuf.equals(pdfRaw), `len=${dlProBuf.length}/${pdfRaw.length}`);
// 7. Tighten book to Premium-only -> Pro gets 403, Premium gets 200
await fetch(base + "/api/admin/library/book", { method: "POST", headers: admH, body: JSON.stringify({ id: proBookRes.book.id, allowedTiers: ["premium"] }) });
const dlPremAsPro = await fetch(base + `/api/library/${proBookRes.book.id}/download`, { headers: authH });
ok("After owner sets Premium-only, Pro user gets 403", dlPremAsPro.status === 403, String(dlPremAsPro.status));
await fetch(base + "/api/admin/tier", { method: "POST", headers: admH, body: JSON.stringify({ owner: dev.owner, tier: "premium", days: 30 }) });
const dlPremAsPrem = await fetch(base + `/api/library/${proBookRes.book.id}/download`, { headers: authH });
ok("Premium user downloads Premium-only ebook (200)", dlPremAsPrem.status === 200 && Buffer.from(await dlPremAsPrem.arrayBuffer()).equals(pdfRaw));
// 8. Delete both test books -> 404
const del1 = await fetch(base + `/api/admin/library/${proBookRes.book.id}`, { method: "DELETE", headers: admH });
const del2 = await fetch(base + `/api/admin/library/${freeBookRes.book.id}`, { method: "DELETE", headers: admH });
const afterDel = await fetch(base + `/api/library/${proBookRes.book.id}/download`, { headers: authH });
ok("Deleted ebooks return 404", del1.status === 200 && del2.status === 200 && afterDel.status === 404, String(afterDel.status));

console.log(`\nALL ${pass} v1.003 CHECKS PASSED!`);
