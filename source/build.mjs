// Puts source/bobo.* into the repository root (Cloudflare Pages deploy layout)
// using clean, human-readable asset filenames, refreshes the stylesheet cache-buster (?v=<HASH>),
// and updates the service worker offline shell.
// Run after editing anything in source/ or assets/:   node source/build.mjs
import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.resolve(here, "..");
const as = path.join(up, "assets");
const VERSION = "1.001";

const rd = (f) => fs.readFileSync(f, "utf8");
const wr = (f, s) => fs.writeFileSync(f, s);
const src = (f) => rd(path.join(here, f));
const between = (t, s) => {
  const a = t.indexOf("/*BOBO:START*/");
  const b = t.indexOf("/*BOBO:END*/");
  if (a < 0) return t + "\n" + s;
  return t.slice(0, a) + s.trim() + t.slice(b + 12);
};

// 1. Inject BOBO server code into _worker.js
const server = src("bobo.server.js");
wr(path.join(up, "_worker.js"), between(rd(path.join(up, "_worker.js")), `/*BOBO:START*/\n${server}\n/*BOBO:END*/`));

// 2. Write readable BOBO client files (no random hashes in filenames)
wr(path.join(as, "bobo.js"), src("bobo.entry.js"));
wr(path.join(as, "bobo-panel.js"), src("bobo.panel.js"));

// 3. Inject BOBO CSS into assets/styles.css
const css = path.join(as, "styles.css");
wr(css, between(rd(css), src("bobo.css")));

// 4. Compute a single version hash across all assets for CSS cache-busting & live build ID
const h = createHash("sha256");
for (const f of fs.readdirSync(as).sort()) {
  if (fs.statSync(path.join(as, f)).isFile()) h.update(f + rd(path.join(as, f)));
}
const now = h.digest("hex").slice(0, 6).toUpperCase();
const BUILD_ID = `${VERSION}-${now}`;

for (const f of ["index.html", "about.html", "pricing.html", "privacy.html", "terms.html", "refund.html", "offline.html"]) {
  const p = path.join(up, f);
  if (!fs.existsSync(p)) continue;
  let txt = rd(p).replace(/\/assets\/styles\.css(\?v=[0-9A-F]+)?/g, `/assets/styles.css?v=${now}`);
  if (f === "index.html") {
    if (/<meta name="boringo-build" content="[^"]*">/.test(txt)) {
      txt = txt.replace(/<meta name="boringo-build" content="[^"]*">/, `<meta name="boringo-build" content="${BUILD_ID}">`);
    } else {
      txt = txt.replace("</head>", `<meta name="boringo-build" content="${BUILD_ID}"></head>`);
    }
  }
  wr(p, txt);
}

// Stamp APP_BUILD in _worker.js so /api/health always advertises the exact deployed build
const wkPath = path.join(up, "_worker.js");
const wkTxt = rd(wkPath);
if (/const APP_BUILD = "[^"]*";/.test(wkTxt)) {
  wr(wkPath, wkTxt.replace(/const APP_BUILD = "[^"]*";/, `const APP_BUILD = "${BUILD_ID}";`));
}

// 5. Refresh sw.js offline shell manifest and version
const SKIP = /^(_|\.well-known|\.git|\.gitignore|\.assetsignore|wrangler\.jsonc|wrangler\.toml|wrangler\.json|README\.md|CHANGELOG\.md|admin\.html|assets\/admin\.|source\/|docs\/|timer-worker\/|screenshots\/|icons\/(splash|maskable|apple|icon-512|og-image|body-)|ads\.txt|robots\.txt|sitemap\.xml|llms\.txt|llms-full\.txt|sw\.js|assets\/gym\.js)/;
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => {
    if (x.name === ".git" || x.name === "node_modules" || x.name === "source" || x.name === "docs" || x.name === "timer-worker") return [];
    const full = path.join(d, x.name);
    return x.isDirectory() ? walk(full) : [path.relative(up, full).replaceAll("\\", "/")];
  });
const files = [
  "./",
  ...walk(up)
    .filter((f) => !SKIP.test(f) && !/LICENSE/.test(f))
    .sort(),
];
const v = createHash("sha256");
for (const f of files.slice(1)) v.update(f + rd(path.join(up, f)));
const sw = path.join(up, "sw.js");
wr(
  sw,
  rd(sw)
    .replace(/const V = "[^"]*"/, `const V = "boringo-${BUILD_ID}-${v.digest("hex").slice(0, 6)}"`)
    .replace(/const FILES = \[.*?\];/, "const FILES = " + JSON.stringify(files) + ";")
);
console.log(`Boringo ${BUILD_ID}, assets ${now}, ${files.length} files in the offline shell`);
