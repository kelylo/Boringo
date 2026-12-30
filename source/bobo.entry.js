// The independent floating BOBO character. No enclosing circle or button box.
// Smooth mouse/touch eye-following, natural blinking, occasional rolling eyes, and idle float.
// The conversation panel is downloaded only when opened.
import { da as BC, L as watch } from "./store.js";
let panel = null, btn = document.createElement("button"), glanceTimer = null, readyTimer = null;
btn.id = "bobob"; btn.type = "button"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-label", "Ask BOBO"); btn.title = "Ask BOBO (Ctrl+K)";
let mood = "";
const draw = () => { const m = BC.mood(); if (m !== mood) { mood = m; btn.innerHTML = BC.face(m); } };
const triggerGlance = () => {
  if (document.hidden || btn.getAttribute("aria-busy") || panel?.isOpen()) return;
  const pick = ["left", "right", "roll"][Math.floor(Math.random() * 3)];
  btn.dataset.glance = pick;
  setTimeout(() => { delete btn.dataset.glance; }, 1650);
};

// Smooth pointer-tracking eyes (independent CSS translate so blink scaleY never conflicts)
const reduceMotion = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;
let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
function tickEyes() {
  cx += (tx - cx) * 0.16;
  cy += (ty - cy) * 0.16;
  btn.style.setProperty("--bx", cx.toFixed(2) + "px");
  btn.style.setProperty("--by", cy.toFixed(2) + "px");
  if (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04) raf = requestAnimationFrame(tickEyes);
  else raf = 0;
}
function setTarget(nx, ny) {
  tx = nx; ty = ny;
  if (!raf && !reduceMotion()) raf = requestAnimationFrame(tickEyes);
}
addEventListener("pointermove", (e) => {
  if (reduceMotion() || document.hidden || panel?.isOpen() || btn.getAttribute("aria-busy") || btn.dataset.glance) return;
  const r = btn.getBoundingClientRect();
  if (!r.width) return;
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  const dist = Math.hypot(dx, dy) || 1;
  const mag = Math.min(1, dist / 260);
  setTarget((dx / dist) * 4.2 * mag, (dy / dist) * 3.2 * mag);
}, { passive: true });
document.addEventListener("pointerleave", () => setTarget(0, 0), { passive: true });

async function open(o = {}) {
  btn.setAttribute("aria-busy", "true");
  try { panel ||= await import("./bobo-panel.js"); panel.open(o, btn); }
  catch (e) { console.error("bobo", e); (await import("./store.js")).va("BOBO didn\u2019t open right now. Try again."); }
  finally { btn.removeAttribute("aria-busy"); }
}
btn.onclick = () => (panel?.isOpen() ? panel.close() : open());
document.body.appendChild(btn); draw(); watch(() => queueMicrotask(draw)); setTimeout(draw, 1500);
glanceTimer = setInterval(triggerGlance, 9800);
addEventListener("bobo:ready", () => {
  btn.dataset.ready = "1";
  clearTimeout(readyTimer);
  readyTimer = setTimeout(() => { delete btn.dataset.ready; }, 900);
});
addEventListener("bobo:busy", (e) => {
  if (e.detail) btn.setAttribute("aria-busy", "true");
  else btn.removeAttribute("aria-busy");
});
// Declarative triggers: [data-bobo] sends text; [data-bobo-snap] opens the Snap & Plan camera/image picker.
document.addEventListener("click", (e) => {
  const s = e.target.closest("[data-bobo-snap]");
  if (s) { e.preventDefault(); open({ snap: true, say: s.dataset.boboSnap || "" }); return; }
  const t = e.target.closest("[data-bobo]");
  if (t) { e.preventDefault(); open({ say: t.dataset.bobo }); }
});
document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); panel?.isOpen() ? panel.close() : open(); } });
addEventListener("bobo", (e) => open(e.detail || {}));
// Notification deep-links. Fixed allow-listed requests only.
const ASK = { replan: "Look at what is still unfinished today. Suggest what to finish tonight and what to move, then ask me before moving anything.", day: "What should I focus on today?", week: "How did I do this week?" };
const q = new URLSearchParams(location.search).get("bobo");
if (q !== null) { history.replaceState(null, "", location.pathname + location.hash); setTimeout(() => open(ASK[q] ? { say: ASK[q] } : {}), 500); }
