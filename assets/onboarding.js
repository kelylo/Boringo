// Boringo v1.002 — Meaningful Commitment Onboarding
// Users can freely type or skip optional steps (Target, Reason, First Step),
// BUT skipping NEVER bypasses Step 5: explicit commitment confirmation is mandatory!
import {
  oa as seedMark,
  M as put,
  O as getPrefs,
  P as getCircle,
  Q as getState,
  b as xId,
  a as addDays,
  ja as today,
  ga as esc,
  lc as xActiveTarget,
  mc as xSaveTargets,
  qc as xTickSound,
  Xb as openAuthSheet,
  I as isSignedIn,
} from "./store.js";

const IC = {
  back: '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  check: '<svg class="ob-chk-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>',
  gLogo: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.5v2.9h3.9c2.3-2.1 3.5-5.1 3.5-8.6z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-2.9c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.4 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4V6.5H1.3C.5 8.1 0 10 0 12s.5 3.9 1.3 5.5l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.3 2.6 1.3 6.5l4 3.1c.9-2.9 3.6-4.8 6.7-4.8z"/></svg>',
};

const DATE_PRESETS = [
  { days: 30, label: "30 days" },
  { days: 60, label: "60 days" },
  { days: 90, label: "90 days" },
];
const MOT_CHIPS = ["My future", "Family", "A promise", "My health"];
const BLOB = "M60 18 C74 18, 84 26.5, 86.5 38 C97 40.5, 103.5 50, 102.5 60.5 C103.5 72, 96 82, 84.5 84.5 C80.5 94.5, 71.5 100.5, 60 100.5 C48.5 100.5, 39.5 94.5, 35.5 84.5 C24 82, 16.5 72, 17.5 60.5 C16.5 50, 23 40.5, 33.5 38 C36 26.5, 46 18, 60 18 Z";

function eyesMarkup(expr) {
  if (expr === "happy") return '<path d="M42.5 62 Q50.5 47 58.5 62" fill="none" stroke="#0A0B0A" stroke-width="7.2" stroke-linecap="round"/><path d="M63.5 62 Q71.5 47 79.5 62" fill="none" stroke="#0A0B0A" stroke-width="7.2" stroke-linecap="round"/>';
  return '<path d="M43.5 57 A7 7 0 0 1 57.5 57 L57.5 68 Q50.5 61.5 43.5 68 Z" fill="#0A0B0A"/><path d="M64.5 57 A7 7 0 0 1 78.5 57 L78.5 68 Q71.5 61.5 64.5 68 Z" fill="#0A0B0A"/>';
}

function mascotSvg(expr) {
  return `<svg class="ob-mascot-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="obLime" cx="0.34" cy="0.22" r="0.88"><stop offset="0%" stop-color="#EEFF7A"/><stop offset="48%" stop-color="#D6FF00"/><stop offset="100%" stop-color="#A6CF00"/></radialGradient>
      <radialGradient id="obGleam" cx="0.36" cy="0.18" r="0.46"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.54"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="ob-body"><path d="${BLOB}" fill="url(#obLime)"/><path d="${BLOB}" fill="url(#obGleam)"/><g class="ob-eyes"><g class="ob-pupils">${eyesMarkup(expr)}</g></g></g>
  </svg>`;
}

export default function openOnboarding(BC) {
  const TOTAL = 5;
  const reduce = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const defDate = addDays(today(), 60);
  const s = {
    step: 0,
    targetTitle: "",
    targetDate: defDate,
    targetDays: 60,
    motText: "",
    motWhy: "",
    taskName: "",
    taskMin: 15,
    confirmed: false,
    err: "",
    persisted: false,
    exiting: false,
  };

  const o = document.createElement("dialog");
  o.className = "onb ob2 ob4 ob5";
  o.setAttribute("aria-label", "Welcome to Boringo");
  // Prevent Escape key from bypassing mandatory commitment confirmation
  o.addEventListener("cancel", (ev) => ev.preventDefault());
  document.body.appendChild(o);

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, blinkTimer = 0, alive = true;
  const animGaze = () => {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    o.style.setProperty("--mx", cx.toFixed(2) + "px");
    o.style.setProperty("--my", cy.toFixed(2) + "px");
    if (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04) raf = requestAnimationFrame(animGaze); else raf = 0;
  };
  const lookAt = (px, py) => {
    if (reduce()) return;
    const svg = o.querySelector(".ob-mascot-svg"); if (!svg) return;
    const rc = svg.getBoundingClientRect(), dx = px - (rc.left + rc.width / 2), dy = py - (rc.top + rc.height / 2);
    const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 220);
    tx = (dx / d) * 3.8 * m; ty = (dy / d) * 2.8 * m;
    if (!raf) raf = requestAnimationFrame(animGaze);
  };
  o.addEventListener("pointermove", (ev) => lookAt(ev.clientX, ev.clientY), { passive: true });
  o.addEventListener("pointerdown", (ev) => lookAt(ev.clientX, ev.clientY), { passive: true });

  const scheduleBlink = () => {
    if (!alive || reduce()) return;
    blinkTimer = setTimeout(() => {
      if (!alive || !o.open) return;
      o.querySelector(".ob-eyes")?.animate?.([{ transform: "scaleY(1)" }, { transform: "scaleY(0.08)" }, { transform: "scaleY(1)" }], { duration: 180 });
      scheduleBlink();
    }, 3400 + Math.random() * 2600);
  };
  scheduleBlink();

  const bounce = (kind = "nod") => {
    if (reduce()) return;
    const el = o.querySelector(".ob-mascot-wrap"); if (!el?.animate) return;
    if (kind === "jump") el.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(4px) scale(1.08,0.9)", offset: 0.16 }, { transform: "translateY(-16px) scale(0.95,1.08)", offset: 0.48 }, { transform: "translateY(0) scale(1)" }], { duration: 480, easing: "cubic-bezier(0.22,1,0.36,1)" });
    else el.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(4px) scale(1.04,0.96)", offset: 0.45 }, { transform: "translateY(0) scale(1)" }], { duration: 240, easing: "cubic-bezier(0.22,1.35,0.36,1)" });
  };

  const persistSetup = () => {
    if (s.persisted) return;
    s.persisted = true;
    try {
      const fz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const pf = getPrefs() || {};
      put("prefs", { ...pf, id: "prefs", free: Number.isInteger(pf.free) ? pf.free : -1 }, { seed: true });
      if (fz) put("prefs", { id: "tz", tz: fz }, { seed: true });

      const motClean = s.motText.trim().slice(0, 40);
      let motId = "";
      if (motClean) {
        const curPeople = getCircle()?.people || [];
        const existing = curPeople.find((p) => (p.name || "").toLowerCase() === motClean.toLowerCase());
        if (existing) motId = existing.id;
        else { motId = "p" + xId(); put("circle", { id: "circle", people: [...curPeople, { id: motId, name: motClean, what: s.motWhy.trim().slice(0, 120) }] }); }
      }

      const title = s.targetTitle.trim().slice(0, 60);
      if (title) {
        const ex = xActiveTarget();
        const tid = ex?.id || "t" + xId();
        xSaveTargets([{ id: tid, title, why: s.motWhy.trim().slice(0, 160) || (motClean ? `Showing up for ${motClean}` : ""), date: s.targetDate || defDate, start: today(), motIds: motId ? [motId] : [], active: true }], tid);
      }

      const tn = s.taskName.trim().slice(0, 60);
      if (tn) {
        const curTasks = getState()?.tasks || [];
        if (!curTasks.some((t) => (t.name || "").toLowerCase() === tn.toLowerCase())) {
          put("dtask", { id: "tk" + xId(), name: tn, min: Math.max(2, Number(s.taskMin) || 15), at: "", days: [0, 1, 2, 3, 4, 5, 6], from: today(), o: curTasks.length, mots: motId ? [motId] : [] });
        }
      }

      localStorage.setItem("bc_onb", "1");
      localStorage.setItem("bc_committed_at", String(Date.now()));
      seedMark?.();
      BC.prof?.();
      BC.tick?.();
    } catch {}
  };

  const finish = () => {
    if (!s.confirmed) {
      s.step = 4;
      s.err = "Tap to confirm your commitment before entering Boringo.";
      render();
      return;
    }
    if (s.exiting) return;
    s.exiting = true; alive = false; clearTimeout(blinkTimer); if (raf) cancelAnimationFrame(raf);
    persistSetup();
    o.classList.add("ob-bye");
    setTimeout(() => {
      try { o.close(); } catch {}
      o.remove();
      dispatchEvent(new CustomEvent("bc-onb-done"));
      location.replace("/");
    }, reduce() ? 0 : 180);
  };

  const daysBetween = (ds) => {
    const d0 = new Date(today() + "T12:00:00Z"), d1 = new Date(ds + "T12:00:00Z");
    return Math.max(1, Math.round((d1 - d0) / 864e5));
  };

  const topBar = () => {
    const pct = Math.round(((s.step + 1) / TOTAL) * 100);
    // Optional steps (1..3) can skip straight to Step 5 (confirmation), NEVER bypassing confirmation!
    return `<div class="ob-top">
      ${s.step ? `<button type="button" class="ob-back" data-back aria-label="Back">${IC.back}</button>` : `<span class="ob-logo"><img src="/icons/boringo.svg?v=217" alt="Boringo"></span>`}
      <div class="ob-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${TOTAL}" aria-valuenow="${s.step + 1}"><i style="width:${pct}%"></i></div>
      ${s.step >= 1 && s.step < 4 ? `<button type="button" class="ob-topskip" data-skip>Skip to confirm</button>` : `<span class="ob-step">${s.step + 1}/${TOTAL}</span>`}
    </div>`;
  };

  const mascot = () => `<div class="ob-mascot-wrap">${mascotSvg(s.confirmed || s.step === 4 ? "happy" : "normal")}${s.motText.trim() && s.step >= 2 ? `<span class="ob-motcard" aria-hidden="true">For ${esc(s.motText.trim().slice(0, 18))}</span>` : ""}</div>`;

  const stepBody = () => {
    if (s.step === 0) {
      return `<div class="ob-screen ob-s1">
        <div class="ob-hero">
          ${mascot()}
          <small class="ob-eyebrow">MEANINGFUL COMMITMENT</small>
          <h1>Show up for what matters.</h1>
          <p class="ob-sub">Motivation fades. Structure and meaning stay. In under a minute, shape one commitment worth keeping.</p>
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Begin my commitment</button>
          <button type="button" class="lnk ob-sublink" data-auth>I already have an account</button>
        </div>
      </div>`;
    }
    if (s.step === 1) {
      return `<div class="ob-screen">
        <div class="ob-hero ob-hero-sm">
          ${mascot()}
          <h1>What are you working toward?</h1>
          <p class="ob-sub">Write it in your own words. You can refine it anytime — or skip for now.</p>
        </div>
        <div class="ob-form">
          <label class="l" for="ob-tgt">Your target (optional)</label>
          <input class="in ob-in" id="ob-tgt" maxlength="60" placeholder="Write your own goal..." value="${esc(s.targetTitle)}" autocomplete="off">
          <label class="l" for="ob-date">Target date <span class="ob-days-hint">${s.targetDate ? `(${daysBetween(s.targetDate)} days)` : ""}</span></label>
          <div class="ob-chips">${DATE_PRESETS.map((p) => `<button type="button" class="ob-chip${s.targetDays === p.days ? " on" : ""}" data-days="${p.days}">${p.label}</button>`).join("")}</div>
          <input class="in ob-in" id="ob-date" type="date" min="${today()}" value="${esc(s.targetDate)}">
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>${s.targetTitle.trim() ? "Continue" : "Continue without target"}</button>
        </div>
      </div>`;
    }
    if (s.step === 2) {
      return `<div class="ob-screen">
        <div class="ob-hero ob-hero-sm">
          ${mascot()}
          <h1>Why does this matter to you?</h1>
          <p class="ob-sub">Even five push-ups feel different when connected to a real person, promise, or reason.</p>
        </div>
        <div class="ob-form">
          <label class="l" for="ob-mot">Who or what is this for? (private)</label>
          <input class="in ob-in" id="ob-mot" maxlength="40" placeholder="Type your own reason..." value="${esc(s.motText)}" autocomplete="off">
          <div class="ob-chips">${MOT_CHIPS.map((c) => `<button type="button" class="ob-chip${s.motText === c ? " on" : ""}" data-mot="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          <label class="l" for="ob-why">In one sentence, why keep going on hard days?</label>
          <input class="in ob-in" id="ob-why" maxlength="120" placeholder="Optional personal note to yourself" value="${esc(s.motWhy)}" autocomplete="off">
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Continue</button>
        </div>
      </div>`;
    }
    if (s.step === 3) {
      return `<div class="ob-screen">
        <div class="ob-hero ob-hero-sm">
          ${mascot()}
          <h1>One small step you can keep.</h1>
          <p class="ob-sub">Pick an action small enough to finish even on your busiest day.</p>
        </div>
        <div class="ob-form">
          <label class="l" for="ob-tk">Your own first action (optional)</label>
          <input class="in ob-in" id="ob-tk" maxlength="60" placeholder="e.g. 5 push-ups, Read 2 pages, Write 1 paragraph" value="${esc(s.taskName)}" autocomplete="off">
          <label class="l" for="ob-min">About how many minutes?</label>
          <div class="ob-chips">${[2, 5, 15, 25].map((m) => `<button type="button" class="ob-chip${s.taskMin === m ? " on" : ""}" data-min="${m}">${m} min</button>`).join("")}</div>
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Review &amp; confirm</button>
        </div>
      </div>`;
    }
    // Step 5: MANDATORY EXPLICIT CONFIRMATION — skipping Steps 2–4 lands here!
    const tLabel = s.targetTitle.trim() || "One meaningful target (I’ll name it inside)";
    const mLabel = s.motText.trim() || "Myself & the promise I’m keeping";
    const aLabel = s.taskName.trim() || "One small daily action";
    return `<div class="ob-screen ob-s5">
      <div class="ob-hero ob-hero-sm">
        ${mascot()}
        <h1>Confirm your commitment.</h1>
        <p class="ob-sub">You can skip setup details — just confirm you&rsquo;re choosing to show up.</p>
      </div>
      <div class="ob-form">
        <div class="ob-pledge">
          <div><small>Target</small><b>${esc(tLabel)}${s.targetTitle.trim() && s.targetDate ? ` · ${daysBetween(s.targetDate)} days` : ""}</b></div>
          <div><small>For</small><b>${esc(mLabel)}</b></div>
          <div><small>First step</small><b>${esc(aLabel)}${s.taskName.trim() ? ` · ${s.taskMin} min` : ""}</b></div>
        </div>
        <button type="button" class="ob-practice${s.confirmed ? " done" : ""}" data-confirm aria-pressed="${s.confirmed}">
          <span class="ob-pchk">${IC.check}</span>
          <span class="ob-ptxt"><b>I commit to showing up</b><small>One honest action at a time — no guilt when I slip.</small></span>
        </button>
        ${s.err ? `<p class="rmsg warn" role="alert">${esc(s.err)}</p>` : ""}
      </div>
      <div class="ob-foot">
        <button type="button" class="btn wide ob-cta" data-finish${s.confirmed ? "" : " disabled"}>Confirm &amp; enter Boringo</button>
        ${isSignedIn() ? "" : `<button type="button" class="btn o wide" data-auth style="margin-top:8px">${IC.gLogo}<span>Sync with Google or Email (optional)</span></button>`}
      </div>
    </div>`;
  };

  const render = () => { o.innerHTML = `<div class="ob-shell">${topBar()}<div class="ob-body-slot">${stepBody()}</div></div>`; };

  o.addEventListener("input", (ev) => {
    const id = ev.target.id;
    if (id === "ob-tgt") s.targetTitle = ev.target.value;
    if (id === "ob-date") { s.targetDate = ev.target.value; s.targetDays = 0; const h = o.querySelector(".ob-days-hint"); if (h && ev.target.value) h.textContent = `(${daysBetween(ev.target.value)} days)`; }
    if (id === "ob-mot") s.motText = ev.target.value;
    if (id === "ob-why") s.motWhy = ev.target.value;
    if (id === "ob-tk") s.taskName = ev.target.value;
  });

  o.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-back]")) { s.err = ""; s.step = Math.max(0, s.step - 1); render(); return; }
    // Skip ALWAYS jumps to mandatory confirmation Step 5 — never skips confirmation!
    if (ev.target.closest("[data-skip]")) { s.err = ""; s.step = 4; render(); bounce("nod"); return; }
    const db = ev.target.closest("[data-days]"); if (db) { s.targetDays = Number(db.dataset.days); s.targetDate = addDays(today(), s.targetDays); bounce("nod"); render(); return; }
    const mb = ev.target.closest("[data-mot]"); if (mb) { s.motText = mb.dataset.mot; bounce("nod"); render(); return; }
    const mn = ev.target.closest("[data-min]"); if (mn) { s.taskMin = Number(mn.dataset.min); bounce("nod"); render(); return; }
    if (ev.target.closest("[data-confirm]")) {
      s.confirmed = !s.confirmed; s.err = "";
      if (s.confirmed) { xTickSound(); try { navigator.vibrate?.(18); } catch {} bounce("jump"); }
      render(); return;
    }
    if (ev.target.closest("[data-auth]")) {
      openAuthSheet({ onDone: () => { if (s.confirmed) finish(); else { s.step = 4; render(); } } });
      return;
    }
    if (ev.target.closest("[data-finish]")) { finish(); return; }
    if (ev.target.closest("[data-next]")) { s.err = ""; s.step = Math.min(TOTAL - 1, s.step + 1); render(); bounce(s.step === 4 ? "jump" : "nod"); }
  });

  render();
  o.showModal();
}
