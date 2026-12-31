// Boringo v1.002 — Today Screen
// Active Target Spine -> Live Analog Watch Face -> Red Missed/Overdue Recovery -> Next Action (satisfying tick + Undo + optional click sound)
// -> Remaining / Skipped Today -> Upcoming Preview -> Free-only AdSense card.
import {
  a as addDays,
  b as xId,
  z as dayStatus,
  A as last7,
  L as onSync,
  M as put,
  K as xGet,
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
  nc as xTaskStates,
  oc as xSkipTask,
  pc as xMoveMissedToToday,
  qc as xTickSound,
  Na as openPlanSheet,
} from "./store.js";

const CHECK_SVG = '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>';

function daysLeft(dateStr) {
  if (!dateStr) return null;
  const end = new Date(dateStr + "T23:59:59");
  return isNaN(end) ? null : Math.max(0, Math.ceil((end - new Date()) / 864e5));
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

function polar(r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(r * Math.cos(rad)).toFixed(2), +(r * Math.sin(rad)).toFixed(2)];
}

function watchMarkup(day, half) {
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
  const markers = day.items.filter((it) => it.at && /^\d\d:\d\d$/.test(it.at)).map((it) => {
    const [hh, mm] = it.at.split(":").map(Number);
    if ((half === "PM") !== (hh >= 12)) return "";
    const [x, y] = polar(152, ((hh % 12) + mm / 60) * 30);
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
    <defs><radialGradient id="wfg3" cx=".5" cy=".38" r=".72"><stop offset="0" stop-color="var(--sf-solid)"/><stop offset="1" stop-color="color-mix(in srgb,var(--sf-solid) 86%,var(--pri2))"/></radialGradient></defs>
    <circle r="165" class="wbezel"/><circle r="144" class="wface" fill="url(#wfg3)"/><circle r="152" class="wlane"/>
    ${ticks}${nums}${markers}
    <g class="whalf" data-half role="button" tabindex="0" transform="translate(0,-58)"><rect x="-20" y="-9" width="40" height="18" rx="9"/><text y="3.5" text-anchor="middle">${half}</text></g>
    <g class="wdate" transform="translate(68,-10)"><rect x="-28" y="-10" width="56" height="20" rx="5"/><text y="3.8" text-anchor="middle">${dateLbl}</text></g>
    <g class="wsub" transform="translate(0,56)"><circle r="24" class="ws0"/><circle r="24" class="ws1" stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}" transform="rotate(-90)"/><text y="2" text-anchor="middle" class="wsubt">${pct}%</text><text y="14" text-anchor="middle" class="wsubl">${day.done}/${day.all}</text></g>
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
  let lastBurstId = "";

  const updateHands = () => {
    const now = new Date();
    const wh = root.querySelector("#whh");
    const wm = root.querySelector("#wmh");
    if (wh) wh.style.transform = `rotate(${((now.getHours() % 12) + now.getMinutes() / 60) * 30}deg)`;
    if (wm) wm.style.transform = `rotate(${(now.getMinutes() + now.getSeconds() / 60) * 6}deg)`;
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
      put("dtask", { id: "tk" + xId(), name, min, at, days: [0, 1, 2, 3, 4, 5, 6], from: today(), o: curTasks.length, mots: [...chosen] });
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
    const states = xTaskStates(state, ds);
    const tgt = xActiveTarget();
    const left = tgt?.date ? daysLeft(tgt.date) : null;
    const pctUsed = tgt?.date ? timePct(tgt.start, tgt.date) : 0;
    const streak = streakCount(state, ds);
    const active7 = last7(state, ds).filter((x) => x.done > 0).length;
    const mots = day.people || [];
    const motLine = tgt?.why
      ? esc(tgt.why)
      : mots.length
        ? `Showing up for ${esc(mots.map((m) => m.name).slice(0, 3).join(", "))}`
        : "Small daily actions build meaningful results.";

    const openItems = day.items.filter((x) => !x.done && !x.skip);
    const doneItems = day.items.filter((x) => x.done && !x.skip);
    const skippedItems = day.items.filter((x) => x.skip);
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

    const rowHtml = (it, isNext = false) => {
      const bursting = lastBurstId === it.id;
      return `<div class="t3-row${it.done ? " done" : ""}${isNext ? " next" : ""}${bursting ? " t3-burst" : ""}" data-id="${esc(it.id)}">
        <button type="button" class="t3-chk" data-a="tick" data-v="${esc(it.id)}" aria-label="${it.done ? "Undo" : "Complete"} ${esc(it.title)}" aria-pressed="${it.done}">
          ${CHECK_SVG}
          ${bursting ? '<i class="t3-ring" aria-hidden="true"></i>' : ""}
        </button>
        <div class="t3-meta">
          <b>${esc(it.title)}</b>
          <small>${it.at ? esc(it.at) + " · " : ""}${it.task?.min || 15} min ${motTagsHtml(it)}</small>
        </div>
        ${isNext && !it.done && (it.task?.min || 15) > 5 ? `<button type="button" class="t3-shrink" data-a="shrink" data-v="${esc(it.id)}" title="Make it a quick 2-minute start">2m start</button>` : ""}
        ${!it.done ? `<button type="button" class="t3-skipbtn" data-a="skip" data-v="${esc(it.id)}" title="Skip for today" aria-label="Skip ${esc(it.title)} today">Skip</button>` : ""}
      </div>`;
    };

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
            ${watchMarkup(day, half)}
          </section>
        </div>

        <div class="t3-col-r">
          ${states.missed.length ? `
            <section class="t3-sec t3-missed-sec" aria-label="Missed and overdue tasks">
              <div class="t3-sec-h">
                <h3 class="t3-red-h">Needs recovery <span class="t3-badge-miss">${states.missed.length}</span></h3>
                <small class="mu">No guilt — pick one</small>
              </div>
              <div class="t3-missed-list">
                ${states.missed.slice(0, 4).map((m) => `
                  <article class="card t3-missed" data-md="${esc(m.date)}" data-id="${esc(m.id)}">
                    <div class="t3-missed-top">
                      <span class="t3-badge-${m.kind === "overdue" ? "over" : "miss"}">${m.kind === "overdue" ? "Overdue" : "Missed"}</span>
                      <b>${esc(m.title)}</b>
                      <small>${esc(m.label)}</small>
                    </div>
                    <div class="t3-missed-acts">
                      <button type="button" class="btn sm" data-a="ms-done" data-v="${esc(m.id)}" data-md="${esc(m.date)}">Done</button>
                      <button type="button" class="btn sm o" data-a="ms-today" data-v="${esc(m.id)}" data-md="${esc(m.date)}">Do today</button>
                      <button type="button" class="lnk" data-a="ms-skip" data-v="${esc(m.id)}" data-md="${esc(m.date)}">Skip</button>
                    </div>
                  </article>
                `).join("")}
              </div>
            </section>
          ` : ""}

          ${nextItem ? `
            <section class="t3-sec">
              <div class="t3-sec-h"><h3>Next action</h3><small>${day.done}/${day.all} done today</small></div>
              ${rowHtml(nextItem, true)}
            </section>
          ` : day.all > 0 && doneItems.length > 0 ? `
            <article class="card t3-alldone">
              ${BC.face("fire", "md")}
              <div>
                <b>All ${doneItems.length} actions complete</b>
                <small>${mots.length ? `You showed up for ${esc(mots.map((m) => m.name).slice(0, 2).join(" & "))} today.` : "Promise kept for today."}</small>
              </div>
              <a class="btn sm o" href="/progress">Progress</a>
            </article>
          ` : skippedItems.length === 0 ? `
            <article class="card empty">
              ${BC.face("calm", "md")}
              <b>Nothing planned for today yet</b>
              <p class="note">Add one small step toward your target — even 5 minutes counts.</p>
              <button type="button" class="btn sm" data-a="add">Add first action</button>
            </article>
          ` : ""}

          ${restItems.length ? `
            <section class="t3-sec">
              <div class="t3-sec-h"><h3>Also today</h3><a class="lnk" href="/task">Manage tasks</a></div>
              <div class="t3-list">${restItems.map((it) => rowHtml(it, false)).join("")}</div>
            </section>
          ` : ""}

          ${skippedItems.length ? `
            <section class="t3-sec">
              <div class="t3-sec-h"><h3>Skipped today</h3><small>${skippedItems.length}</small></div>
              <div class="t3-list">
                ${skippedItems.map((it) => `
                  <div class="t3-row skipped">
                    <span class="t3-badge-skip">Skipped</span>
                    <div class="t3-meta"><b>${esc(it.title)}</b><small>Won’t count as missed</small></div>
                    <button type="button" class="lnk" data-a="unskip" data-v="${esc(it.id)}">Restore</button>
                  </div>
                `).join("")}
              </div>
            </section>
          ` : ""}

          ${states.upcoming.length ? `
            <section class="t3-sec t3-upcoming-sec" aria-label="Upcoming actions">
              <div class="t3-sec-h"><h3>Coming up</h3><a class="lnk" href="/task">All tasks</a></div>
              <div class="t3-upcoming">
                ${states.upcoming.slice(0, 3).map((u) => `
                  <div class="t3-up-day">
                    <small class="t3-up-lbl">${esc(u.label)}</small>
                    <div class="t3-up-items">
                      ${u.items.slice(0, 3).map((it) => `<span class="t3-up-pill${it.due ? " due" : ""}">${it.due ? "Due · " : it.at ? esc(it.at) + " · " : ""}${esc(it.title)}</span>`).join("")}
                    </div>
                  </div>
                `).join("")}
              </div>
            </section>
          ` : ""}

          <div class="t3-actions">
            <button type="button" class="btn o wide" data-a="add">${ico("plus")}Add today&rsquo;s action</button>
            ${tier === "free" ? `<button type="button" class="lnk t3-up" data-a="plans">Explore Pro &amp; Premium &rarr;</button>` : ""}
          </div>
        </div>
      </div>
    `;

    BC.tick?.();
    if (!ad) ad = mountAd("today");
    ad?.show?.(true);
    if (lastBurstId) setTimeout(() => { lastBurstId = ""; }, 650);
  }

  on(root, "click", (ev) => {
    if (ev.target.closest("[data-half]")) { half = half === "AM" ? "PM" : "AM"; render(); return; }
    const btn = ev.target.closest("[data-a]");
    if (!btn) return;
    const a = btn.dataset.a, v = btn.dataset.v, md = btn.dataset.md;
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
    if (a === "skip") {
      xSkipTask(today(), v, true);
      toast("Skipped for today", { label: "Undo", fn: () => { xSkipTask(today(), v, false); render(); } });
      render();
      return;
    }
    if (a === "unskip") {
      xSkipTask(today(), v, false);
      toast("Restored to today");
      render();
      return;
    }
    if (a === "ms-done") {
      xToggleTask(md, v, true);
      xTickSound();
      buzz(18);
      toast("Recovered — marked done", { label: "Undo", fn: () => { xToggleTask(md, v, false); render(); } });
      render();
      return;
    }
    if (a === "ms-today") {
      xMoveMissedToToday(md, v);
      buzz(10);
      toast("Moved into today’s plan");
      render();
      return;
    }
    if (a === "ms-skip") {
      xSkipTask(md, v, true);
      toast("Cleared from missed", { label: "Undo", fn: () => { xSkipTask(md, v, false); render(); } });
      render();
      return;
    }
    if (a === "tick") {
      const state = getState(), ds = today(), day = dayStatus(state, ds);
      const it = day.items.find((x) => x.id === v);
      if (!it) return;
      const prevTday = xGet("tday", ds);
      const prevSnapshot = prevTday ? JSON.parse(JSON.stringify(prevTday)) : { id: ds, t: {} };
      const nextDone = !it.done;
      if (nextDone) lastBurstId = v;
      xToggleTask(ds, v, nextDone);
      if (nextDone) {
        xTickSound();
        buzz(22);
        const mots = it.mots || [];
        toast(
          mots.length ? `Done · Showing up for ${mots.slice(0, 2).map((m) => m.name).join(" & ")}` : `Done · ${it.title}`,
          { label: "Undo", fn: () => { put("tday", prevSnapshot); render(); } }
        );
        const after = dayStatus(getState(), ds);
        if (after.all > 0 && after.done >= after.all) BC.burst?.();
      } else {
        toast(`Unchecked ${it.title}`);
      }
      render();
    }
  });

  cleanups.push(onSync(() => { if (!document.querySelector("#sheet[open]")) render(); }));
  clockIv = setInterval(updateHands, 10000);
  render();
  checkNudges?.();
  return () => { clearInterval(clockIv); cleanups.forEach((fn) => fn()); };
}
