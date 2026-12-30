// Boringo v3.0 — 5-Step Commitment Onboarding
// Show up for what matters -> Target + Date -> Why/Motivator -> First Small Step -> Practice Tick + Guest/Sync.
// Zero Telegram, zero Gym clutter, zero fake completions, 100% offline-safe.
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
  ic as xGetTier,
  lc as xActiveTarget,
  mc as xSaveTargets,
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

const ACTION_SUGGESTIONS = [
  { name: "20-min focused session", min: 20 },
  { name: "Read 10 pages", min: 15 },
  { name: "5 push-ups", min: 5 },
  { name: "Write 200 words", min: 15 },
];

const BLOB = "M60 18 C74 18, 84 26.5, 86.5 38 C97 40.5, 103.5 50, 102.5 60.5 C103.5 72, 96 82, 84.5 84.5 C80.5 94.5, 71.5 100.5, 60 100.5 C48.5 100.5, 39.5 94.5, 35.5 84.5 C24 82, 16.5 72, 17.5 60.5 C16.5 50, 23 40.5, 33.5 38 C36 26.5, 46 18, 60 18 Z";

function eyesMarkup(expr) {
  if (expr === "happy") {
    return '<path d="M42.5 62 Q50.5 47 58.5 62" fill="none" stroke="#0A0B0A" stroke-width="7.2" stroke-linecap="round"/><path d="M63.5 62 Q71.5 47 79.5 62" fill="none" stroke="#0A0B0A" stroke-width="7.2" stroke-linecap="round"/>';
  }
  return '<path d="M43.5 57 A7 7 0 0 1 57.5 57 L57.5 68 Q50.5 61.5 43.5 68 Z" fill="#0A0B0A"/><path d="M64.5 57 A7 7 0 0 1 78.5 57 L78.5 68 Q71.5 61.5 64.5 68 Z" fill="#0A0B0A"/>';
}

function mascotSvg(expr) {
  return `<svg class="ob-mascot-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="obLime" cx="0.34" cy="0.22" r="0.88"><stop offset="0%" stop-color="#EEFF7A"/><stop offset="48%" stop-color="#D6FF00"/><stop offset="100%" stop-color="#A6CF00"/></radialGradient>
      <radialGradient id="obGleam" cx="0.36" cy="0.18" r="0.46"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.54"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="ob-body">
      <path d="${BLOB}" fill="url(#obLime)"/>
      <path d="${BLOB}" fill="url(#obGleam)"/>
      <g class="ob-eyes"><g class="ob-pupils">${eyesMarkup(expr)}</g></g>
    </g>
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
    practiced: false,
    err: "",
    persisted: false,
    exiting: false,
  };

  const o = document.createElement("dialog");
  o.className = "onb ob2 ob4 ob5";
  o.setAttribute("aria-label", "Welcome to Boringo");
  document.body.appendChild(o);

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, blinkTimer = 0, alive = true;
  const animGaze = () => {
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    o.style.setProperty("--mx", cx.toFixed(2) + "px");
    o.style.setProperty("--my", cy.toFixed(2) + "px");
    if (Math.abs(tx - cx) > 0.04 || Math.abs(ty - cy) > 0.04) raf = requestAnimationFrame(animGaze);
    else raf = 0;
  };
  const lookAt = (px, py) => {
    if (reduce()) return;
    const svg = o.querySelector(".ob-mascot-svg");
    if (!svg) return;
    const rc = svg.getBoundingClientRect();
    const dx = px - (rc.left + rc.width / 2);
    const dy = py - (rc.top + rc.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.min(1, d / 220);
    tx = (dx / d) * 3.8 * m;
    ty = (dy / d) * 2.8 * m;
    if (!raf) raf = requestAnimationFrame(animGaze);
  };
  o.addEventListener("pointermove", (ev) => lookAt(ev.clientX, ev.clientY), { passive: true });
  o.addEventListener("pointerdown", (ev) => lookAt(ev.clientX, ev.clientY), { passive: true });

  const scheduleBlink = () => {
    if (!alive || reduce()) return;
    blinkTimer = setTimeout(() => {
      if (!alive || !o.open) return;
      const eyes = o.querySelector(".ob-eyes");
      eyes?.animate?.(
        [{ transform: "scaleY(1)" }, { transform: "scaleY(0.08)" }, { transform: "scaleY(1)" }],
        { duration: 180, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
      );
      scheduleBlink();
    }, 3400 + Math.random() * 2600);
  };
  scheduleBlink();

  const bounce = (kind = "nod") => {
    if (reduce()) return;
    const el = o.querySelector(".ob-mascot-wrap");
    if (!el?.animate) return;
    if (kind === "jump") {
      el.animate([
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(4px) scale(1.08,0.9)", offset: 0.16 },
        { transform: "translateY(-16px) scale(0.95,1.08)", offset: 0.48 },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 480, easing: "cubic-bezier(0.22,1,0.36,1)" });
    } else if (kind === "drop") {
      el.animate([
        { transform: "translateY(-24px) scale(0.94,1.06)", opacity: 0.6 },
        { transform: "translateY(4px) scale(1.06,0.92)", opacity: 1, offset: 0.6 },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 360, easing: "cubic-bezier(0.22,1,0.36,1)" });
    } else {
      el.animate([
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(4px) scale(1.04,0.96)", offset: 0.45 },
        { transform: "translateY(0) scale(1)" },
      ], { duration: 240, easing: "cubic-bezier(0.22,1.35,0.36,1)" });
    }
  };

  const persistSetup = () => {
    if (s.persisted) return;
    s.persisted = true;
    try {
      const fz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const pf = getPrefs() || {};
      const free = Number.isInteger(pf.free) ? pf.free : -1;
      put("prefs", { ...pf, id: "prefs", free }, { seed: true });
      if (fz) put("prefs", { id: "tz", tz: fz }, { seed: true });

      const motClean = s.motText.trim().slice(0, 40);
      let motId = "";
      if (motClean) {
        const curPeople = getCircle()?.people || [];
        const existing = curPeople.find((p) => (p.name || "").toLowerCase() === motClean.toLowerCase());
        if (existing) motId = existing.id;
        else {
          motId = "p" + xId();
          put("circle", { id: "circle", people: [...curPeople, { id: motId, name: motClean, what: s.motWhy.trim().slice(0, 120) }] });
        }
      }

      const title = s.targetTitle.trim().slice(0, 60);
      if (title) {
        const existingTarget = xActiveTarget();
        const tid = existingTarget?.id || "t" + xId();
        xSaveTargets([
          {
            id: tid,
            title,
            why: s.motWhy.trim().slice(0, 160) || (motClean ? `Showing up for ${motClean}` : ""),
            date: s.targetDate || defDate,
            start: today(),
            motIds: motId ? [motId] : [],
            active: true,
          },
        ], tid);
        BC.st("dlabel", title);
        BC.st("goal", s.motWhy.trim().slice(0, 160) || title);
        BC.st("date", s.targetDate || defDate);
        BC.st("start", today());
      }

      const tn = s.taskName.trim().slice(0, 60);
      if (tn) {
        const curTasks = getState()?.tasks || [];
        if (!curTasks.some((t) => (t.name || "").toLowerCase() === tn.toLowerCase())) {
          put("dtask", {
            id: "tk" + xId(),
            name: tn,
            min: Math.max(2, Number(s.taskMin) || 15),
            at: "",
            days: [0, 1, 2, 3, 4, 5, 6],
            from: today(),
            o: curTasks.length,
            mots: motId ? [motId] : [],
          });
        }
      }

      localStorage.setItem("bc_onb", "1");
      seedMark?.();
      BC.prof?.();
      BC.tick?.();
    } catch {}
  };

  const finish = () => {
    if (s.exiting) return;
    s.exiting = true;
    alive = false;
    clearTimeout(blinkTimer);
    if (raf) cancelAnimationFrame(raf);
    persistSetup();
    o.classList.add("ob-bye");
    setTimeout(() => {
      try { o.close(); } catch {}
      o.remove();
      dispatchEvent(new CustomEvent("bc-onb-done"));
      location.replace("/");
    }, reduce() ? 0 : 180);
  };

  const topBar = () => {
    const pct = Math.round(((s.step + 1) / TOTAL) * 100);
    return `<div class="ob-top">
      ${s.step ? `<button type="button" class="ob-back" data-back aria-label="Back">${IC.back}</button>` : `<span class="ob-logo"><img src="/icons/boringo.svg?v=217" alt="Boringo"></span>`}
      <div class="ob-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${TOTAL}" aria-valuenow="${s.step + 1}"><i style="width:${pct}%"></i></div>
      ${s.step > 0 && s.step < TOTAL - 1 ? `<button type="button" class="ob-topskip" data-skip>Skip</button>` : `<span class="ob-step">${s.step + 1}/${TOTAL}</span>`}
    </div>`;
  };

  const mascot = () => `<div class="ob-mascot-wrap">${mascotSvg(s.practiced || s.step === 4 ? "happy" : "normal")}${s.motText.trim() && s.step >= 2 ? `<span class="ob-motcard" aria-hidden="true">For ${esc(s.motText.trim().slice(0, 18))}</span>` : ""}</div>`;

  const daysBetween = (ds) => {
    const d0 = new Date(today() + "T12:00:00Z");
    const d1 = new Date(ds + "T12:00:00Z");
    return Math.max(1, Math.round((d1 - d0) / 864e5));
  };

  const stepBody = () => {
    if (s.step === 0) {
      return `<div class="ob-screen ob-s1">
        <div class="ob-hero">
          ${mascot()}
          <small class="ob-eyebrow">MEANINGFUL COMMITMENT</small>
          <h1>Show up for what matters.</h1>
          <p class="ob-sub">Turn meaningful goals into consistent action — whatever you&rsquo;re working toward, keep showing up.</p>
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Start my commitment</button>
          <button type="button" class="lnk ob-sublink" data-auth>I already have an account</button>
        </div>
      </div>`;
    }
    if (s.step === 1) {
      return `<div class="ob-screen">
        <div class="ob-hero ob-hero-sm">
          ${mascot()}
          <h1>What are you working toward?</h1>
          <p class="ob-sub">Give it a clear name and a real target date.</p>
        </div>
        <div class="ob-form">
          <label class="l" for="ob-tgt">Your target</label>
          <input class="in ob-in" id="ob-tgt" maxlength="60" placeholder="e.g. Pass my certification, Write chapter 1, Build my app" value="${esc(s.targetTitle)}" autocomplete="off">
          <label class="l" for="ob-date">Target date <span class="ob-days-hint">${s.targetDate ? `(${daysBetween(s.targetDate)} days)` : ""}</span></label>
          <div class="ob-chips">${DATE_PRESETS.map((p) => `<button type="button" class="ob-chip${s.targetDays === p.days ? " on" : ""}" data-days="${p.days}">${p.label}</button>`).join("")}</div>
          <input class="in ob-in" id="ob-date" type="date" min="${today()}" value="${esc(s.targetDate)}">
          ${s.err ? `<p class="rmsg warn" role="alert">${esc(s.err)}</p>` : ""}
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Continue</button>
        </div>
      </div>`;
    }
    if (s.step === 2) {
      return `<div class="ob-screen">
        <div class="ob-hero ob-hero-sm">
          ${mascot()}
          <h1>Who or what is this for?</h1>
          <p class="ob-sub">Small actions feel different when they stand for something real. Private by default.</p>
        </div>
        <div class="ob-form">
          <div class="ob-chips">${MOT_CHIPS.map((c) => `<button type="button" class="ob-chip${s.motText === c ? " on" : ""}" data-mot="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          <label class="l" for="ob-mot">Or write your own</label>
          <input class="in ob-in" id="ob-mot" maxlength="40" placeholder="A person, promise, or personal reason" value="${esc(s.motText)}" autocomplete="off">
          <label class="l" for="ob-why">One-line reminder (optional)</label>
          <input class="in ob-in" id="ob-why" maxlength="120" placeholder="Why hitting this date matters" value="${esc(s.motWhy)}" autocomplete="off">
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
          <h1>Pick one small step today.</h1>
          <p class="ob-sub">Make it easy enough that you&rsquo;ll actually do it on a tired day.</p>
        </div>
        <div class="ob-form">
          <div class="ob-sugs">${ACTION_SUGGESTIONS.map((a) => `<button type="button" class="ob-sug${s.taskName === a.name ? " on" : ""}" data-task="${esc(a.name)}" data-min="${a.min}"><b>${esc(a.name)}</b><small>${a.min} min</small></button>`).join("")}</div>
          <label class="l" for="ob-tk">Or write your own action</label>
          <input class="in ob-in" id="ob-tk" maxlength="60" placeholder="e.g. Review 15 flashcards, 5 push-ups" value="${esc(s.taskName)}" autocomplete="off">
        </div>
        <div class="ob-foot">
          <button type="button" class="btn wide ob-cta" data-next>Continue</button>
        </div>
      </div>`;
    }
    const label = s.taskName.trim() || "Show up for my target";
    const motLine = s.motText.trim() ? `For ${esc(s.motText.trim())}` : "1 action = 1 tick";
    return `<div class="ob-screen ob-s5">
      <div class="ob-hero ob-hero-sm">
        ${mascot()}
        <h1>${s.practiced ? "That\u2019s how it feels." : "Try your first tick."}</h1>
        <p class="ob-sub">${s.practiced ? "One action counts once — even when linked to multiple motivators. Ready when you are." : "Press the checkbox once. Feel the momentum."}</p>
      </div>
      <div class="ob-form">
        <button type="button" class="ob-practice${s.practiced ? " done" : ""}" data-practice aria-pressed="${s.practiced}">
          <span class="ob-pchk">${IC.check}</span>
          <span class="ob-ptxt"><b>${esc(label)}</b><small>${motLine}</small></span>
        </button>
        <p class="ob-pnote">Practice check — your real progress starts fresh on Today.</p>
      </div>
      <div class="ob-foot">
        <button type="button" class="btn wide ob-cta" data-finish>Open Today</button>
        ${isSignedIn() ? "" : `<button type="button" class="btn o wide" data-auth style="margin-top:8px">${IC.gLogo}<span>Save &amp; sync with Google or Email</span></button>`}
        <p class="ob-pnote" style="margin-top:6px">Free plan includes offline mode &amp; 1 target. Tier: ${esc(xGetTier())}.</p>
      </div>
    </div>`;
  };

  const render = () => {
    o.innerHTML = `<div class="ob-shell">${topBar()}<div class="ob-body-slot">${stepBody()}</div></div>`;
  };

  o.addEventListener("input", (ev) => {
    const id = ev.target.id;
    if (id === "ob-tgt") { s.targetTitle = ev.target.value; s.err = ""; }
    if (id === "ob-date") { s.targetDate = ev.target.value; s.targetDays = 0; const h = o.querySelector(".ob-days-hint"); if (h && ev.target.value) h.textContent = `(${daysBetween(ev.target.value)} days)`; }
    if (id === "ob-mot") s.motText = ev.target.value;
    if (id === "ob-why") s.motWhy = ev.target.value;
    if (id === "ob-tk") s.taskName = ev.target.value;
  });

  o.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-back]")) {
      s.err = "";
      s.step = Math.max(0, s.step - 1);
      render();
      return;
    }
    if (ev.target.closest("[data-skip]")) {
      finish();
      return;
    }
    const db = ev.target.closest("[data-days]");
    if (db) {
      const days = Number(db.dataset.days);
      s.targetDays = days;
      s.targetDate = addDays(today(), days);
      bounce("nod");
      render();
      return;
    }
    const mb = ev.target.closest("[data-mot]");
    if (mb) {
      s.motText = mb.dataset.mot;
      bounce("nod");
      render();
      return;
    }
    const tb = ev.target.closest("[data-task]");
    if (tb) {
      s.taskName = tb.dataset.task;
      s.taskMin = Number(tb.dataset.min) || 15;
      bounce("nod");
      render();
      return;
    }
    if (ev.target.closest("[data-practice]")) {
      s.practiced = !s.practiced;
      if (s.practiced) {
        try { navigator.vibrate?.(18); } catch {}
        bounce("jump");
      }
      render();
      return;
    }
    if (ev.target.closest("[data-auth]")) {
      persistSetup();
      openAuthSheet({
        onDone: () => {
          finish();
        },
      });
      return;
    }
    if (ev.target.closest("[data-finish]")) {
      finish();
      return;
    }
    if (ev.target.closest("[data-next]")) {
      if (s.step === 1 && !s.targetTitle.trim()) {
        s.err = "Give your target a short name first — you can change it anytime.";
        render();
        o.querySelector("#ob-tgt")?.focus();
        return;
      }
      s.err = "";
      s.step = Math.min(TOTAL - 1, s.step + 1);
      render();
      bounce(s.step === 4 ? "jump" : "drop");
    }
  });

  render();
  o.showModal();
  bounce("drop");
}
