// Boringo v3.0 — Progress Screen (Zero Gym/Strength clutter)
// Target pacing -> Consistency rhythm & month dots -> "Who you showed up for" motivators (inline editor)
// -> 6-month trend -> 30-sec Weekly Reflection -> Primary Share Progress card -> Free-only AdSense.
import { a as pal, e as areaChart } from "./charts.js";
import {
  Aa as confirmBox,
  B as monthKey,
  C as prevMonth,
  Ca as refreshShell,
  D as nextMonth,
  E as monthLabel,
  F as monthStats,
  L as onSync,
  M as put,
  Oa as mountAd,
  P as getCircle,
  Q as getState,
  b as xId,
  da as BC,
  ec as openShareSheet,
  ga as esc,
  ia as buzz,
  ja as today,
  lc as xActiveTarget,
  va as toast,
} from "./store.js";

function daysLeft(ds) {
  if (!ds) return null;
  const end = new Date(ds + "T23:59:59");
  return isNaN(end) ? null : Math.max(0, Math.ceil((end - new Date()) / 864e5));
}

export default function mountProgress(root) {
  let cleanups = [];
  const on = (el, ev, fn) => { el.addEventListener(ev, fn); cleanups.push(() => el.removeEventListener(ev, fn)); };
  let curMonth = monthKey(today());
  let ad = null;
  let saveTimer = null;

  function render() {
    const state = getState();
    const ds = today();
    const st = monthStats(state, curMonth, ds);
    const tgt = xActiveTarget();
    const left = tgt?.date ? daysLeft(tgt.date) : null;
    const isThisMonth = curMonth === monthKey(ds);
    const list = getCircle().people || [];
    const refl = BC.g("refl", {});
    const wkKey = ds.slice(0, 7) + "-w" + Math.ceil(+ds.slice(8) / 7);

    // 6-month spark series
    const hist = [];
    for (let i = 0, mk = monthKey(ds); i < 6; i++, mk = prevMonth(mk)) {
      const m = monthStats(state, mk, ds);
      if (!m.empty) hist.unshift(m);
    }

    const cal = st.calendar || [];
    const pad = cal.length ? new Date(st.first + "T12:00:00Z").getUTCDay() : 0;
    const mName = monthLabel(curMonth).split(" ")[0].slice(0, 3);
    const calHtml = `<div class="mcal sm">${["S", "M", "T", "W", "T", "F", "S"].map((x) => `<em>${x}</em>`).join("")}${"<i class='x'></i>".repeat(pad)}${cal.map((d) => {
      const cls = d.future ? "fut" : d.pre ? "pre" : d.rest ? "rest" : !d.all ? "free" : d.done >= d.all ? "full" : d.done > 0 ? "on" : "miss";
      const lv = d.all ? Math.min(4, Math.ceil((d.done / d.all) * 4)) : 0;
      return d.future || d.pre ? `<i class="${cls}">${+d.date.slice(8)}</i>` : `<button type="button" class="${cls}" style="--lv:${lv}" title="${+d.date.slice(8)} ${mName}: ${d.done}/${d.all}" aria-label="${+d.date.slice(8)} ${mName}, ${d.done} of ${d.all}">${+d.date.slice(8)}</button>`;
    }).join("")}</div>`;

    const motStats = (st.people || []).filter((p) => p.need || p.done);
    const paceLabel = (st.days.rate ?? 0) >= 75 ? "On pace" : (st.days.rate ?? 0) >= 45 ? "Building rhythm" : "Fresh start";

    root.innerHTML = `
      <header class="ph">
        <h1>Progress</h1>
        <div class="row" style="margin:0;gap:8px">
          <button type="button" class="btn sm" data-share-streak="1">${BC.ico("share")}Share progress</button>
        </div>
      </header>

      <div class="pr3-grid">
        <div class="pr3-col">
          <article class="card pr3-hero">
            <div class="pr3-top">
              <div>
                <small class="eyebrow">${tgt ? esc(tgt.title) : "CONSISTENCY"}</small>
                <h2>${st.days.rate ?? 0}% showed up</h2>
                <p class="note" style="margin:4px 0 0">${left !== null ? `${left} days left · ` : ""}${paceLabel} · ${st.days.active} active days in ${monthLabel(curMonth)}</p>
              </div>
              <span class="pill ok">${paceLabel}</span>
            </div>
            <div class="pr3-stats">
              <div><b>${st.days.best || 0}</b><small>Best streak</small></div>
              <div><b>${st.tasks.ticks || 0}</b><small>Actions done</small></div>
              <div><b>${st.days.doubles || 0}</b><small>Missed twice</small></div>
            </div>
          </article>

          <article class="card">
            <div class="igm" style="margin-bottom:10px">
              <button type="button" class="ib" data-a="pm" aria-label="Previous month">&lsaquo;</button>
              <b>${monthLabel(curMonth)}</b>
              <button type="button" class="ib" data-a="nm" aria-label="Next month"${isThisMonth ? " disabled" : ""}>&rsaquo;</button>
            </div>
            ${st.empty ? `<p class="note" style="text-align:center;margin:14px 0">Nothing ticked in ${monthLabel(curMonth)} yet. Every completed action builds your record here.</p>` : calHtml}
          </article>

          ${hist.length > 1 ? `
            <article class="card">
              <div class="ch"><h3>Consistency trend</h3><small class="mu">Last ${hist.length} months</small></div>
              ${areaChart([{ v: hist.map((m) => m.ticks.rate ?? 0), c: "var(--c2)" }], hist.map((m) => monthLabel(m.month).slice(0, 3)), [], { h: 140, label: "Monthly completion", unit: "% done" })}
            </article>
          ` : ""}
        </div>

        <div class="pr3-col">
          <article class="card">
            <div class="ch"><h3>Who you showed up for</h3><small class="mu">${list.length} added</small></div>
            ${motStats.length ? `
              <div class="pr3-mots">
                ${motStats.map((m, i) => `
                  <div class="pr3-mrow">
                    <span class="pr3-mname"><i class="igdot" style="background:${pal(i)}"></i>${esc(m.name)}</span>
                    <div class="t3-bar sm"><i style="width:${m.rate ?? 0}%;background:${pal(i)}"></i></div>
                    <b>${m.done}</b>
                  </div>
                `).join("")}
              </div>
            ` : `<p class="note" style="margin:0 0 12px">Add someone or something meaningful below — 1 action credits all linked motivators without duplicate ticks.</p>`}
            <form id="motadd" autocomplete="off" class="pr3-madd">
              <div class="mot-add-row">
                <input class="in" id="mnm" maxlength="40" placeholder="Add a motivator (person, goal, promise)" required aria-label="Motivator name">
                <button type="submit" class="btn sm">Add</button>
              </div>
              <input class="in mot-what" id="mwh" maxlength="160" placeholder="Why it matters (optional)" aria-label="Why it matters">
            </form>
            ${list.length ? `
              <div class="mot-list" style="margin-top:12px">
                ${list.map((p) => `
                  <div class="mot-row" data-pid="${esc(p.id)}">
                    <span class="mot-av" aria-hidden="true">${esc((p.name || "?").trim()[0].toUpperCase())}</span>
                    <div class="mot-fields">
                      <input class="in mot-name" data-f="name" value="${esc(p.name)}" maxlength="40" aria-label="Motivator name">
                      <input class="in mot-note" data-f="what" value="${esc(p.what || "")}" maxlength="160" placeholder="Optional note" aria-label="Note">
                    </div>
                    <button type="button" class="ib sm mot-del" data-a="delp" data-v="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">${BC.ico("trash")}</button>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          </article>

          <article class="card">
            <h3 style="margin:0 0 6px">Weekly check-in</h3>
            <p class="note" style="margin:0 0 8px">30 seconds: what helped you show up this week?</p>
            <textarea class="in" id="pr-refl" rows="2" maxlength="300" placeholder="Write one honest sentence...">${esc(refl[wkKey] || "")}</textarea>
            <div class="row" style="margin-top:8px;justify-content:flex-end">
              <button type="button" class="btn sm o" data-a="saverefl">Save note</button>
            </div>
          </article>
        </div>
      </div>
    `;

    if (!ad) ad = mountAd("progress");
    ad?.show?.(true);
  }

  on(root, "click", async (ev) => {
    if (ev.target.closest("[data-share-streak]")) { openShareSheet(); return; }
    const b = ev.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === "pm") { curMonth = prevMonth(curMonth); render(); return; }
    if (a === "nm" && curMonth < monthKey(today())) { curMonth = nextMonth(curMonth); render(); return; }
    if (a === "saverefl") {
      const txt = root.querySelector("#pr-refl")?.value.trim().slice(0, 300) || "";
      const ds = today();
      const wkKey = ds.slice(0, 7) + "-w" + Math.ceil(+ds.slice(8) / 7);
      const next = { ...BC.g("refl", {}), [wkKey]: txt };
      BC.st("refl", next);
      buzz(8);
      toast("Reflection saved");
      return;
    }
    if (a === "delp") {
      const cur = getCircle().people || [];
      const target = cur.find((p) => p.id === v);
      if (!target) return;
      if (!await confirmBox({ title: "Remove motivator?", text: `“${target.name}” will be removed. Your completed action history stays safe.`, ok: "Remove", danger: true })) return;
      const prev = cur.slice();
      put("circle", { id: "circle", people: cur.filter((p) => p.id !== v) });
      buzz(8);
      toast(`Removed ${target.name}`, { label: "Undo", fn: () => { put("circle", { id: "circle", people: prev }); render(); } });
      render();
    }
  });

  on(root, "submit", (ev) => {
    if (ev.target.id !== "motadd") return;
    ev.preventDefault();
    const cur = getCircle().people || [];
    if (cur.length >= 24) return toast("Up to 24 motivators");
    const nm = root.querySelector("#mnm")?.value.trim().slice(0, 40) || "";
    const wh = root.querySelector("#mwh")?.value.trim().slice(0, 160) || "";
    if (!nm) return;
    put("circle", { id: "circle", people: [...cur, { id: "p" + xId(), name: nm, what: wh }] });
    buzz(10);
    toast(`Added ${nm}`);
    render();
  });

  on(root, "input", (ev) => {
    const row = ev.target.closest?.(".mot-row");
    if (!row) return;
    const pid = row.dataset.pid, fld = ev.target.dataset.f;
    if (!pid || !fld) return;
    const val = ev.target.value;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const cur = getCircle().people || [];
      put("circle", { id: "circle", people: cur.map((p) => p.id === pid ? { ...p, [fld]: fld === "name" ? val.trim().slice(0, 40) : val.trim().slice(0, 160) } : p).filter((p) => p.name) });
    }, 450);
  });

  cleanups.push(onSync(() => {
    if (!document.querySelector("#sheet[open]") && !document.activeElement?.closest?.("#motadd,.mot-row,#pr-refl")) render();
  }));
  render();
  refreshShell?.();
  return () => cleanups.forEach((fn) => fn());
}
