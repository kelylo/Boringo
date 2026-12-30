import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.resolve(here, "../../.");
const asDir = path.join(up, "assets");

const jsFiles = [
  path.join(up, "_worker.js"),
  path.join(up, "sw.js"),
  ...fs.readdirSync(asDir).filter((f) => f.endsWith(".js")).map((f) => path.join(asDir, f)),
];
for (const f of jsFiles) {
  execFileSync(process.execPath, ["--check", f], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "inherit" });
}
console.log("Syntax OK on", jsFiles.length, "JS files");

let bad = 0;
for (const f of fs.readdirSync(asDir)) {
  if (/^chunk-/.test(f) || /-[0-9A-F]{6}\.(js|css)$/.test(f)) {
    console.error("LEGACY HASHED FILENAME REMAINING:", f);
    bad++;
  }
}

const exportsMap = new Map();
for (const f of fs.readdirSync(asDir).filter((f) => f.endsWith(".js"))) {
  const src = fs.readFileSync(path.join(asDir, f), "utf8");
  const set = new Set();
  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(",")) {
      const p = part.trim();
      if (!p) continue;
      const asMatch = /\bas\s+([\w$]+)$/.exec(p);
      set.add(asMatch ? asMatch[1] : p);
    }
  }
  for (const m of src.matchAll(/export\s+(?:const|let|var|function|async function)\s+([\w$]+)/g)) {
    set.add(m[1]);
  }
  exportsMap.set(f, set);
}

const impRe = /import\s*\{([^}]+)\}\s*from\s*["']\.\/([^"']+)["']/g;
for (const f of fs.readdirSync(asDir).filter((f) => f.endsWith(".js"))) {
  const src = fs.readFileSync(path.join(asDir, f), "utf8");
  for (const m of src.matchAll(impRe)) {
    const target = m[2].split("?")[0];
    if (!exportsMap.has(target)) {
      console.error("MISSING FILE:", f, "->", target);
      bad++;
      continue;
    }
    const exp = exportsMap.get(target);
    for (const part of m[1].split(",")) {
      const p = part.trim();
      if (!p) continue;
      const orig = p.split(/\s+as\s+/)[0].trim();
      if (!exp.has(orig)) {
        console.error("MISSING EXPORT:", f, "imports", orig, "from", target);
        bad++;
      }
    }
  }
  // Also check dynamic import("./...") references
  for (const m of src.matchAll(/import\(\s*["']\.\/([^"']+)["']\s*\)/g)) {
    const target = m[1].split("?")[0];
    if (!fs.existsSync(path.join(asDir, target))) {
      console.error("MISSING DYNAMIC IMPORT:", f, "->", target);
      bad++;
    }
  }
}

const sw = fs.readFileSync(path.join(up, "sw.js"), "utf8");
const filesMatch = /const FILES = (\[.*?\]);/.exec(sw);
const swFiles = JSON.parse(filesMatch[1]);
for (const rel of swFiles) {
  if (rel === "./") continue;
  if (!fs.existsSync(path.join(up, rel))) {
    console.error("MISSING SW FILE:", rel);
    bad++;
  }
}

for (const html of ["index.html", "about.html", "privacy.html", "terms.html", "brand.html", "offline.html"]) {
  const txt = fs.readFileSync(path.join(up, html), "utf8");
  for (const m of txt.matchAll(/\/assets\/([A-Za-z0-9._-]+)(?:\?v=[A-Za-z0-9]+)?/g)) {
    if (!fs.existsSync(path.join(asDir, m[1]))) {
      console.error("MISSING HTML ASSET:", html, "->", m[1]);
      bad++;
    }
  }
}

for (const seoFile of ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt", "about.html", "icons/og-image.png"]) {
  if (!fs.existsSync(path.join(up, seoFile))) {
    console.error("MISSING SEO FILE:", seoFile);
    bad++;
  }
}

for (const html of ["index.html", "about.html"]) {
  const txt = fs.readFileSync(path.join(up, html), "utf8");
  const ld = [...txt.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (!ld.length) {
    console.error("MISSING JSON-LD:", html);
    bad++;
  }
  for (const block of ld) {
    try { JSON.parse(block[1]); }
    catch (err) { console.error("INVALID JSON-LD:", html, err.message); bad++; }
  }
}

console.log("ES exports, HTML assets, SEO/JSON-LD & SW check:", bad === 0 ? "ALL OK" : bad + " ERRORS", "swFiles=", swFiles.length);
if (bad) process.exit(1);
