// Studio-quality V2.12 icon, favicon.ico, badge, splash, and OG image generator
// Electric Acid Lime (#D6FF00) + Pitch Obsidian (#0A0B0A) Liquid Glass identity.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.join(here, "../boringo-upload");
const iconsDir = path.join(up, "icons");
const splashDir = path.join(iconsDir, "splash");
fs.mkdirSync(splashDir, { recursive: true });

const chromeExe = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => fs.existsSync(p));
if (!chromeExe) throw new Error("No Chromium browser found for vector rasterization");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (url) =>
  new Promise((res, rej) =>
    http.get(url, (r) => { let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => res(JSON.parse(b))); }).on("error", rej)
  );

const iconSvg = fs.readFileSync(path.join(iconsDir, "boringo.svg"), "utf8");
const frauncesB64 = fs.readFileSync(path.join(up, "fonts/fraunces.woff2")).toString("base64");
const manropeB64 = fs.readFileSync(path.join(up, "fonts/manrope.woff2")).toString("base64");

const BLOB = "M60 18 C74 18, 84 26.5, 86.5 38 C97 40.5, 103.5 50, 102.5 60.5 C103.5 72, 96 82, 84.5 84.5 C80.5 94.5, 71.5 100.5, 60 100.5 C48.5 100.5, 39.5 94.5, 35.5 84.5 C24 82, 16.5 72, 17.5 60.5 C16.5 50, 23 40.5, 33.5 38 C36 26.5, 46 18, 60 18 Z";

// Full-bleed maskable & Apple Touch Icon (Obsidian background, glowing Acid Lime cloud-blob in safe zone)
const fullBleedSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#191D16"/>
      <stop offset="100%" stop-color="#0A0B0A"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.55">
      <stop offset="0%" stop-color="#D6FF00" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#D6FF00" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b" cx="0.34" cy="0.22" r="0.88">
      <stop offset="0%" stop-color="#EEFF7A"/>
      <stop offset="48%" stop-color="#D6FF00"/>
      <stop offset="100%" stop-color="#A6CF00"/>
    </radialGradient>
    <radialGradient id="h" cx="0.36" cy="0.18" r="0.46">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.50"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#bg)"/>
  <rect width="120" height="120" fill="url(#halo)"/>
  <g transform="translate(60,60) scale(0.76) translate(-60,-60)">
    <path d="${BLOB}" fill="url(#b)"/>
    <path d="${BLOB}" fill="url(#h)"/>
    <path d="M43 57 A7.5 7.5 0 0 1 58 57 L58 68.5 Q50.5 61.5 43 68.5 Z" fill="#0A0B0A"/>
    <path d="M64 57 A7.5 7.5 0 0 1 79 57 L79 68.5 Q71.5 61.5 64 68.5 Z" fill="#0A0B0A"/>
  </g>
</svg>`;

// Monochrome white notification badge with arched eye cutouts
const badgeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%">
  <defs>
    <mask id="eyes">
      <rect width="120" height="120" fill="#FFFFFF"/>
      <path d="M43 57 A7.5 7.5 0 0 1 58 57 L58 68.5 Q50.5 61.5 43 68.5 Z" fill="#000000"/>
      <path d="M64 57 A7.5 7.5 0 0 1 79 57 L79 68.5 Q71.5 61.5 64 68.5 Z" fill="#000000"/>
    </mask>
  </defs>
  <path mask="url(#eyes)" d="${BLOB}" fill="#FFFFFF"/>
</svg>`;

const htmlWrap = (body, bg = "transparent") =>
  `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Fraunces;font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${frauncesB64}) format("woff2")}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:100vw;height:100vh;overflow:hidden;background:${bg};display:grid;place-items:center}
  svg{width:100vw;height:100vh;display:block}
  </style></head><body>${body}</body></html>`;

const splashHtml = (w, h) => {
  const tile = Math.round(Math.min(w, h) * 0.22);
  const fsPx = Math.round(tile * 0.28);
  const rad = Math.round(tile * 0.25);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Fraunces;font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${frauncesB64}) format("woff2")}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:${w}px;height:${h}px;overflow:hidden;background:radial-gradient(65% 44% at 50% 42%,rgba(214,255,0,0.20),transparent 72%),#0A0B0A;display:grid;place-items:center;font-family:Fraunces,Georgia,serif}
  .wrap{display:flex;flex-direction:column;align-items:center;gap:${Math.round(tile * 0.16)}px;transform:translateY(-${Math.round(h * 0.03)}px)}
  .tile{width:${tile}px;height:${tile}px;border-radius:${rad}px;overflow:hidden;box-shadow:0 ${Math.round(tile * 0.14)}px ${Math.round(tile * 0.34)}px -${Math.round(tile * 0.06)}px rgba(214,255,0,0.28),0 4px 16px rgba(0,0,0,0.55)}
  .tile svg{width:100%;height:100%;display:block}
  .name{font-size:${fsPx}px;font-weight:600;letter-spacing:-0.03em;color:#F4F6F0;line-height:1}
  </style></head><body><div class="wrap"><div class="tile">${iconSvg}</div><div class="name">Boringo</div></div></body></html>`;
};

function makeIco(pngBuffers) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  let offset = 6 + count * 16;
  const entries = [];
  for (const { size, buf } of pngBuffers) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += buf.length;
  }
  return Buffer.concat([header, ...entries, ...pngBuffers.map((x) => x.buf)]);
}

const profDir = path.join(here, "../../cprof_icons_210");
fs.mkdirSync(profDir, { recursive: true });
const port = 9236;
const ch = spawn(chromeExe, ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`, `--user-data-dir=${profDir}`, "about:blank"], { stdio: "ignore" });

try {
  let targets;
  for (let i = 0; i < 40; i++) {
    try { targets = await getJson(`http://127.0.0.1:${port}/json`); break; } catch { await sleep(120); }
  }
  if (!targets) throw new Error("Chrome DevTools did not respond on port " + port);
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 1;
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const mid = id++;
      const onMsg = (ev) => {
        const d = JSON.parse(ev.data);
        if (d.id === mid) { ws.removeEventListener("message", onMsg); d.error ? rej(new Error(d.error.message)) : res(d.result); }
      };
      ws.addEventListener("message", onMsg);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });

  await send("Page.enable");
  const render = async (html, w, h, transparent = false) => {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send("Emulation.setDefaultBackgroundColorOverride", { color: transparent ? { r: 0, g: 0, b: 0, a: 0 } : { r: 10, g: 11, b: 10, a: 1 } });
    const { frameTree } = await send("Page.getFrameTree");
    await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html });
    await sleep(60);
    const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    return Buffer.from(data, "base64");
  };

  const fav16 = await render(htmlWrap(iconSvg), 16, 16, true);
  const fav32 = await render(htmlWrap(iconSvg), 32, 32, true);
  fs.writeFileSync(path.join(up, "favicon.ico"), makeIco([{ size: 16, buf: fav16 }, { size: 32, buf: fav32 }]));
  fs.writeFileSync(path.join(iconsDir, "favicon-32.png"), fav32);
  for (const s of [192, 512]) {
    fs.writeFileSync(path.join(iconsDir, `icon-${s}.png`), await render(htmlWrap(iconSvg), s, s, true));
  }
  fs.writeFileSync(path.join(iconsDir, "apple-180.png"), await render(htmlWrap(fullBleedSvg, "#0A0B0A"), 180, 180, false));
  for (const s of [192, 512]) {
    fs.writeFileSync(path.join(iconsDir, `maskable-${s}.png`), await render(htmlWrap(fullBleedSvg, "#0A0B0A"), s, s, false));
  }
  fs.writeFileSync(path.join(iconsDir, "badge-96.png"), await render(htmlWrap(badgeSvg), 96, 96, true));

  const splashes = [
    [750, 1334], [828, 1792], [1125, 2436], [1170, 2532], [1179, 2556], [1206, 2622],
    [1242, 2688], [1290, 2796], [1320, 2868], [1640, 2360], [1668, 2388], [2048, 2732],
  ];
  for (const [w, h] of splashes) {
    fs.writeFileSync(path.join(splashDir, `${w}x${h}.png`), await render(splashHtml(w, h), w, h, false));
  }

  const ns = (svg, p) => svg.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`);
  const stageCalm = ns(fs.readFileSync(path.join(iconsDir, "stage/calm.svg"), "utf8"), "sc_");
  const stageHappy = ns(fs.readFileSync(path.join(iconsDir, "stage/happy.svg"), "utf8"), "sh_");
  const stageFire = ns(fs.readFileSync(path.join(iconsDir, "stage/fire.svg"), "utf8"), "sf_");
  const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:Fraunces;font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${frauncesB64}) format("woff2")}
  @font-face{font-family:Manrope;font-style:normal;font-weight:200 800;src:url(data:font/woff2;base64,${manropeB64}) format("woff2")}
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1200px;height:630px;overflow:hidden;font-family:Manrope,sans-serif;color:#F4F6F0;
    background:
      radial-gradient(640px 460px at 78% 42%,rgba(214,255,0,.22),transparent 72%),
      radial-gradient(480px 360px at 14% 88%,rgba(76,224,98,.14),transparent 72%),
      #0A0B0A;
    display:flex;align-items:center;justify-content:space-between;padding:64px 78px}
  .left{max-width:670px;display:flex;flex-direction:column;gap:22px}
  .brand{display:flex;align-items:center;gap:14px}
  .brand .ico{width:56px;height:56px;border-radius:16px;overflow:hidden}
  .brand .ico svg{width:100%;height:100%;display:block}
  .brand span{font:700 32px/1 Fraunces,Georgia,serif;letter-spacing:-.03em}
  h1{font:700 66px/1.03 Fraunces,Georgia,serif;letter-spacing:-.035em;color:#F4F6F0}
  h1 em{color:#D6FF00;font-style:normal}
  p{font:500 24px/1.44 Manrope,sans-serif;color:#C2C9BD;max-width:540px}
  .url{font:700 20px/1 Manrope,sans-serif;color:#D6FF00;margin-top:4px}
  .right{width:340px;height:420px;border-radius:36px;padding:34px;
    background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14);
    box-shadow:0 32px 64px -20px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.18);
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}
  .hero-ico{width:186px;height:186px}
  .hero-ico svg{width:100%;height:100%;display:block}
  .stages{display:flex;gap:14px}
  .stages div{width:58px;height:58px;border-radius:16px;overflow:hidden}
  .stages svg{width:100%;height:100%;display:block}
  .pill{padding:12px 26px;border-radius:999px;background:#D6FF00;color:#0A0B0A;font:800 19px/1 Manrope,sans-serif}
  </style></head><body>
    <div class="left">
      <div class="brand"><div class="ico">${iconSvg}</div><span>Boringo</span></div>
      <h1>Choose what matters.<br><em>Show up daily.</em></h1>
      <p>Calm accountability, Atomic Habits, workouts, and BOBO AI — synced cleanly with Google or optional Telegram.</p>
      <div class="url">boringo.pages.dev</div>
    </div>
    <div class="right">
      <div class="hero-ico">${iconSvg}</div>
      <div class="stages"><div>${stageCalm}</div><div>${stageHappy}</div><div>${stageFire}</div></div>
      <span class="pill">Open free PWA</span>
    </div>
  </body></html>`;
  fs.writeFileSync(path.join(iconsDir, "og-image.png"), await render(ogHtml, 1200, 630, false));

  ws.close();
  console.log("GENERATED V2.12 FULL ICON SUITE: favicon.ico, favicon-32, icon-{192,512}, maskable-{192,512}, apple-180, badge-96, 12 splashes, og-image.png");
} finally {
  try { ch.kill(); } catch {}
  try { fs.rmSync(profDir, { recursive: true, force: true }); } catch {}
}
