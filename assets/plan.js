// Boringo v1.002 — Unified Plan Screen (Merging Tasks + Milestones/Roadmap)
// Status filter chips (All | Today | Upcoming | Missed | Completed), red Missed/Overdue badges,
// Skipped state, 1-tap Undo, multi-target switcher (Free=1, Pro=5, Premium=unlimited).
import {
  a as addDays,
  b as xId,
  z as dayStatus,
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
  va as toast,
  ya as openSheet,
  Aa as confirmBox,
  jc as xToggleTask,
  kc as xTargets,
  lc as xActiveTarget,
  mc as xSaveTargets,
  ic as xGetTier,
  nc as xTaskStates,
  oc as xSkipTask,
  pc as xMoveMissedToToday,
  qc as xTickSound,
  Na as openPlanSheet,
} from "./store.js";

const DAY_NAMES = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];
const CHECK_SVG = '<svg class="ic" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>';

function readRoad() {
  const raw = BC.g("road", null);
  if (raw && !Array.isArray(raw) && Array.isArray(raw.stops)) {
    return { goal: raw.goal || "", stops: raw.stops.map((s, i) => ({ id: s.id || "ms" + (i + 1), t: s.t || s.h || `Step ${i + 1}`, s: s.s || s.p || "", done: !!s.done })) };
  }
  if (Array.isArray(raw) && raw.length) {
    return { goal: BC.g("dlabel", "") || "", stops: raw.map((s, i) => ({ id: s.id || "ms" + (i + 1), t: s.h || s.t || `Milestone ${i + 1}`, s: s.p || "", done: !!s.done })) };
  }
  return { goal: "", stops: [] };
}

function saveRoad(road) {
  BC.st("road", { goal: road.goal || xActiveTarget()?.title || "", stops: road.stops, at: Date.now() });
}

function daysLeft(dateStr) {
  if (!dateStr) return null;
  const end = new Date(dateStr + "T23:59:59");
  return isNaN(end) ? null : Math.max(0, Math.ceil((end - new Date()) / 864e5));
}

export default function mountPlan(root) {
  let cleanups = [];
  let filter = "all";
  const on = (el, ev, fn) => { el.addEventListener(ev, fn); cleanups.push(() => el.removeEventListener(ev, fn)); };

  const openTargetEditor = (existing = null, isNew = false) => {
    const tier = xGetTier();
    const list = xTargets();
    const maxT = tier === "premium" ? 999 : tier === "pro" ? 5 : 1;
    if (isNew && list.length >= maxT) { openPlanSheet(); return; }
    const cur = existing || { id: "t" + xId(), title: "", why: "", date: addDays(today(), 60), start: today(), active: true };
    const dlg = openSheet(isNew ? "New target" : "Edit target", `
      <form id="ptf">
        <label class="l" for="pt-t">Target title</label>
        <input class="in" id="pt-t" required maxlength="60" value="${esc(cur.title)}" placeholder="e.g. Finish my thesis, Launch my project">
        <label class="l" for="pt-w">Why it matters (optional)</label>
        <input class="in" id="pt-w" maxlength="160" value="${esc(cur.why || "")}" placeholder="Who or what you are showing up for">
        <label class="l" for="pt-d">Target date</label>
        <input class="in" id="pt-d" type="date" value="${esc(cur.date || addDays(today(), 60))}">
        <div class="row" style="margin-top:14px">
          <button class="btn wide" type="submit">${isNew ? "Create target" : "Save target"}</button>
          ${!isNew && list.length > 1 ? `<button type="button" class="btn sm o danger" data-del-tgt>Remove</button>` : ""}
        </div>
      </form>
    `);
    dlg.addEventListener("click", async (ev) => {
      if (!ev.target.closest("[data-del-tgt]")) return;
      if (!await confirmBox({ title: "Remove this target?", text: "Your actions and completion history stay safe.", ok: "Remove", danger: true })) return;
      const next = list.filter((x) => x.id !== cur.id);
      xSaveTargets(next, next[0]?.id);
      dlg.close(); render();
    });
    dlg.querySelector("#ptf").onsubmit = (ev) => {
      ev.preventDefault();
      const title = dlg.querySelector("#pt-t").value.trim().slice(0, 60);
      const why = dlg.querySelector("#pt-w").value.trim().slice(0, 160);
      const date = dlg.querySelector("#pt-d").value;
      if (!title) return;
      const item = { ...cur, title, why, date, start: cur.start || today(), active: true };
      const next = isNew ? [...list, item] : list.some((x) => x.id === cur.id) ? list.map((x) => x.id === cur.id ? item : x) : [item];
      xSaveTargets(next, item.id);
      toast(isNew ? "Target added" : "Target updated");
      dlg.close(); render();
    };
  };

  const openMilestoneModal = (existing = null, idx = -1) => {
    const road = readRoad();
    const cur = existing || { id: "ms" + xId(), t: "", s: "", done: false };
    const dlg = openSheet(existing ? "Edit milestone" : "Add milestone", `
      <form id="msf">
        <label class="l" for="ms-t">Milestone</label>
        <input class="in" id="ms-t" required maxlength="60" value="${esc(cur.t)}" placeholder="e.g. Complete chapters 1–3">
        <label class="l" for="ms-s">Short note (optional)</label>
        <textarea class="in" id="ms-s" rows="2" maxlength="240" placeholder="What does done look like?">${esc(cur.s || "")}</textarea>
        <div class="row" style="margin-top:14px">
          <button class="btn wide" type="submit">Save</button>
          ${existing ? `<button type="button" class="btn sm o danger" data-del-ms>Delete</button>` : ""}
        </div>
      </form>
    `);
    dlg.addEventListener("click", (ev) => {
      if (!ev.target.closest("[data-del-ms]")) return;
      road.stops.splice(idx, 1); saveRoad(road); dlg.close(); render();
    });
    dlg.querySelector("#msf").onsubmit = (ev) => {
      ev.preventDefault();
      const t = dlg.querySelector("#ms-t").value.trim().slice(0, 60);
      const s = dlg.querySelector("#ms-s").value.trim().slice(0, 240);
      if (!t) return;
      if (idx >= 0) road.stops[idx] = { ...cur, t, s }; else road.stops.push({ ...cur, t, s });
      saveRoad(road); toast(existing ? "Milestone updated" : "Milestone added"); dlg.close(); render();
    };
  };

  const openActionModal = (existing = null) => {
    const mots = getCircle()?.people || [];
    const cur = existing || { id: "tk" + xId(), name: "", min: 20, at: "", due: "", days: [0, 1, 2, 3, 4, 5, 6], from: today(), mots: [] };
    const chosenDays = new Set(cur.days?.length ? cur.days : [0, 1, 2, 3, 4, 5, 6]);
    const chosenMots = new Set(cur.mots || []);
    const dlg = openSheet(existing ? "Edit action" : "Add action", `
      <form id="af">
        <label class="l" for="af-n">Action name</label>
        <input class="in" id="af-n" required maxlength="60" value="${esc(cur.name)}" placeholder="e.g. Deep focus block, Read 20 pages">
        <div class="g2">
          <div><label class="l" for="af-m">Minutes</label><input class="in" id="af-m" type="number" min="2" max="240" value="${cur.min || 20}"></div>
          <div><label class="l" for="af-a">Time (optional)</label><input class="in tm" id="af-a" type="time" value="${esc(cur.at || "")}"></div>
        </div>
        <label class="l" for="af-due">Deadline (optional)</label>
        <input class="in" id="af-due" type="date" value="${esc(cur.due || "")}">
        <label class="l">Days</label>
        <div class="ob-chips">${DAY_NAMES.map((d, i) => `<button type="button" class="ob-chip${chosenDays.has(i) ? " on" : ""}" data-day="${i}">${d}</button>`).join("")}</div>
        ${mots.length ? `<label class="l">Dedicated to (1 tick credits all selected)</label><div class="ob-chips">${mots.map((m) => `<button type="button" class="ob-chip${chosenMots.has(m.id) ? " on" : ""}" data-mot="${esc(m.id)}">${esc(m.name)}</button>`).join("")}</div>` : ""}
        <div class="row" style="margin-top:14px">
          <button class="btn wide" type="submit">${existing ? "Save changes" : "Add action"}</button>
          ${existing ? `<button type="button" class="btn sm o danger" data-del-tk>Remove</button>` : ""}
        </div>
      </form>
    `);
    dlg.addEventListener("click", async (ev) => {
      const db = ev.target.closest("[data-day]");
      if (db) { const d = Number(db.dataset.day); if (chosenDays.has(d) && chosenDays.size > 1) { chosenDays.delete(d); db.classList.remove("on"); } else { chosenDays.add(d); db.classList.add("on"); } return; }
      const mb = ev.target.closest("[data-mot]");
      if (mb) { const id = mb.dataset.mot; if (chosenMots.has(id)) { chosenMots.delete(id); mb.classList.remove("on"); } else { chosenMots.add(id); mb.classList.add("on"); } return; }
      if (ev.target.closest("[data-del-tk]")) {
        if (!await confirmBox({ title: "Remove this action?", text: "Past ticks remain safely in your Progress history.", ok: "Remove", danger: true })) return;
        put("dtask", { ...cur, arch: true }); dlg.close(); render();
      }
    });
    dlg.querySelector("#af").onsubmit = (ev) => {
      ev.preventDefault();
      const name = dlg.querySelector("#af-n").value.trim().slice(0, 60);
      if (!name) return;
      put("dtask", {
        ...cur, name,
        min: Math.max(2, Math.min(240, Number(dlg.querySelector("#af-m").value) || 20)),
        at: dlg.querySelector("#af-a").value || "",
        due: dlg.querySelector("#af-due").value || "",
        days: [...chosenDays].sort(),
        from: cur.from || today(),
        o: cur.o ?? (getState().tasks || []).length,
        mots: [...chosenMots],
      });
      buzz(8); toast(existing ? "Action updated" : "Action added"); dlg.close(); render();
    };
  };

  function render() {
    const state = getState(), ds = today(), day = dayStatus(state, ds), states = xTaskStates(state, ds);
    const targets = xTargets(), tgt = xActiveTarget(), road = readRoad();
    const mots = getCircle()?.people || [], motMap = new Map(mots.map((m) => [m.id, m.name]));
    const left = tgt?.date ? daysLeft(tgt.date) : null;
    const msDone = road.stops.filter((s) => s.done).length;
    const tier = xGetTier();
    const missedMap = new Map(states.missed.map((m) => [m.id, m]));
    const askBoboMsg = tgt?.title ? `Break down my target "${tgt.title}"${tgt.date ? ` (due ${tgt.date})` : ""} into 4 realistic milestones and 3 small daily actions.` : "Help me define a meaningful target and break it down into milestones and daily actions.";

    const allTasks = (state.tasks || []).filter((tk) => !tk.arch);
    const filtered = allTasks.filter((tk) => {
      const todayIt = day.items.find((x) => x.id === tk.id);
      const isMissed = missedMap.has(tk.id);
      if (filter === "today") return !!todayIt && !todayIt.done;
      if (filter === "missed") return isMissed;
      if (filter === "done") return !!todayIt?.done && !todayIt?.skip;
      if (filter === "upcoming") return !todayIt || (tk.due && tk.due > ds);
      return true;
    });

    const fBtn = (id, lbl, count = 0) => `<button type="button" class="p3-fchip${filter === id ? " on" : ""}${id === "missed" && count ? " miss" : ""}" data-fl="${id}">${lbl}${count ? ` <em>${count}</em>` : ""}</button>`;

    root.innerHTML = `
      <header class="ph">
        <h1>Task</h1>
        <button type="button" class="btn sm" data-a="add-act">${ico("plus")}Add action</button>
      </header>

      <div class="p3-grid">
        <div class="p3-col">
          <section class="card p3-target">
            <div class="p3-th">
              <div>
                <small class="eyebrow">ACTIVE TARGET</small>
                <h2>${tgt ? esc(tgt.title) : "No target set yet"}</h2>
                <p class="note" style="margin:4px 0 0">${tgt?.why ? esc(tgt.why) : tgt?.date ? `Due ${esc(tgt.date)}` : "Give your daily effort a destination and date."}</p>
              </div>
              <div class="p3-tbtns">
                ${left !== null ? `<span class="pill ok">${left}d left</span>` : ""}
                <button type="button" class="btn sm o" data-a="ed-tgt">${tgt ? "Edit" : "Set"}</button>
              </div>
            </div>
            ${targets.length > 1 ? `<div class="ob-chips" style="margin-top:12px">${targets.map((t) => `<button type="button" class="ob-chip${t.id === tgt?.id ? " on" : ""}" data-sw-tgt="${esc(t.id)}">${esc(t.title)}</button>`).join("")}</div>` : ""}
            <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn sm o" data-a="new-tgt">${tier === "free" && targets.length >= 1 ? "Add target (Pro)" : "+ New target"}</button>
              <button type="button" class="lnk" data-bobo="${esc(askBoboMsg)}">Break down with BOBO &rarr;</button>
            </div>
          </section>

          <section class="card p3-ms">
            <div class="ch"><h3>Milestones ${road.stops.length ? `<small class="mu">${msDone}/${road.stops.length}</small>` : ""}</h3><button type="button" class="btn sm o" data-a="add-ms">${ico("plus")}Add</button></div>
            ${road.stops.length ? `<div class="p3-mslist">${road.stops.map((st, idx) => `<div class="p3-msrow${st.done ? " done" : ""}"><button type="button" class="t3-chk sm" data-a="tk-ms" data-v="${idx}" aria-pressed="${st.done}" aria-label="${st.done ? "Uncheck" : "Complete"} ${esc(st.t)}">${CHECK_SVG}</button><button type="button" class="p3-mstxt" data-a="ed-ms" data-v="${idx}"><b>${esc(st.t)}</b>${st.s ? `<small>${esc(st.s)}</small>` : ""}</button></div>`).join("")}</div>` : `<p class="note" style="margin:6px 0 0">Turn your target into 3–5 clear checkpoints. Add one above or ask BOBO to draft a plan.</p>`}
          </section>
        </div>

        <div class="p3-col">
          <section class="card p3-acts">
            <div class="ch"><h3>Actions <small class="mu">${allTasks.length}</small></h3><span class="pill">1 action = 1 tick</span></div>
            <div class="p3-filters" role="group" aria-label="Filter actions">
              ${fBtn("all", "All")}
              ${fBtn("today", "Today", day.items.filter((x) => !x.done && !x.skip).length)}
              ${fBtn("upcoming", "Upcoming")}
              ${fBtn("missed", "Missed", states.missed.length)}
              ${fBtn("done", "Completed")}
            </div>
            ${filtered.length ? `
              <div class="p3-actlist">
                ${filtered.map((tk) => {
                  const todayIt = day.items.find((x) => x.id === tk.id);
                  const isDone = !!todayIt?.done && !todayIt?.skip;
                  const isSkip = !!todayIt?.skip;
                  const miss = missedMap.get(tk.id);
                  const daysLbl = (tk.days || []).length === 7 ? "Every day" : (tk.days || []).map((d) => DAY_NAMES[d]).join(" ");
                  const tags = Array.isArray(tk.mots) && tk.mots.length ? tk.mots.map((id) => motMap.get(id)).filter(Boolean) : [];
                  return `
                    <div class="p3-actrow${isDone ? " done" : ""}${miss ? " is-missed" : ""}${isSkip ? " is-skip" : ""}">
                      <button type="button" class="t3-chk sm" data-a="tk-act" data-v="${esc(tk.id)}" aria-pressed="${isDone}" aria-label="Toggle ${esc(tk.name)}">${CHECK_SVG}</button>
                      <button type="button" class="p3-actmeta" data-a="ed-act" data-v="${esc(tk.id)}">
                        <span class="p3-title-line"><b>${esc(tk.name)}</b>${miss ? `<span class="t3-badge-${miss.kind === "overdue" ? "over" : "miss"}">${miss.kind === "overdue" ? "Overdue" : "Missed"}</span>` : isSkip ? `<span class="t3-badge-skip">Skipped</span>` : tk.due && tk.due > ds ? `<span class="t3-badge-up">Due ${esc(tk.due)}</span>` : ""}</span>
                        <small>${tk.at ? esc(tk.at) + " · " : ""}${tk.min || 15} min · ${esc(daysLbl)}${tags.length ? ` · For ${esc(tags.slice(0, 2).join(", "))}` : ""}</small>
                      </button>
                      ${miss ? `<button type="button" class="t3-shrink" data-a="ms-today" data-v="${esc(tk.id)}" data-md="${esc(miss.date)}">Do today</button>` : ""}
                    </div>`;
                }).join("")}
              </div>
            ` : `<p class="note" style="margin:12px 0 4px">${filter === "missed" ? "No missed actions — nice steady rhythm." : "No actions in this view."}</p>`}
          </section>
        </div>
      </div>
    `;
  }

  on(root, "click", (ev) => {
    const fl = ev.target.closest("[data-fl]");
    if (fl) { filter = fl.dataset.fl; render(); return; }
    const sw = ev.target.closest("[data-sw-tgt]");
    if (sw) { xSaveTargets(xTargets(), sw.dataset.swTgt); render(); return; }
    const b = ev.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a, v = b.dataset.v, md = b.dataset.md;
    if (a === "ed-tgt") return openTargetEditor(xActiveTarget(), false);
    if (a === "new-tgt") return openTargetEditor(null, true);
    if (a === "add-ms") return openMilestoneModal(null, -1);
    if (a === "ed-ms") { const r = readRoad(); return openMilestoneModal(r.stops[+v], +v); }
    if (a === "tk-ms") { const r = readRoad(); if (!r.stops[+v]) return; r.stops[+v].done = !r.stops[+v].done; saveRoad(r); buzz(10); if (r.stops[+v].done) xTickSound(); render(); return; }
    if (a === "add-act") return openActionModal(null);
    if (a === "ed-act") { const tk = (getState().tasks || []).find((t) => t.id === v) || xGet("dtask", v); if (tk) openActionModal(tk); return; }
    if (a === "ms-today") { xMoveMissedToToday(md, v); toast("Recovered into today"); render(); return; }
    if (a === "tk-act") {
      const ds = today(), day = dayStatus(getState(), ds), cur = day.items.find((x) => x.id === v);
      const prevTday = xGet("tday", ds), prevSnap = prevTday ? JSON.parse(JSON.stringify(prevTday)) : { id: ds, t: {} };
      const nextDone = !(cur?.done && !cur?.skip);
      xToggleTask(ds, v, nextDone);
      if (nextDone) { xTickSound(); buzz(16); toast("Completed", { label: "Undo", fn: () => { put("tday", prevSnap); render(); } }); }
      else { toast("Unchecked"); }
      render();
    }
  });

  cleanups.push(onSync(() => { if (!document.querySelector("#sheet[open]")) render(); }));
  const onRoad = () => render();
  addEventListener("bc-road", onRoad);
  cleanups.push(() => removeEventListener("bc-road", onRoad));
  render();
  return () => cleanups.forEach((fn) => fn());
}
