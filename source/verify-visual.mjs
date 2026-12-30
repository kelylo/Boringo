// Headless Chrome visual verification + layout assertion + manifest screenshot capture for Boringo V2.01.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.join(here, "../boringo-upload");
const outDir = path.join(here, "../../visual-v201");
fs.mkdirSync(outDir, { recursive: true });

const srvScript = path.join(here, "tests/local-d1.mjs");
const chromeExe = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].find((p) => fs.existsSync(p));
if (!chromeExe) throw new Error("No Chromium browser found");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (url) =>
  new Promise((res, rej) =>
    http.get(url, (r) => { let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => res(JSON.parse(b))); }).on("error", rej)
  );

const profDir = path.join(here, "../../cprof_vis");
fs.mkdirSync(profDir, { recursive: true });

const srv = spawn(process.execPath, [srvScript, up, "8797", "8799"], {
  env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", BIND: JSON.stringify({ APP_URL: "http://127.0.0.1:8797", GEMINI_API_KEY: "mk" }) },
  stdio: "ignore",
});
const ch = spawn(chromeExe, ["--headless=new", "--no-sandbox", "--disable-gpu", "--remote-debugging-port=9233", `--user-data-dir=${profDir}`, "about:blank"], { stdio: "ignore" });

try {
  await sleep(1200);
  let targets;
  for (let i = 0; i < 30; i++) {
    try { targets = await getJson("http://127.0.0.1:9233/json"); break; } catch { await sleep(150); }
  }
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

  const evalJs = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    return r.result?.value;
  };
  const snap = async (file, w, h, format = "png", quality = 90) => {
    const { data } = await send("Page.captureScreenshot", { format, ...(format === "jpeg" ? { quality } : {}) });
    fs.writeFileSync(path.join(outDir, file), Buffer.from(data, "base64"));
    return Buffer.from(data, "base64");
  };
  const goto = async (url, w, h, mobile) => {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
    await send("Page.navigate", { url });
    await sleep(950);
  };
  const check = async (label) => {
    const res = await evalJs(`(() => {
      const tb = document.querySelector(".tab");
      const tabDisplay = tb ? getComputedStyle(tb).display : "missing";
      const ov = document.documentElement.scrollWidth - window.innerWidth;
      const bodyTxt = document.body.innerText.slice(0, 600);
      return { w: window.innerWidth, tabDisplay, overflow: ov, bobob: !!document.querySelector("#bobob"), onb: !!document.querySelector("dialog.onb[open]") };
    })()`);
    console.log("CHECK", label, JSON.stringify(res));
    return res;
  };

  // Seed fresh session for non-onboarding screens via helper
  const seed = async (theme, consent = false) => {
    const bc2 = consent ? JSON.stringify({ items: { "prefs|bobo": { id: "bobo", kind: "prefs", data: { id: "bobo", ok: 1, at: Date.now() }, u: Date.now() } }, outbox: [] }) : null;
    await evalJs(`localStorage.setItem("bc_onb","1");localStorage.setItem("bc1",JSON.stringify({theme:${JSON.stringify(theme)},name:"Kevin",goal:"Ship Boringo V2.01",date:"2027-06-28",dlabel:"Launch"}));${bc2 ? `localStorage.setItem("bc2",${JSON.stringify(bc2)});` : ""}sessionStorage.setItem("bcs","1");location.reload();`);
    await sleep(1050);
  };

  // 1. Onboarding — mobile light
  await goto("http://127.0.0.1:8797/", 390, 844, true);
  await evalJs(`localStorage.clear();sessionStorage.setItem("bcs","1");localStorage.setItem("bc1",JSON.stringify({theme:"light"}));location.reload();`);
  await sleep(950);
  await check("onb-mobile-light");
  await snap("onb-mobile-light.png", 390, 844);

  // 2. Onboarding — desktop light
  await goto("http://127.0.0.1:8797/", 1280, 800, false);
  await evalJs(`localStorage.clear();sessionStorage.setItem("bcs","1");localStorage.setItem("bc1",JSON.stringify({theme:"light"}));location.reload();`);
  await sleep(950);
  await check("onb-desktop-light");
  await snap("onb-desktop-light.png", 1280, 800);

  // 3. Today — mobile light (also capture manifest screenshot)
  await goto("http://127.0.0.1:8797/", 390, 844, true);
  await seed("light");
  const cMobLight = await check("today-mobile-light");
  const todayJpg = await snap("today-mobile-light.jpg", 390, 844, "jpeg", 88);
  await snap("today-mobile-light.png", 390, 844);
  fs.writeFileSync(path.join(up, "screenshots/today.jpg"), todayJpg);

  // 4. Today — mobile dark
  await evalJs(`localStorage.setItem("bc1",JSON.stringify({theme:"dark",name:"Kevin",goal:"Ship Boringo V2.01",date:"2027-06-28",dlabel:"Launch"}));document.documentElement.dataset.t="dark";`);
  await sleep(300);
  await check("today-mobile-dark");
  await snap("today-mobile-dark.png", 390, 844);

  // 5. BOBO open — mobile dark (full Dola-style welcome UI with consent)
  await seed("dark", true);
  await evalJs(`document.querySelector("#bobob")?.click()`);
  await sleep(650);
  await check("bobo-mobile-dark");
  await snap("bobo-mobile-dark.png", 390, 844);

  // 6. Tasks — mobile light (manifest screenshot)
  await goto("http://127.0.0.1:8797/tasks", 390, 844, true);
  await seed("light");
  await check("tasks-mobile-light");
  fs.writeFileSync(path.join(up, "screenshots/tasks.jpg"), await snap("tasks-mobile-light.jpg", 390, 844, "jpeg", 88));

  // 7. Gym — mobile light (manifest screenshot)
  await goto("http://127.0.0.1:8797/gym", 390, 844, true);
  await seed("light");
  await check("gym-mobile-light");
  fs.writeFileSync(path.join(up, "screenshots/gym.jpg"), await snap("gym-mobile-light.jpg", 390, 844, "jpeg", 88));

  // 8. Settings -> Reminders — mobile dark (verify ZERO jargon & ZERO overflow)
  await goto("http://127.0.0.1:8797/settings#reminders", 390, 844, true);
  await seed("dark");
  await sleep(400);
  const shCheck = await evalJs(`(() => { const sh = document.querySelector("#sheet"); const txt = sh ? sh.innerText : ""; return { open: !!sh?.open, ov: sh ? sh.scrollWidth - sh.clientWidth : 0, hasCron: /cron|timer-worker|cloudflare|vapid|d1/i.test(txt) }; })()`);
  console.log("CHECK settings-reminders-sheet", JSON.stringify(shCheck));
  await snap("settings-reminders-dark.png", 390, 844);

  // 9. Laptop 900x768 — MUST HAVE NO BOTTOM NAVBAR
  await goto("http://127.0.0.1:8797/", 900, 768, false);
  await seed("light");
  const c900 = await check("today-laptop-900");
  if (c900.tabDisplay !== "none") throw new Error("FAIL: bottom navbar visible at 900px!");

  // 10. Desktop 1280x800 light — MUST HAVE NO BOTTOM NAVBAR (also capture manifest desktop.jpg)
  await goto("http://127.0.0.1:8797/", 1280, 800, false);
  await seed("light");
  const c1280 = await check("today-desktop-1280-light");
  if (c1280.tabDisplay !== "none") throw new Error("FAIL: bottom navbar visible at 1280px!");
  fs.writeFileSync(path.join(up, "screenshots/desktop.jpg"), await snap("today-desktop-1280-light.jpg", 1280, 800, "jpeg", 88));
  await snap("today-desktop-1280-light.png", 1280, 800);

  // 11. Desktop 1280x800 dark + BOBO open drawer (full Dola-style welcome UI)
  await seed("dark", true);
  await evalJs(`document.querySelector("#bobob")?.click();`);
  await sleep(650);
  await check("bobo-desktop-dark");
  await snap("bobo-desktop-dark.png", 1280, 800);

  ws.close();
  console.log("VISUAL_VERIFY: ALL CAPTURES COMPLETE");
} finally {
  try { ch.kill(); } catch {}
  try { srv.kill(); } catch {}
  try { fs.rmSync(profDir, { recursive: true, force: true }); } catch {}
}
