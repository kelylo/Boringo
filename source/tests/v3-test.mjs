// Boringo V1.001 Automated Static, Security & Local D1 E2E Suite
import fs from "fs";
import path from "path";
import crypto from "node:crypto";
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

const base = "http://127.0.0.1:8790";
const sqlExec = async (sql, params = []) => {
  const r = await fetch(base + "/__sql", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sql, params }) });
  return r.json();
};
const sha256Hex = (s) => crypto.createHash("sha256").update(s).digest("hex");

console.log("=== 1. Static Product, Version V1.001 & Security Checks ===");
ok("gym.js removed", !fs.existsSync(path.join(root, "assets/gym.js")));
ok("body-front.jpg & body-back.jpg removed", !fs.existsSync(path.join(root, "icons/body-front.jpg")) && !fs.existsSync(path.join(root, "icons/body-back.jpg")));
ok("tasks.js & roadmap.js merged into plan.js", fs.existsSync(path.join(root, "assets/plan.js")) && !fs.existsSync(path.join(root, "assets/tasks.js")) && !fs.existsSync(path.join(root, "assets/roadmap.js")));
ok("Gumroad removed from store.js", !rd("assets/store.js").includes("gumroad.com"));
ok("AdSense ca-pub kept & gated on Pro/Premium", rd("assets/store.js").includes("ca-pub-2018487631294775") && rd("index.html").includes('u.tier==="premium"||u.tier==="pro"'));
const stripComments = (txt) => txt.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
ok("Zero Telegram UI in onboarding/settings/about/index/manifest",
  !/telegram/i.test(stripComments(rd("assets/onboarding.js"))) &&
  !/telegram/i.test(stripComments(rd("assets/settings.js"))) &&
  !/telegram/i.test(rd("about.html")) &&
  !/telegram/i.test(rd("index.html")) &&
  !/telegram/i.test(rd("manifest.webmanifest"))
);
const shell = rd("assets/shell.js");
ok("5-tab nav renamed Plan -> Task with Library (Today, Task, Library, Progress, Settings)",
  shell.includes('["index","Today","compass"],["plan","Task","target"],["library","Library","book"],["progress","Progress","chart"],["settings","Settings","gear"]') &&
  rd("assets/plan.js").includes("<h1>Task</h1>")
);
ok("Minimal line icons with Boringo brand halo present in shell.js & styled",
  shell.includes("ic-min") && shell.includes("ic-bg") && !shell.includes("ic-glass") && rd("assets/styles.css").includes("svg.ic-min")
);
ok("Zero Manage / Admin links exposed in user Library or Settings",
  !rd("assets/library.js").includes("/api/admin/") &&
  !rd("assets/library.js").includes("data-admin") &&
  !rd("assets/settings.js").includes("admin=1") &&
  !rd("assets/settings.js").includes("/kelylo")
);
ok("admin.html & assets/admin.* excluded from sw.js offline precache; library.js included",
  rd("sw.js").includes("assets/library.js") &&
  !rd("sw.js").includes("admin.html") &&
  !rd("sw.js").includes("assets/admin.js")
);
ok("Paid AI hard-locked off in bobo.server.js", rd("source/bobo.server.js").includes("PAID_AI_ENABLED = !1"));
ok("Global scrollbar hiding rules present for sheets & shelves",
  rd("assets/styles.css").includes("dialog.sheet,dialog.sheet .shb") &&
  rd("assets/styles.css").includes(".lb-shelf") &&
  rd("assets/styles.css").includes("scrollbar-width:none")
);
const stJs = rd("assets/store.js");
const prJs = rd("assets/progress.js");
ok("Share sheet is non-scrollable, Ring-only for Free, with stronger Pro/Premium value ladder",
  stJs.includes("sh-stage") &&
  !stJs.includes("sh-track") &&
  stJs.includes("if(isFree)style=\"ring\"") &&
  stJs.includes("Unlock Glass &amp; Editorial") &&
  prJs.includes("cur.length >= 3") &&
  prJs.includes("expcsv") &&
  prJs.includes("Browse past months archive in Pro")
);
ok("Missed/overdue cards remain calm neutral surface (red text only)",
  rd("assets/styles.css").includes(".t3-missed{display:flex;flex-direction:column;gap:10px;padding:13px 14px;border-radius:18px;border:1px solid var(--ln);background:var(--sf);box-shadow:var(--sh)}")
);
ok("README, CHANGELOG & docs/API_CONFIGURATION.md exist for V1.001 (Paddle documented, no Stripe)",
  rd("README.md").includes("V1.001") &&
  rd("CHANGELOG.md").includes("V1.001") &&
  rd("docs/API_CONFIGURATION.md").includes("PAID_AI_ENABLED") &&
  rd("docs/API_CONFIGURATION.md").includes("PADDLE_API_KEY") &&
  !/stripe/i.test(rd("docs/API_CONFIGURATION.md"))
);
const wrCfg = rd("wrangler.jsonc");
const aiFile = rd("assets/styles.css") && rd(".assetsignore");
ok("wrangler.jsonc & .assetsignore configure full Worker + Static Assets (keep_vars, _headers preserved, sw.js skips config)",
  wrCfg.includes('"main": "./_worker.js"') &&
  wrCfg.includes('"binding": "ASSETS"') &&
  wrCfg.includes('"keep_vars": true') &&
  aiFile.includes("_worker.js") &&
  aiFile.includes("wrangler.jsonc") &&
  !aiFile.includes("_headers") &&
  !rd("sw.js").includes("wrangler.jsonc") &&
  !rd("sw.js").includes(".assetsignore")
);
const manifest = JSON.parse(rd("manifest.webmanifest"));
ok("Manifest has 5 shortcuts with Task & Library", manifest.shortcuts.length === 5 && manifest.shortcuts.some((s) => s.name === "Task" && s.url.startsWith("/task")) && manifest.shortcuts.some((s) => s.name === "Library"));

console.log("\n=== 2. Health, Version V1.001 & Paid AI Disabled ===");
const health = await (await fetch(base + "/api/health")).json();
ok("/api/health returns version 1.001, build 1.001-*, paidAiEnabled=false",
  health.ok && health.version === "1.001" && health.build.startsWith("1.001-") && health.paidAiEnabled === false,
  JSON.stringify(health)
);

console.log("\n=== 3. Private Admin Route & Backend Authorization ===");
const admPage = await fetch(base + "/kelylo/");
const admHtml = await admPage.text();
ok("/kelylo/ serves admin.html with noindex, nofollow", admPage.status === 200 && admHtml.includes("Boringo Console") && /noindex/i.test(admPage.headers.get("x-robots-tag") || ""), String(admPage.status));
const rawAdm = await fetch(base + "/admin.html");
ok("Direct /admin.html returns 404", rawAdm.status === 404, String(rawAdm.status));

// Guest device
const dev = await (await fetch(base + "/api/device", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).json();
const authH = { "content-type": "application/json", authorization: "Bearer " + dev.token };
const meFree = await (await fetch(base + "/api/me", { headers: authH })).json();
dev.owner = meFree.owner;

// Seed an ordinary verified Google non-admin user & an authorized Google admin user (niyonsabakevin@gmail.com)
const now = Date.now();
const userTok = "a".repeat(64);
const admTok = "b".repeat(64);
await sqlExec("INSERT INTO users (owner, name, role, remind_hour, created_at, google_sub, email, email_verified, auth_provider, connection_status, last_active_at, password_hash) VALUES (?, ?, 'member', 8, ?, 'gsub_norm', 'ordinary@example.com', 1, 'google', 'connected', ?, 'SECRET_HASH_MUST_NOT_LEAK')", ["u_norm", "Ordinary Reader", now, now]);
await sqlExec("INSERT INTO sessions (token_hash, owner, last_seen, created_at) VALUES (?, 'u_norm', ?, ?)", [sha256Hex(userTok), now, now]);
await sqlExec("INSERT INTO users (owner, name, role, remind_hour, created_at, google_sub, email, email_verified, auth_provider, connection_status, last_active_at) VALUES (?, ?, 'owner', 8, ?, 'gsub_kevin', 'niyonsabakevin@gmail.com', 1, 'google', 'connected', ?)", ["u_kevin", "Kevin", now, now]);
await sqlExec("INSERT INTO sessions (token_hash, owner, last_seen, created_at) VALUES (?, 'u_kevin', ?, ?)", [sha256Hex(admTok), now, now]);

const normH = { "content-type": "application/json", authorization: "Bearer " + userTok };
const adminH = { "content-type": "application/json", authorization: "Bearer " + admTok };

// Unauthorized checks
ok("Unauthenticated GET /api/admin/session -> 403", (await fetch(base + "/api/admin/session")).status === 403);
ok("Ordinary Google user GET /api/admin/session -> 403", (await fetch(base + "/api/admin/session", { headers: normH })).status === 403);
ok("Ordinary Google user GET /api/admin/overview -> 403", (await fetch(base + "/api/admin/overview", { headers: normH })).status === 403);
ok("Ordinary Google user GET /api/admin/users -> 403", (await fetch(base + "/api/admin/users", { headers: normH })).status === 403);

// Authorized admin checks
const aSes = await (await fetch(base + "/api/admin/session", { headers: adminH })).json();
ok("Authorized admin (niyonsabakevin@gmail.com) accesses /api/admin/session", aSes.ok && aSes.email === "niyonsabakevin@gmail.com" && aSes.paidAiEnabled === false, JSON.stringify(aSes));

// Users list must never expose password_hash
const uList = await (await fetch(base + "/api/admin/users", { headers: adminH })).text();
ok("/api/admin/users returns real users & never leaks password_hash", uList.includes("ordinary@example.com") && !uList.includes("SECRET_HASH_MUST_NOT_LEAK"));

// Add/remove second admin email + protect initial owner
const addAdm = await fetch(base + "/api/admin/admins", { method: "POST", headers: adminH, body: JSON.stringify({ email: "co_admin@example.com" }) });
const rmOwner = await fetch(base + "/api/admin/admins/niyonsabakevin%40gmail.com", { method: "DELETE", headers: adminH });
const rmCo = await fetch(base + "/api/admin/admins/co_admin%40example.com", { method: "DELETE", headers: adminH });
ok("Admin allowlist add/remove works and initial owner is protected", addAdm.status === 200 && rmOwner.status === 400 && rmCo.status === 200);

// Paid AI stays false even when PAID_GEMINI_API_KEY is present in env
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "premium", days: 30 }) });
const premMe = await (await fetch(base + "/api/me", { headers: normH })).json();
ok("Even on Premium with PAID_GEMINI_API_KEY set, allowPaidAi stays false in V1.001", premMe.tier === "premium" && premMe.ai?.allowPaidAi === false, JSON.stringify(premMe.ai));
const admBobo = await (await fetch(base + "/api/admin/bobo", { headers: adminH })).json();
ok("/api/admin/bobo confirms paidAiEnabled=false", admBobo.ok && admBobo.paidAiEnabled === false && admBobo.providers.some((p) => p.id === "paid_ai" && p.configured === false));
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "free" }) });

console.log("\n=== 4. Digital Bookstore CMS, Reviews, Progress, Checkout & Short-Lived Downloads ===");
// Draft book hidden from public /api/library
const draftBk = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: adminH,
  body: JSON.stringify({ title: "Secret Draft Book", status: "draft", accessMode: "free", fileName: "draft.pdf", allowedTiers: ["free", "pro", "premium"] }),
})).json();
const pubBefore = await (await fetch(base + "/api/library")).json();
ok("Draft book is hidden from public /api/library", draftBk.ok && !pubBefore.books.some((b) => b.id === draftBk.book.id));

// Paid book ($9.99) with takeaways, preview text & 2 PDF chunks
const pdfRaw = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\n" + "Boringo V1.001 Protected Ebook ".repeat(50) + "\n%%EOF\n");
const half = Math.ceil(pdfRaw.length / 2);
const paidBk = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: adminH,
  body: JSON.stringify({
    title: "The Steady Builder",
    author: "Kevin N.",
    category: "Habits and Consistency",
    description: "Turn irregular motivation into calm daily execution.",
    takeaways: ["Keep daily actions small enough to repeat", "Recover quickly after missed days"],
    previewText: "Chapter 1: Consistency begins with lowering the friction to start.",
    status: "published",
    featured: true,
    accessMode: "purchase",
    priceCents: 999,
    pageCount: 120,
    fileName: "steady-builder.pdf",
    fileSize: pdfRaw.length,
    allowedTiers: ["pro", "premium"],
  }),
})).json();
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: adminH, body: JSON.stringify({ bookId: paidBk.book.id, idx: 0, data: pdfRaw.subarray(0, half).toString("base64") }) });
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: adminH, body: JSON.stringify({ bookId: paidBk.book.id, idx: 1, data: pdfRaw.subarray(half).toString("base64") }) });
ok("Published featured paid book with 2 chunks, takeaways & preview", paidBk.ok && paidBk.book.featured && paidBk.book.priceCents === 999);

// Free book ($0)
const freeBk = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: adminH,
  body: JSON.stringify({ title: "Five Push-Ups Manifesto", author: "Boringo", category: "Personal Development", description: "Why one small promise matters.", status: "published", accessMode: "free", pageCount: 28, fileName: "manifesto.pdf", fileSize: 40, allowedTiers: ["free", "pro", "premium"] }),
})).json();
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: adminH, body: JSON.stringify({ bookId: freeBk.book.id, idx: 0, data: Buffer.from("%PDF-1.4\nFive Push-Ups\n%%EOF\n").toString("base64") }) });

// Tier-based pricing test: $10.00 book (1000 cents)
const tierBk = await (await fetch(base + "/api/admin/library/book", {
  method: "POST",
  headers: adminH,
  body: JSON.stringify({ title: "Daily Consistency Playbook", author: "Kevin N.", category: "Habits and Consistency", description: "Tier pricing test.", status: "published", accessMode: "free", priceCents: 1000, pageCount: 84, fileName: "playbook.pdf", fileSize: pdfRaw.length }),
})).json();
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: adminH, body: JSON.stringify({ bookId: tierBk.book.id, idx: 0, data: pdfRaw.subarray(0, half).toString("base64") }) });
await fetch(base + "/api/admin/library/chunk", { method: "POST", headers: adminH, body: JSON.stringify({ bookId: tierBk.book.id, idx: 1, data: pdfRaw.subarray(half).toString("base64") }) });
ok("Admin creating priced book auto-normalizes mode=purchase & displays true list price ($10.00)", tierBk.ok && tierBk.book.accessMode === "purchase" && tierBk.book.priceCents === 1000 && tierBk.book.accessLabel === "$10.00", JSON.stringify(tierBk.book));

// Free user: full $10.00, no access; free book accessible
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "free" }) });
const freeDetTier = (await (await fetch(base + `/api/library/${tierBk.book.id}`, { headers: normH })).json()).book;
const freeDetFree = (await (await fetch(base + `/api/library/${freeBk.book.id}`, { headers: normH })).json()).book;
const freeCo = await (await fetch(base + `/api/library/${tierBk.book.id}/checkout`, { method: "POST", headers: normH, body: "{}" })).json();
const freeDl = await fetch(base + `/api/library/${tierBk.book.id}/download-link`, { method: "POST", headers: normH });
ok("Free user pays full $10.00 (0% off), denied download (403), gets $0 book free", freeDetTier.hasAccess === false && freeDetTier.effectivePriceCents === 1000 && freeDetTier.discountPct === 0 && freeCo.effectivePriceCents === 1000 && freeCo.discountPct === 0 && freeDl.status === 403 && freeDetFree.hasAccess === true, JSON.stringify({ freeDetTier, freeCo, freeDlStatus: freeDl.status }));

// Pro user: 50% off ($5.00), denied download until purchase; free book accessible
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "pro", days: 30 }) });
const proDetTier = (await (await fetch(base + `/api/library/${tierBk.book.id}`, { headers: normH })).json()).book;
const proDetFree = (await (await fetch(base + `/api/library/${freeBk.book.id}`, { headers: normH })).json()).book;
const proCo = await (await fetch(base + `/api/library/${tierBk.book.id}/checkout`, { method: "POST", headers: normH, body: "{}" })).json();
const proDl = await fetch(base + `/api/library/${tierBk.book.id}/download-link`, { method: "POST", headers: normH });
ok("Pro user gets 50% off ($5.00), denied download before purchase (403), gets $0 book free", proDetTier.hasAccess === false && proDetTier.priceCents === 1000 && proDetTier.effectivePriceCents === 500 && proDetTier.discountPct === 50 && proCo.effectivePriceCents === 500 && proCo.discountPct === 50 && /50% Pro discount/i.test(proCo.message || "") && proDl.status === 403 && proDetFree.hasAccess === true, JSON.stringify({ proDetTier, proCo, proDlStatus: proDl.status }));

// Premium user: $0 (100% off, Free with Premium), immediate download of multi-chunk PDF
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "premium", days: 30 }) });
const premDetTier = (await (await fetch(base + `/api/library/${tierBk.book.id}`, { headers: normH })).json()).book;
const premDetFree = (await (await fetch(base + `/api/library/${freeBk.book.id}`, { headers: normH })).json()).book;
const premCo = await (await fetch(base + `/api/library/${tierBk.book.id}/checkout`, { method: "POST", headers: normH, body: "{}" })).json();
const premDlLink = await (await fetch(base + `/api/library/${tierBk.book.id}/download-link`, { method: "POST", headers: normH })).json();
const premDlRes = await fetch(base + premDlLink.url);
const premDlBytes = Buffer.from(await premDlRes.arrayBuffer());
ok("Premium user gets priced book FREE (100% off, alreadyOwned checkout, 200 multi-chunk PDF)", premDetTier.hasAccess === true && premDetTier.subIncluded === true && premDetTier.effectivePriceCents === 0 && premDetTier.discountPct === 100 && premDetTier.accessLabel === "Free with Premium" && premCo.ok === true && premCo.alreadyOwned === true && premDlRes.status === 200 && premDlBytes.equals(pdfRaw) && premDetFree.hasAccess === true, JSON.stringify({ premDetTier, premCo, dlStatus: premDlRes.status }));

// Reset user back to Free for subsequent checks
await fetch(base + "/api/admin/tier", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", tier: "free" }) });

// Honest unconfigured checkout
const coRes = await (await fetch(base + `/api/library/${paidBk.book.id}/checkout`, { method: "POST", headers: normH, body: "{}" })).json();
ok("Unconfigured book checkout returns honest configured=false (no fake purchase)", coRes.ok === false && coRes.configured === false && /no charge/i.test(coRes.message || ""), JSON.stringify(coRes));

// Unauthorized user cannot create download link for paid book
const badDlLink = await fetch(base + `/api/library/${paidBk.book.id}/download-link`, { method: "POST", headers: normH });
ok("Unpaid user denied short-lived download link (403)", badDlLink.status === 403, String(badDlLink.status));

// Admin grants entitlement -> user downloads exact PDF via short-lived token
await fetch(base + "/api/admin/users/update", { method: "POST", headers: adminH, body: JSON.stringify({ owner: "u_norm", grantBookId: paidBk.book.id }) });
const dlLink = await (await fetch(base + `/api/library/${paidBk.book.id}/download-link`, { method: "POST", headers: normH })).json();
const dlRes = await fetch(base + dlLink.url);
const dlBytes = Buffer.from(await dlRes.arrayBuffer());
ok("Short-lived token delivers exact multi-chunk PDF with nosniff", dlRes.status === 200 && dlBytes.equals(pdfRaw) && dlRes.headers.get("x-content-type-options") === "nosniff");

// Reading progress persisted
const prRes = await (await fetch(base + `/api/library/${paidBk.book.id}/progress`, { method: "POST", headers: normH, body: JSON.stringify({ added: true, progressPct: 45, currentPage: 54 }) })).json();
ok("Reading progress saved (45%, page 54)", prRes.ok && prRes.reading.progressPct === 45 && prRes.reading.currentPage === 54);

// Reviews: 1 per user, editable, verifiedPurchase false on admin_grant
await fetch(base + `/api/library/${paidBk.book.id}/review`, { method: "POST", headers: normH, body: JSON.stringify({ rating: 4, body: "Solid start." }) });
const revUp = await (await fetch(base + `/api/library/${paidBk.book.id}/review`, { method: "POST", headers: normH, body: JSON.stringify({ rating: 5, body: "Really helped me stay steady." }) })).json();
const det = await (await fetch(base + `/api/library/${paidBk.book.id}`, { headers: normH })).json();
ok("Review upserts cleanly (1 review, updated to 5★, honest verifiedPurchase=false)", revUp.ok && det.reviews.length === 1 && det.reviews[0].rating === 5 && det.reviews[0].verifiedPurchase === false);

// Overview & Audit Log return real counts
const ov = await (await fetch(base + "/api/admin/overview", { headers: adminH })).json();
const sys = await (await fetch(base + "/api/admin/system", { headers: adminH })).json();
ok("Admin overview & audit log record real D1 metrics", ov.ok && ov.library.published >= 2 && ov.library.draft >= 1 && ov.library.reviews >= 1 && sys.audit.length >= 4);

// Cron check
ok("/api/cron rejects bad secret (403) & runs with valid key (200)", (await fetch(base + "/api/cron", { method: "POST", headers: { "x-cron-key": "bad" } })).status === 403 && (await fetch(base + "/api/cron", { method: "POST", headers: { "x-cron-key": "ck" } })).status === 200);

console.log("\n=== 5. Paddle Website Verification Pages (Pricing, Terms, Privacy, Refund) ===");
for (const u of ["/pricing.html", "/pricing", "/refund.html", "/refund", "/terms.html", "/terms", "/privacy.html", "/privacy"]) {
  const res = await fetch(base + u);
  const body = await res.text();
  ok(`${u} returns 200 with Paddle & support email`, res.status === 200 && /paddle/i.test(body) && body.includes("niyonsabakevin15@gmail.com"), `${res.status}`);
  ok(`${u} has zero placeholder text`, !/fictional business name|\[Insert actual/i.test(body));
}

console.log(`\nALL ${pass} V1.001 CHECKS PASSED!`);
