// Boringo v3.0 — Today Screen
// Active Target Spine -> Compact Live Analog Watch Face -> Next Action Hero (1 action = 1 tick)
// -> Remaining Today -> Guilt-free "Never miss twice" recovery -> Respectful Free-only AdSense card.
import {
  a as addDays,
  b as xId,
  z as dayStatus,
  A as last7,
  L as onSync,
  M as put,
  Q as getState,
  P as getCircle,
  da as BC,
  ga as esc,
  ha as ico,
  ia as buzz,
  ja as today,
  pa as checkNudges,
  va as toast,
  ya as openSheet,
  Oa as mountAd,
  jc as xToggleTask,
  lc as xActiveTarget,
  mc as xSaveTargets,
  ic as xGetTier,
  Na as openPlanSheet,
} from "./store.js";

const CHECK_SVG = '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>';

function daysLeft(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  const end = new Date(dateStr + "T23:59:59");
  if (isNaN(end)) return null;
  return Math.max(0, Math.ceil((end - now) / 864e5));
}

function timePct(startStr, endStr) {
  if (!endStr) return 0;
  const s = new Date((startStr || today()) + "T00:00:00").getTime();
  const e = new Date(endStr + "T23:59:59").getTime();
  if (isNaN(s) || isNaN(e) || e <= s) return 0;
  return Math.max(0, Math.min(100, Math.round(((Date.now() - s) / (e - s)) * 100)));
}

function streakCount(state, ds) {
  let n = 0;
  for (let i = 0, cur = ds; i < 900; i++, cur = addDays(cur, -1)) {
    const d = dayStatus(state, cur);
    if (d.done > 0) n++;
    else if (cur === ds || d.all === 0 || d.rest) continue;
    else break;
  }
  return n;
}

function missedYesterday(state, ds) {
  const y = dayStatus(state, addDays(ds, -1));
  return !y.rest && y.all > 0 && y.done === 0;
}

function polar(r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(r * Math.cos(rad)).toFixed(2), +(r * Math.sin(rad)).toFixed(2)];
}

function watchMarkup(day, targetPct, half) {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    const [x1, y1] = polar(big ? 128 : 135, i * 6);
    const [x2, y2] = polar(141, i * 6);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${big ? "wtk-b" : "wtk-s"}"/>`;
  }).join("");

  const nums = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
    const [x, y] = polar(112, i * 30);
    return `<text x="${x}" y="${y + 4.5}" text-anchor="middle" class="wnum">${n}</text>`;
  }).join("");

  // Plot timed tasks around the 12-hour watch ring
  const markers = day.items.filter((it) => it.at && /^\d\d:\d\d$/.test(it.at)).map((it) => {
    const [hh, mm] = it.at.split(":").map(Number);
    const isPm = hh >= 12;
    if ((half === "PM") !== isPm) return "";
    const ang = ((hh % 12) + mm / 60) * 30;
    const [x, y] = polar(152, ang);
    return `<circle cx="${x}" cy="${y}" r="4.5" class="wdot${it.done ? " done" : ""}"><title>${esc(it.at)} ${esc(it.title)}</title></circle>`;
  }).join("");

  const ratio = day.all ? day.done / day.all : 0;
  const pct = Math.round(ratio * 100);
  const circ = +(2 * Math.PI * 24).toFixed(2);
  const dashOffset = +(circ * (1 - ratio)).toFixed(2);
  const now = new Date();
  const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const mDeg = (now.getMinutes() + now.getSeconds() / 60) * 6;
  const sDeg = now.getSeconds() * 6;
  const dateLbl = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }).toUpperCase();

  return `<svg class="wsvg wsvg-v3" viewBox="-170 -170 340 340" role="img" aria-label="Today's watch: ${day.done} of ${day.all} completed">
    <defs>
      <radialGradient id="wfg3" cx=".5" cy=".38" r=".72">
        <stop offset="0" stop-color="var(--sf-solid)"/>
        <stop offset="1" stop-color="color-mix(in srgb,var(--sf-solid) 86%,var(--pri2))"/>
      </radialGradient>
    </defs>
    <circle r="165" class="wbezel"/>
    <circle r="144" class="wface" fill="url(#wfg3)"/>
    <circle r="152" class="wlane"/>
    ${ticks}
    ${nums}
    ${markers}
    <g class="whalf" data-half role="button" tabindex="0" transform="translate(0,-58)">
      <rect x="-20" y="-9" width="40" height="18" rx="9"/>
      <text y="3.5" text-anchor="middle">${half}</text>
    </g>
    <g class="wdate" transform="translate(68,-10)">
      <rect x="-28" y="-10" width="56" height="20" rx="5"/>
      <text y="3.8" text-anchor="middle">${dateLbl}</text>
    </g>
    <g class="wsub" transform="translate(0,56)">
      <circle r="24" class="ws0"/>
      <circle r="24" class="ws1" stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}" transform="rotate(-90)"/>
      <text y="2" text-anchor="middle" class="wsubt">${pct}%</text>
      <text y="14" text-anchor="middle" class="wsubl">${day.done}/${day.all}</text>
    </g>
    <g id="whh" style="transform:rotate(${hDeg}deg)"><line x1="0" y1="10" x2="0" y2="-70" class="wh"/></g>
    <g id="wmh" style="transform:rotate(${mDeg}deg)"><line x1="0" y1="14" x2="0" y2="-104" class="wm"/></g>
    <g id="wsh" data-sh style="transform:rotate(${sDeg}deg)"><line x1="0" y1="22" x2="0" y2="-118" class="ws"/></g>
    <circle r="5" class="wcap"/>
  </svg>`;
}

export default function mountToday(root) {
  let cleanups = [];
  const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };
  let half = new Date().getHours() >= 12 ? "PM" : "AM";
  let ad = null;
  let clockIv = null;

  const updateHands = () => {
    const now = new Date();
    const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
    const mDeg = (now.getMinutes() + now.getSeconds() / 60) * 6;
    const wh = root.querySelector("#whh");
    const wm = root.querySelector("#wmh");
    if (wh) wh.style.transform = `rotate(${hDeg}deg)`;
    if (wm) wm.style.transform = `rotate(${mDeg}deg)`;
  };

  const renderTargetModal = () => {
    const cur = xActiveTarget() || { id: "main", title: "", why: "", date: addDays(today(), 60), start: today() };
    const dlg = openSheet("Your active target", `
      <form id="tf">
        <label class="l" for="tf-t">What are you working toward?</label>
        <input class="in" id="tf-t" required maxlength="60" value="${esc(cur.title)}" placeholder="e.g. Pass my exam, Finish my book">
        <label class="l" for="tf-w">Why does it matter? (optional)</label>
        <input class="in" id="tf-w" maxlength="160" value="${esc(cur.why || "")}" placeholder="Who or what you are showing up for">
        <label class="l" for="tf-d">Target date</label>
        <input class="in" id="tf-d" type="date" value="${esc(cur.date || addDays(today(), 60))}">
        <div class="row" style="margin-top:14px"><button class="btn wide" type="submit">Save target</button></div>
      </form>
    `);
    dlg.querySelector("#tf").onsubmit = (ev) => {
      ev.preventDefault();
      const title = dlg.querySelector("#tf-t").value.trim().slice(0, 60);
      const why = dlg.querySelector("#tf-w").value.trim().slice(0, 160);
      const date = dlg.querySelector("#tf-d").value;
      if (!title) return;
      xSaveTargets([{ ...cur, id: cur.id || "main", title, why, date, start: cur.start || today(), active: true }], cur.id || "main");
      toast("Target saved");
      dlg.close();
      render();
    };
  };

  const renderQuickAdd = () => {
    const mots = getCircle()?.people || [];
    const dlg = openSheet("Add today's action", `
      <form id="qa">
        <label class="l" for="qa-n">Action</label>
        <input class="in" id="qa-n" required maxlength="60" placeholder="e.g. Read 20 pages, 5 push-ups" autocomplete="off">
        <div class="g2">
          <div><label class="l" for="qa-m">Minutes</label><input class="in" id="qa-m" type="number" min="2" max="240" value="15"></div>
          <div><label class="l" for="qa-a">Time (optional)</label><input class="in tm" id="qa-a" type="time"></div>
        </div>
        ${mots.length ? `<label class="l">Show up for (optional)</label><div class="ob-chips">${mots.map((m) => `<button type="button" class="ob-chip" data-pick-mot="${esc(m.id)}">${esc(m.name)}</button>`).join("")}</div>` : ""}
        <div class="row" style="margin-top:14px"><button class="btn wide" type="submit">Add to today</button></div>
      </form>
    `);
    const chosen = new Set();
    dlg.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-pick-mot]");
      if (!b) return;
      const id = b.dataset.pickMot;
      if (chosen.has(id)) { chosen.delete(id); b.classList.remove("on"); }
      else { chosen.add(id); b.classList.add("on"); }
    });
    dlg.querySelector("#qa").onsubmit = (ev) => {
      ev.preventDefault();
      const name = dlg.querySelector("#qa-n").value.trim().slice(0, 60);
      const min = Math.max(2, Math.min(240, Number(dlg.querySelector("#qa-m").value) || 15));
      const at = dlg.querySelector("#qa-a").value || "";
      if (!name) return;
      const curTasks = getState().tasks || [];
      put("dtask", {
        id: "tk" + xId(),
        name,
        min,
        at,
        days: [0, 1, 2, 3, 4, 5, 6],
        from: today(),
        o: curTasks.length,
        mots: [...chosen],
      });
      buzz(8);
      toast("Added to today");
      dlg.close();
      render();
    };
    setTimeout(() => dlg.querySelector("#qa-n")?.focus(), 40);
  };

  function render() {
    const state = getState();
    const ds = today();
    const day = dayStatus(state, ds);
    const tgt = xActiveTarget();
    const left = tgt?.date ? daysLeft(tgt.date) : null;
    const pctUsed = tgt?.date ? timePct(tgt.start, tgt.date) : 0;
    const streak = streakCount(state, ds);
    const l7 = last7(state, ds);
    const active7 = l7.filter((x) => x.done > 0).length;
    const nextMissed = missedYesterday(state, ds) && day.done === 0;
    const mots = day.people || [];
    const motLine = tgt?.why
      ? esc(tgt.why)
      : mots.length
        ? `Showing up for ${esc(mots.map((m) => m.name).slice(0, 3).join(", "))}`
        : "Small daily actions build meaningful results.";

    const openItems = day.items.filter((x) => !x.done);
    const doneItems = day.items.filter((x) => x.done);
    const nextItem = openItems[0] || null;
    const restItems = [...openItems.slice(1), ...doneItems];
    const greet = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
    const name = (BC.g("name", "") || "").trim().split(" ")[0];
    const dateStr = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const tier = xGetTier();

    const motTagsHtml = (it) => {
      if (!it.mots?.length) return "";
      const names = it.mots.slice(0, 2).map((m) => esc(m.name)).join(" · ");
      return `<span class="t3-mot">${names}${it.mots.length > 2 ? ` +${it.mots.length - 2}` : ""}</span>`;
    };

    const rowHtml = (it, isNext = false) => `
      <div class="t3-row${it.done ? " done" : ""}${isNext ? " next" : ""}" data-id="${esc(it.id)}">
        <button type="button" class="t3-chk" data-a="tick" data-v="${esc(it.id)}" aria-label="${it.done ? "Mark undone" : "Complete"} ${esc(it.title)}" aria-pressed="${it.done}">
          ${CHECK_SVG}
        </button>
        <div class="t3-meta">
          <b>${esc(it.title)}</b>
          <small>${it.at ? esc(it.at) + " · " : ""}${it.task?.min || 15} min ${motTagsHtml(it)}</small>
        </div>
        ${isNext && !it.done && (it.task?.min || 15) > 5 ? `<button type="button" class="t3-shrink" data-a="shrink" data-v="${esc(it.id)}" title="Make it a quick 2-minute start">2m start</button>` : ""}
      </div>`;

    root.innerHTML = `
      <div class="t3-grid">
        <div class="t3-col-l">
          <div class="t3-greet">
            <small>${esc(dateStr)}</small>
            <h1>${greet}${name ? `, ${esc(name)}` : ""}</h1>
          </div>

          <section class="card t3-spine" aria-label="Active target">
            ${tgt ? `
              <div class="t3-spine-top">
                <div class="t3-spine-copy">
                  <small class="eyebrow">ACTIVE TARGET</small>
                  <h2>${esc(tgt.title)}</h2>
                  <p class="t3-why">${motLine}</p>
                </div>
                <button type="button" class="t3-days" data-a="edtgt" aria-label="Edit target">
                  <b>${left !== null ? left : "—"}</b>
                  <small>${left === 1 ? "day left" : left !== null ? "days left" : "set date"}</small>
                </button>
              </div>
              <div class="t3-pace">
                <div class="t3-bar"><i style="width:${tgt.date ? pctUsed : (day.all ? Math.round((day.done / day.all) * 100) : 0)}%"></i></div>
                <span>${streak > 0 ? `${streak}-day streak` : "Day 1 starts now"} · ${active7}/7 days this week</span>
              </div>
            ` : `
              <div class="t3-spine-top">
                <div class="t3-spine-copy">
                  <small class="eyebrow">START HERE</small>
                  <h2>Set a meaningful target</h2>
                  <p class="t3-why">Give your daily actions a clear destination and deadline.</p>
                </div>
                <button type="button" class="btn sm" data-a="edtgt">Set target</button>
              </div>
            `}
          </section>

          <section class="t3-watch" aria-label="Today's watch">
            ${watchMarkup(day, pctUsed, half)}
          </section>
        </div>

        <div class="t3-col-r">
          ${nextMissed ? `
            <article class="card t3-recover">
              <div>
                <b>Fresh start — never miss twice</b>
                <small>Yesterday passed. One small step today keeps your commitment moving.</small>
              </div>
            </article>
          ` : ""}

          ${nextItem ? `
            <section class="t3-sec">
              <div class="t3-sec-h"><h3>Next action</h3><small>${day.done}/${day.all} done today</small></div>
              ${rowHtml(nextItem, true)}
            </section>
          ` : day.all > 0 ? `
            <article class="card t3-alldone">
              ${BC.face("fire", "md")}
              <div>
                <b>All ${day.all} actions complete</b>
                <small>${mots.length ? `You showed up for ${esc(mots.map((m) => m.name).slice(0, 2).join(" & "))} today.` : "Promise kept for today."}</small>
              </div>
              <a class="btn sm o" href="/progress">Progress</a>
            </article>
          ` : `
            <article class="card empty">
              ${BC.face("calm", "md")}
              <b>Nothing planned for today yet</b>
              <p class="note">Add one small step toward your target — even 5 minutes counts.</p>
              <button type="button" class="btn sm" data-a="add">Add first action</button>
            </article>
          `}

          ${restItems.length ? `
            <section class="t3-sec">
              <div class="t3-sec-h"><h3>Also today</h3><a class="lnk" href="/plan">Manage plan</a></div>
              <div class="t3-list">${restItems.map((it) => rowHtml(it, false)).join("")}</div>
            </section>
          ` : ""}

          <div class="t3-actions">
            <button type="button" class="btn o wide" data-a="add">${ico("plus")}Add today&rsquo;s action</button>
            ${tier === "free" ? `<button type="button" class="lnk t3-up" data-a="plans">Go ad-free &amp; unlock Paid AI &rarr;</button>` : ""}
          </div>
        </div>
      </div>
    `;

    BC.tick?.();
    if (!ad) ad = mountAd("today");
    ad?.show?.(true);
  }

  on(root, "click", (ev) => {
    if (ev.target.closest("[data-half]")) {
      half = half === "AM" ? "PM" : "AM";
      render();
      return;
    }
    const btn = ev.target.closest("[data-a]");
    if (!btn) return;
    const a = btn.dataset.a, v = btn.dataset.v;
    if (a === "edtgt") return renderTargetModal();
    if (a === "add") return renderQuickAdd();
    if (a === "plans") return openPlanSheet();
    if (a === "shrink") {
      const tk = (getState().tasks || []).find((t) => t.id === v);
      if (!tk) return;
      put("dtask", { ...tk, min: 2 });
      toast(`Shrunk "${tk.name}" to a 2-min start`);
      render();
      return;
    }
    if (a === "tick") {
      const state = getState();
      const ds = today();
      const day = dayStatus(state, ds);
      const it = day.items.find((x) => x.id === v);
      if (!it) return;
      const nextDone = !it.done;
      xToggleTask(ds, v, nextDone);
      if (nextDone) {
        buzz(18);
        const mots = it.mots || [];
        toast(mots.length ? `Done · For ${mots.slice(0, 2).map((m) => m.name).join(" & ")}` : `Done · ${it.title}`);
        const after = dayStatus(getState(), ds);
        if (after.all > 0 && after.done >= after.all) BC.burst?.();
      }
      render();
    }
  });

  cleanups.push(onSync(() => {
    if (!document.querySelector("#sheet[open]")) render();
  }));
  clockIv = setInterval(updateHands, 10000);
  render();
  checkNudges?.();
  return () => {
    clearInterval(clockIv);
    cleanups.forEach((fn) => fn());
  };
}
