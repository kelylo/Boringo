// Boringo V1.001 — Settings (4 Clean Groups)
// Distinct Internal (in-app) vs External (Web Push) notification controls + Tick sound toggle
// Tier order: Free < Pro (Recommended) < Premium (Top). Zero Telegram, zero Gym, zero Gumroad.
import {
  K as xGet,
  Sb as xRem,
  Ub as xList,
  Vb as xPushStatus,
  Wb as xTestDelayed,
  Xb as openAuthSheet,
  Yb as xAuthInfo,
  Zb as xSignOut,
  _b as xInitOneTap,
  ac as openGoogleGuideSheet,
  bc as openAvatarEditor,
  ec as openShareSheet,
  fc as xSharePrefs,
  gc as xSaveSharePrefs,
  hc as syncPublicShareCard,
  b as xId,
  $ as getConsent,
  Aa as confirmBox,
  Ea as pushSupported,
  Fa as pushPerm,
  Ga as pushOn,
  H as getTok,
  Ha as pushOff,
  I as isSignedIn,
  Ia as pushTest,
  L as onSync,
  M as put,
  N as syncNow,
  Na as openPlanSheet,
  O as getPrefs,
  P as getCircle,
  Y as getNudge,
  a as addDays,
  aa as setConsent,
  ba as isAdFree,
  ca as adsEnabled,
  da as BC,
  ea as q,
  fa as qa,
  ga as esc,
  ia as buzz,
  ja as today,
  na as applyLook,
  va as toast,
  ya as openSheet,
  ic as xGetTier,
  lc as xActiveTarget,
  mc as xSaveTargets,
  tc as xSendLocalTest,
} from "./store.js";

export default function mountSettings(root) {
  let cleanups = [];
  const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); cleanups.push(() => el.removeEventListener(ev, fn, opts)); };
  const { g, st } = BC;
  let perm = "off", pMsg = "", gCid = "", meInfo = xAuthInfo(), openSec = null, psLoading = false;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

  const api = async (path, opts = {}) => {
    const tok = getTok();
    const res = await fetch("/api" + path, { method: opts.method || "GET", cache: "no-store", headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) }, body: opts.body ? JSON.stringify(opts.body) : undefined });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error || "Something went wrong. Try again.");
    return d;
  };

  const fmtDate = (ds) => { try { return new Date(ds + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch { return ds; } };
  const field = (id, lbl, val, type = "text", extra = "") => `<label class="l" for="${id}">${lbl}</label><input class="in" id="${id}" type="${type}" value="${esc(val ?? "")}" ${extra}>`;
  const swRow = (id, title, sub, checked) => `<label class="srow"><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span><input type="checkbox" id="${id}"${checked ? " checked" : ""}><i class="tg" aria-hidden="true"></i></label>`;
  const seg = (k, opts, def) => `<div class="seg wide" data-k="${k}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${g(k, def) == v}">${l}</button>`).join("")}</div>`;
  const curAvatar = () => { const av = g("avatar", "") || meInfo?.avatar || xAuthInfo()?.avatar || ""; return /^(https:\/\/|data:image\/(jpeg|png|webp);base64,)/.test(av) ? av : ""; };
  const pavHtml = (name) => { const av = curAvatar(), ini = esc((String(name || "").trim()[0] || "B").toUpperCase()); return av ? `<span class="pav has-img"><img class="avimg" src="${esc(av)}" alt="" referrerpolicy="no-referrer"></span>` : `<span class="pav">${ini}</span>`; };
  const tile = (sec, icon, title, sub, cls = "") => `<button type="button" class="stile${cls ? " " + cls : ""}" data-open="${sec}"><span class="sti">${BC.ico(icon)}</span><span class="stt"><b>${title}</b><small>${sub}</small></span><svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`;

  const tierLabel = (t) => t === "premium" ? "Premium · Deep AI & Unlimited" : t === "pro" ? "Pro · Ad-Free & Pace Radar" : "Free · Core + light ads";

  function render() {
    const pf = getPrefs(), u0 = meInfo || xAuthInfo() || {}, signed = !!(isSignedIn() && (u0.signedIn ?? true));
    const tier = xGetTier(), name = g("name", "") || u0.name || "";
    const themeLbl = { auto: "Automatic", light: "Light", dark: "Dark" }[g("theme", "auto")] || "Automatic";
    const sizeLbl = { s: "Small", m: "Medium", l: "Large" }[g("size", "m")] || "Medium";
    const pushLbl = pushSupported() ? (perm === "on" ? "Device + in-app on" : perm === "denied" ? "In-app on · Device blocked" : "In-app on · Device off") : "In-app on";
    const mCount = (getCircle()?.people || []).length;
    const offDays = Object.keys(pf.rest || {}).filter((d) => d >= today()).sort();
    const tgt = xActiveTarget();

    root.innerHTML = `
      <header class="ph"><h1>Settings</h1></header>

      <section class="acct-card" aria-label="Account profile">
        <div class="acct-top">
          <button type="button" class="pav-btn" data-a="avatar" aria-label="Edit profile photo">${pavHtml(name)}<span class="pav-ed" aria-hidden="true"><svg class="ic" width="12" height="12" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg></span></button>
          <div class="acct-meta">
            <b>${esc(name || (signed ? "Boringo account" : "Guest"))}</b>
            <small>${esc(u0.email || (signed ? "Synced across devices" : "Stored on this device"))}</small>
            <div class="acct-badges">
              <span class="acct-badge tier-${tier}">${tier.toUpperCase()}</span>
              ${u0.hasGoogle ? '<span class="acct-badge">Google</span>' : ""}
              ${u0.hasPassword ? '<span class="acct-badge">Email</span>' : ""}
            </div>
          </div>
          ${signed ? '<button type="button" class="btn sm o" data-open="account">Manage</button>' : '<button type="button" class="btn sm" data-a="auth">Sign in</button>'}
        </div>
        ${BC.canInstall() ? `<div class="acct-inst"><button type="button" class="btn sm wide" data-a="inst">Install Boringo on this device</button></div>` : (isIOS && !(matchMedia("(display-mode:standalone)").matches || navigator.standalone === true) ? `<p class="note" style="margin:10px 0 0;font-size:.82rem">Tip: Tap Share &rarr; <b>Add to Home Screen</b> for full-screen &amp; external alerts.</p>` : "")}
      </section>

      <section class="sgrp"><small class="sgrp-h">Account &amp; Plan</small><div class="stiles">
        ${tile("plan", "bolt", "Plans (Free · Pro · Premium)", tierLabel(tier), tier !== "free" ? "on" : "")}
        ${tile("account", "users", "Account & Sync", signed ? (u0.email || "Google & Email") : "Sign in to sync across devices", signed ? "on" : "")}
      </div></section>

      <section class="sgrp"><small class="sgrp-h">Target, Motivators &amp; Reminders</small><div class="stiles">
        ${tile("profile", "compass", "Target & Rhythm", tgt ? `${esc(tgt.title)}${tgt.date ? " · " + fmtDate(tgt.date) : ""}` : "Set your active target")}
        ${tile("motivators", "flag", "Motivators", mCount ? `${mCount} added · 1 action = 1 tick` : "Add who or what drives you")}
        ${tile("reminders", "bell", "Reminders", pushLbl, perm === "on" ? "on" : "")}
        ${tile("schedule", "calendar", "Rest days", offDays.length ? `${offDays.length} upcoming` : "Weekly free day & breaks")}
      </div></section>

      <section class="sgrp"><small class="sgrp-h">Sharing &amp; Appearance</small><div class="stiles">
        ${tile("share", "share", "Share & Privacy", xSharePrefs().enabled ? "Public card link on" : "Public card link off", xSharePrefs().enabled ? "on" : "")}
        ${tile("look", "moon", "Appearance", `${themeLbl} · ${sizeLbl} text`)}
      </div></section>

      <section class="sgrp"><small class="sgrp-h">Data, Ads &amp; About</small><div class="stiles">
        ${tile("data", "gear", "Backup & Privacy", "Export, restore, or delete data")}
        ${adsEnabled() && !isAdFree() ? tile("ads", "info", "Ads & Privacy", ({ p: "Interest-based (Free plan)", n: "General ads only (Free plan)" }[getConsent()] || "Manage preference")) : ""}
        ${tile("about", "info", "About Boringo", "V1.001, Founder Story, Privacy, Terms")}
      </div></section>
    `;
    if (openSec) openSection(openSec, true);
  }

  const TITLES = { account: "Account & Sync", profile: "Target & Rhythm", motivators: "Motivators", schedule: "Rest days", reminders: "Reminders", look: "Appearance", data: "Backup & Privacy", share: "Share & Privacy", about: "About Boringo", ads: "Ads & Privacy" };

  function bodyFor(sec) {
    const pf = getPrefs(), u0 = meInfo || xAuthInfo() || {}, signed = !!(isSignedIn() && (u0.signedIn ?? true));
    const offDays = Object.keys(pf.rest || {}).filter((d) => d >= today()).sort();

    if (sec === "account") {
      if (!signed) return `<p class="note" style="margin-top:0">Sign in once to sync your targets, actions, motivators, and photo across all your devices.</p><div class="row"><button type="button" class="btn wide" data-a="auth">Log in or sign up</button></div>`;
      return `<div class="srows">
        <div class="srow"><span><b>Profile photo</b><small>${curAvatar() ? "Circular photo set" : "Using initials"}</small></span><button type="button" class="btn sm o" data-a="avatar">Edit</button></div>
        <div class="srow"><span><b>Google</b><small>${u0.hasGoogle ? "Connected" : "Not linked"}</small></span>${u0.hasGoogle ? '<span class="pill ok">On</span>' : gCid ? '<button type="button" class="btn sm o" data-a="glink">Link</button>' : '<span class="pill">Unavailable</span>'}</div>
        <div class="srow"><span><b>Email &amp; password</b><small>${u0.email ? esc(u0.email) : "No email added"}</small></span><button type="button" class="btn sm o" data-a="pwedit">${u0.hasPassword ? "Change" : "Set"}</button></div>
      </div><div class="row" style="margin-top:12px"><button type="button" class="btn sm o danger" data-a="signout">Sign out</button></div>`;
    }
    if (sec === "profile") {
      const tgt = xActiveTarget() || { title: "", why: "", date: "", start: today() };
      return `${field("f-name", "Your name", g("name", ""), "text", 'autocomplete="given-name" maxlength="40"')}
      <h4>Active target</h4>
      ${field("f-dlabel", "Target title", tgt.title, "text", 'maxlength="60"')}
      <label class="l" for="f-goal">Why it matters</label><textarea class="in" id="f-goal" rows="2" maxlength="160" placeholder="Who or what this commitment is for">${esc(tgt.why || "")}</textarea>
      <div class="g2"><div>${field("f-start", "Start", tgt.start || today(), "date")}</div><div>${field("f-date", "Target date", tgt.date || "", "date")}</div></div>
      <h4>Daily rhythm</h4><div class="rhythm-grid"><label>Wake-up<input class="in tm" type="time" id="ctx-wake" value="${esc(xGet("prefs", "context")?.wake_time || "")}"></label><label>Sleep<input class="in tm" type="time" id="ctx-sleep" value="${esc(xGet("prefs", "context")?.sleep_time || "")}"></label></div>`;
    }
    if (sec === "motivators") {
      const list = getCircle()?.people || [];
      return list.length ? `<div class="mot-chips">${list.map((a) => `<span class="mot-chip"><b>${esc(a.name)}</b>${a.what ? `<small>${esc(a.what)}</small>` : ""}</span>`).join("")}</div><p class="note">1 action = 1 tick, automatically crediting all linked motivators.</p><div class="row"><a class="btn wide" href="/progress">Manage in Progress</a></div>` : `<p class="note" style="margin-top:0">No motivators yet. Add someone or something meaningful to dedicate your daily actions to.</p><div class="row"><a class="btn wide" href="/progress">Add a motivator</a></div>`;
    }
    if (sec === "schedule") {
      return `<h4 style="margin-top:0">Weekly free day</h4>
      <div class="chiprow wrap">${["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => `<button type="button" data-a="wfree" data-v="${i}" aria-pressed="${pf.free === i}">${d}</button>`).join("")}<button type="button" data-a="wfree" data-v="-1" aria-pressed="${pf.free === -1}">None</button></div>
      <h4>Days off</h4><p class="note" style="margin:0 0 8px">Travel, illness, or rest. Days off never count as missed.</p>
      <div class="qpick">${[["Today", 0, 0], ["Tomorrow", 1, 1], ["Next 3 days", 0, 2], ["Next 7 days", 0, 6]].map(([l, a, b]) => `<button type="button" data-a="restq" data-v="${a}|${b}">${l}</button>`).join("")}</div>
      <div class="g2"><div>${field("rf", "From", "", "date")}</div><div>${field("rt", "To", "", "date")}</div></div>
      <div class="row"><button type="button" class="btn sm" data-a="rest">Save days off</button>${offDays.length ? `<button type="button" class="btn sm o" data-a="restclr">Clear ${offDays.length}</button>` : ""}</div>
      ${offDays.length ? `<p class="note">${offDays.slice(0, 8).map(fmtDate).join(" · ")}</p>` : ""}`;
    }
    if (sec === "reminders") {
      const n = getNudge(pf), r = pf.remind || {};
      return `<h4 style="margin-top:0">Internal alerts (in-app)</h4>
      <div class="chans"><div class="chan"><span class="sti">${BC.ico("bell")}</span><span><b>Inside Boringo</b><small>Always active — shows in the bell &amp; as live banners.</small></span><button type="button" class="btn sm o" data-a="inapptest">Test</button></div></div>
      <h4>External device alerts (Web Push)</h4>
      <div class="chans">${pushSupported() ? (perm === "denied" ? `<div class="chan"><span class="sti">${BC.ico("bell")}</span><span><b>This device</b><small>Blocked in browser settings. Enable Notifications in site permissions.</small></span></div>` : `<label class="chan"><span class="sti">${BC.ico("bell")}</span><span><b>This device</b><small>${perm === "on" ? "Enabled · works when Boringo is closed" : "Off · tap to enable"}</small></span><input type="checkbox" id="pson"${perm === "on" ? " checked" : ""}><i class="tg" aria-hidden="true"></i></label>`) : `<div class="chan"><span class="sti">${BC.ico("bell")}</span><span><b>This device</b><small>${isIOS ? "On iPhone/iPad: Share → Add to Home Screen first to unlock Web Push." : "Not supported in this browser."}</small></span></div>`}</div>
      ${pMsg ? `<p class="rmsg ${pMsg.startsWith("✓") ? "ok" : "warn"}">${esc(pMsg)}</p>` : ""}
      <h4>Timing</h4>
      <div class="srows">
        ${[["am", "Morning anchor", "What today holds"], ["pm", "Evening check-in", "Only if actions remain"]].map(([k, t, s]) => `<label class="srow" for="r-${k}"><span><b>${t}</b><small>${s}</small></span><input class="in tm" type="time" id="r-${k}at" value="${esc(xRem()[k + "At"])}"><input type="checkbox" id="r-${k}"${xRem()[k] !== false ? " checked" : ""}><i class="tg" aria-hidden="true"></i></label>`).join("")}
        ${swRow("r-tasks", "Timed actions", "When scheduled time arrives", r.tasks !== false && n.tasks)}
        ${swRow("r-due", "Deadlines", "Day before and target date", r.due !== false && n.due !== false)}
        ${swRow("r-miss", "Missed yesterday", "Gentle never-miss-twice return nudge", n.miss)}
        ${swRow("r-weekly", "Weekly summary", "On your free day", xRem().weekly !== false)}
        <label class="srow qh" for="r-q"><span><b>Quiet hours</b><small>Pause alerts while resting</small></span><input class="in tm" type="time" id="r-qf" value="${esc(xRem().qf)}"><input class="in tm" type="time" id="r-qt" value="${esc(xRem().qt)}"><input type="checkbox" id="r-q"${xRem().qon ? " checked" : ""}><i class="tg" aria-hidden="true"></i></label>
      </div>
      <h4>Custom reminders</h4>
      <div class="remlist">${xList("reminder").filter((rm) => !rm.arch && rm.title).map((rm) => `<div class="remrow"><span><b>${esc(rm.title)}</b><small>${esc(rm.at)} · ${rm.on ? fmtDate(rm.on) : "Every day"}</small></span><button type="button" class="ib sm" data-a="rmdel" data-v="${esc(rm.id)}" aria-label="Delete reminder">&times;</button></div>`).join("") || '<p class="note" style="margin:2px 0">No custom reminders yet.</p>'}</div>
      <div class="remadd"><input class="in full" id="rm-title" maxlength="80" placeholder="Reminder title"><input class="in" id="rm-date" type="date" value="${today()}"><input class="in tm" id="rm-time" type="time" value="09:00"><select class="in" id="rm-rep"><option value="once">One time</option><option value="daily">Every day</option></select><button class="btn sm" type="button" data-a="rmadd">Add</button></div>
      <div class="row" style="flex-wrap:wrap;gap:8px">${perm === "on" ? '<button type="button" class="btn sm o" data-a="ptest">Send device test</button><button type="button" class="btn sm" data-a="ptestd">Test in 30s (closed app)</button>' : ""}<button type="button" class="lnk" data-a="rdef">Reset times</button></div>`;
    }
    if (sec === "share") {
      const sp = xSharePrefs(), url = sp.slug && sp.enabled ? `${location.origin}/s/${sp.slug}` : "", curMsg = sp.customMsg || sp.presets[sp.preset].text;
      const fmtOpts = Object.values(sp.formats).map((f) => `<option value="${f.id}"${sp.fmt === f.id ? " selected" : ""}>${esc(f.title)}</option>`).join("");
      return `<p class="note" style="margin-top:0">Share your consistency on your terms. Private tasks, motivators, and BOBO chats are never shared.</p>
      <div class="row" style="gap:8px;margin-bottom:14px"><button type="button" class="btn" data-a="shopen" style="flex:1">Share progress</button>${url ? `<a class="btn o" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Preview</a>` : `<button type="button" class="btn o" disabled>Preview</button>`}</div>
      <div class="sh-set-togs">
        <label class="sh-set-sw"><input type="checkbox" id="sh-set-pub"${sp.enabled ? " checked" : ""}><span><b>Public sharing link</b><small>Allow anyone with your link to view your card.</small></span></label>
        <label class="sh-set-sw"><input type="checkbox" id="sh-set-av"${sp.showPhoto ? " checked" : ""}><span><b>Show profile photo</b><small>When off, your card uses the Boringo icon.</small></span></label>
      </div>
      ${url ? `<div class="sh-linkbox"><code>${esc(url.replace(/^https?:\/\//, ""))}</code><button type="button" class="btn o sm" data-a="shcopy">Copy</button></div>` : ""}
      <label class="l" for="sh-set-fmt">Default social format</label><select class="in" id="sh-set-fmt">${fmtOpts}</select>
      <label class="l" for="sh-set-msg">Sharing message</label><textarea class="in" id="sh-set-msg" rows="3" maxlength="360">${esc(curMsg)}</textarea>
      <div class="row end" style="margin-top:10px"><button type="button" class="btn sm" data-a="shsavemsg">Save message</button></div>`;
    }
    if (sec === "look") {
      return `<label class="l">Theme</label>${seg("theme", [["auto", "Automatic"], ["light", "Light"], ["dark", "Dark"]], "auto")}<label class="l">Text size</label>${seg("size", [["s", "Small"], ["m", "Medium"], ["l", "Large"]], "m")}<label class="l">Tick click sound</label>${seg("sound", [["on", "On"], ["off", "Off"]], "on")}<label class="l">Two-finger zoom</label>${seg("zoom", [["off", "Off"], ["on", "On"]], "off")}`;
    }
    if (sec === "data") {
      return `<div class="srows">
        <button type="button" class="srow" data-a="ex"><span><b>Save a backup</b><small>Download a JSON copy of all your records</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></button>
        <label class="srow"><span><b>Restore backup</b><small>Load a previously saved JSON backup</small></span><input type="file" id="im" accept="application/json" hidden><svg class="ic" viewBox="0 0 24 24"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg></label>
        ${getTok() ? '<button type="button" class="srow danger" data-a="wipe"><span><b>Delete my account</b><small>Permanently remove all saved cloud records</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : ""}
        <button type="button" class="srow danger" data-a="reset"><span><b>Reset this device</b><small>${signed ? "Your signed-in account stays safe" : "Clears local data on this device"}</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg></button>
      </div>`;
    }
    if (sec === "ads") {
      const c = getConsent();
      return `<p class="note" style="margin-top:0">Free users see one calm, clearly labelled sponsored card near the bottom of Today and Progress — never inside onboarding, Plan, ticking, or BOBO. Upgrade to Pro or Premium to go ad-free.</p>
      <div class="srows">${[["p", "Ads matched to broad interests", "Supports free access"], ["n", "General ads only", "Non-personalized"]].map(([v, t, s]) => `<button type="button" class="srow" data-a="adc" data-v="${v}"><span><b>${t}</b><small>${s}</small></span>${c === v ? '<svg class="ic" viewBox="0 0 24 24" style="color:var(--ok)"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' : ""}</button>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn wide" data-open="plan">Explore Pro &amp; Premium</button></div>`;
    }
    return `<div class="about">${BC.face("happy", "lg")}<b>Boringo V1.001</b><small>Show up for what matters.</small></div>
    <div class="srows">
      <a class="srow" href="/about.html"><span><b>Founder Story &amp; About</b><small>Why Boringo exists</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <a class="srow" href="/pricing.html"><span><b>Pricing</b><small>Free, Pro, Premium &amp; ebooks</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <a class="srow" href="/brand.html"><span><b>Visual Identity</b><small>Colors, typography &amp; mascot moods</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <a class="srow" href="/privacy.html"><span><b>Privacy Policy</b><small>Data, ads &amp; account deletion</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <a class="srow" href="/terms.html"><span><b>Terms of Service</b><small>Rules, billing &amp; ownership</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <a class="srow" href="/refund.html"><span><b>Refund Policy</b><small>14-day refunds &amp; cancellation</small></span><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></a>
      <button type="button" class="srow" data-a="replay"><span><b>Replay welcome</b><small>Walk through onboarding again (keeps your data)</small></span></button>
    </div>`;
  }

  function openSection(sec, refreshOnly = false) {
    const dlg = document.getElementById("sheet");
    if (refreshOnly && (!dlg?.open || dlg.dataset.sec !== sec)) { dlg?.open || (openSec = null); return; }
    if (refreshOnly && dlg.contains(document.activeElement) && document.activeElement.matches("input:not([type=checkbox]),textarea")) return;
    openSec = sec;
    const s = openSheet(TITLES[sec] || "Settings", bodyFor(sec), handleClick);
    s.dataset.sec = sec; s.onchange = handleChange; s.oninput = handleInput;
    s.addEventListener("close", () => { if (s.dataset.sec === sec) { openSec = null; history.replaceState(null, "", location.pathname); } }, { once: true });
    if (!refreshOnly) history.replaceState(null, "", "#" + sec);
  }

  const patchPrefs = (fn) => { const p = getPrefs(); put("prefs", { ...p, id: "prefs", ...fn(p) }); };
  function saveReminders() {
    const ck = (id) => q("#" + id)?.checked;
    const ld = q("#r-lead")?.value || "0";
    const lead = ld === "15o" || ld === "15b" ? 15 : ld === "30b" ? 30 : 0;
    patchPrefs((p) => ({
      remind: { ...(p.remind || {}), off: false, am: ck("r-am"), amAt: q("#r-amat")?.value || "08:00", pm: ck("r-pm"), pmAt: q("#r-pmat")?.value || "20:30", tasks: ck("r-tasks"), due: ck("r-due"), weekly: ck("r-weekly"), qon: ck("r-q"), qf: q("#r-qf")?.value || "22:30", qt: q("#r-qt")?.value || "07:00", chan: "push", lead, atTime: ld !== "15o" },
      nudge: { ...getNudge(p), tasks: ck("r-tasks"), due: ck("r-due"), miss: ck("r-miss") },
    }));
  }

  function handleChange(ev) {
    const id = ev.target.id;
    if (id === "sh-set-pub") { const on = ev.target.checked; xSaveSharePrefs({ enabled: on }); syncPublicShareCard(null, { enabled: on, showPhoto: xSharePrefs().showPhoto, includeOg: on }).then(() => openSection("share", true)).catch(() => toast("Could not update public link.")); render(); return; }
    if (id === "sh-set-av") { const on = ev.target.checked; xSaveSharePrefs({ showPhoto: on }); syncPublicShareCard(null, { enabled: xSharePrefs().enabled, showPhoto: on, includeOg: true }).then(() => openSection("share", true)).catch(() => {}); return; }
    if (id === "sh-set-fmt") { xSaveSharePrefs({ fmt: ev.target.value }); buzz(6); return; }
    if (id?.startsWith("ctx-")) { const prev = xGet("prefs", "context") || {}; const key = { "ctx-wake": "wake_time", "ctx-sleep": "sleep_time" }[id]; if (key) { put("prefs", { ...prev, id: "context", [key]: ev.target.value }); buzz(6); } return; }
    if (id?.startsWith("r-")) { saveReminders(); buzz(6); return; }
    if (id === "pson") {
      (async () => {
        pMsg = "";
        try { ev.target.checked ? (await pushOn(), pMsg = "✓ Device alerts enabled.") : await pushOff(); }
        catch (err) { pMsg = err?.skipped ? "" : err?.denied ? "Blocked in browser settings. Allow Notifications in site settings." : err.message; }
        perm = await pushPerm(); render();
      })(); return;
    }
    if (id === "im") {
      const f = ev.target.files[0]; if (!f) return;
      if (f.size > 5 * 1024 * 1024) { ev.target.value = ""; return toast("That backup file is too large."); }
      f.text().then(async (txt) => {
        try {
          const d = JSON.parse(txt); if (!d || typeof d !== "object") throw new Error("bad"); ev.target.value = "";
          if (!await confirmBox({ title: "Restore backup?", text: "Data on this device will be replaced with this backup.", ok: "Restore", danger: true })) return;
          if (d.bc1) localStorage.setItem("bc1", JSON.stringify(d.bc1));
          if (d.bc2) localStorage.setItem("bc2", JSON.stringify(d.bc2));
          location.reload();
        } catch { toast("That file isn’t a valid backup."); }
      });
    }
  }

  function handleInput(ev) {
    const id = ev.target.id;
    if (id === "f-name") { st("name", ev.target.value); BC.prof(); return; }
    if (["f-dlabel", "f-goal", "f-start", "f-date"].includes(id)) {
      const cur = xActiveTarget() || { id: "main", title: "", why: "", start: today(), date: "", active: true };
      const next = { ...cur, title: q("#f-dlabel")?.value ?? cur.title, why: q("#f-goal")?.value ?? cur.why, start: q("#f-start")?.value || cur.start, date: q("#f-date")?.value ?? cur.date };
      clearTimeout(window.__pt); window.__pt = setTimeout(() => { xSaveTargets([next], next.id); render(); }, 450);
    }
  }

  const clearLocal = () => { try { Object.keys(localStorage).filter((k) => /^bc/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch {} location.replace("/"); };

  async function handleClick(ev) {
    const segBtn = ev.target.closest(".seg[data-k] button");
    if (segBtn) {
      const k = segBtn.parentNode.dataset.k; st(k, segBtn.dataset.v);
      if (k === "theme" || k === "size") { st("pat", Date.now()); applyLook(); }
      BC.ap?.(); qa("button", segBtn.parentNode).forEach((b) => b.setAttribute("aria-pressed", b === segBtn));
      buzz(6); render(); return;
    }
    const open = ev.target.closest("[data-open]");
    if (open) return open.dataset.open === "plan" ? openPlanSheet() : openSection(open.dataset.open);
    const b = ev.target.closest("[data-a]"); if (!b) return;
    const a = b.dataset.a, v = b.dataset.v;
    if (a === "shopen") return openShareSheet();
    if (a === "shcopy") { const sp = xSharePrefs(), url = sp.slug && sp.enabled ? `${location.origin}/s/${sp.slug}` : ""; if (!url) return; try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { toast(url); } return; }
    if (a === "shsavemsg") { xSaveSharePrefs({ customMsg: q("#sh-set-msg")?.value || "" }); toast("Message saved"); openSection("share", true); return; }
    if (a === "auth") return openAuthSheet({ onDone: () => { meInfo = xAuthInfo(); loadMeta(); render(); } });
    if (a === "glink") return openGoogleGuideSheet({ googleClientId: gCid, allowLink: true, onDone: () => { meInfo = xAuthInfo(); loadMeta(); render(); } });
    if (a === "pwedit") return openAuthSheet({ mode: "reset", onDone: () => { meInfo = xAuthInfo(); loadMeta(); render(); } });
    if (a === "avatar") return openAvatarEditor(() => { meInfo = xAuthInfo(); BC.prof(); render(); });
    if (a === "signout") { if (!await confirmBox({ title: "Sign out?", text: "Your account stays safe for when you sign back in.", ok: "Sign out" })) return; await xSignOut(true); meInfo = null; loadMeta(); toast("Signed out"); return; }
    if (a === "wfree") { patchPrefs(() => ({ free: +v })); buzz(6); toast("Free day saved"); openSection("schedule"); return; }
    if (a === "restq") { const [f, t] = v.split("|").map(Number), o = { ...(getPrefs().rest || {}) }; for (let d = addDays(today(), f), i = 0; d <= addDays(today(), t) && i < 60; d = addDays(d, 1), i++) o[d] = 1; st("off", o); patchPrefs(() => ({ rest: o })); toast("Rest days saved"); render(); return; }
    if (a === "rest") { const f = q("#rf").value, t = q("#rt").value || f; if (!f || t < f) return toast("Pick a start date"); const o = { ...(getPrefs().rest || {}) }; for (let d = f, i = 0; d <= t && i < 120; d = addDays(d, 1), i++) o[d] = 1; st("off", o); patchPrefs(() => ({ rest: o })); toast("Rest days saved"); render(); return; }
    if (a === "restclr") { const o = {}; for (const d in getPrefs().rest || {}) if (d < today()) o[d] = 1; st("off", o); patchPrefs(() => ({ rest: o })); render(); return; }
    if (a === "rdef") { patchPrefs((p) => ({ remind: { am: true, amAt: "08:00", pm: true, pmAt: "20:30", tasks: true, due: true, chan: "push" }, nudge: { ...getNudge(p), tasks: true, due: true, miss: true } })); toast("Default times restored"); openSection("reminders"); return; }
    if (a === "inapptest") { await xSendLocalTest("inapp"); pMsg = "✓ Internal alert shown!"; render(); return; }
    if (a === "ptest") {
      try { const r = await pushTest(); pMsg = r.ok ? "✓ Device test alert sent!" : "Could not deliver via server — testing locally."; if (!r.ok) await xSendLocalTest("both"); }
      catch { await xSendLocalTest("both"); pMsg = "✓ Local test alert triggered."; }
      render(); return;
    }
    if (a === "ptestd") { try { await xTestDelayed(30, "push"); pMsg = "✓ Closed-app alert scheduled for ~30s."; } catch { pMsg = "Could not schedule test alert."; } render(); return; }
    if (a === "rmadd") { const ttl = (q("#rm-title")?.value || "").trim(), tm = q("#rm-time")?.value || "09:00", dt = q("#rm-date")?.value || today(), rep = q("#rm-rep")?.value || "once"; if (!ttl) return toast("Type a reminder title"); put("reminder", { id: "r" + xId(), title: ttl, at: tm, ...(rep === "daily" ? { days: [0, 1, 2, 3, 4, 5, 6], from: today() } : { days: [], on: dt, from: dt }), lead_min: 0, note: "", arch: false, c: Date.now() }); buzz(8); toast("Reminder added"); openSection("reminders"); return; }
    if (a === "rmdel") { const rm = xGet("reminder", v); if (rm) { put("reminder", { ...rm, arch: true }); toast("Reminder removed"); openSection("reminders"); } return; }
    if (a === "inst") return BC.install();
    if (a === "adc") { setConsent(v); buzz(6); toast("Saved"); render(); return; }
    if (a === "ex") { const o = { bc1: BC.data(), bc2: JSON.parse(localStorage.getItem("bc2") || "null"), at: new Date().toISOString() }, l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: "application/json" })); l.download = `boringo-backup-${today()}.json`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4e3); return; }
    if (a === "replay") { try { localStorage.removeItem("bc_onb"); } catch {} document.getElementById("sheet")?.close(); location.replace("/"); return; }
    if (a === "wipe") { if (!await confirmBox({ title: "Delete your account?", text: "All your saved cloud records are permanently deleted.", ok: "Delete everything", danger: true })) return; try { await api("/account/delete", { method: "POST", body: { confirm: "delete" } }); } catch (e) { return toast(e.message); } return clearLocal(); }
    if (a === "reset") { if (await confirmBox({ title: "Reset this device?", text: "Clears data stored on this device.", ok: "Reset", danger: true })) clearLocal(); }
  }

  async function loadMeta() {
    try { const hl = await api("/health"); gCid = hl.googleClientId || ""; } catch {}
    if (getTok()) { try { const mm = await api("/me"); meInfo = mm; localStorage.setItem("bc_user", JSON.stringify(mm)); if (mm.avatar && !g("avatar", "")) { st("avatar", mm.avatar); BC.prof(); } } catch {} }
    if (gCid && !isSignedIn()) xInitOneTap(gCid, () => { meInfo = xAuthInfo(); loadMeta(); render(); }, { prompt: true });
    if (!psLoading && getTok()) { psLoading = true; xPushStatus().then(() => { psLoading = false; }).catch(() => { psLoading = false; }); }
    render();
  }

  on(root, "click", handleClick); on(root, "change", handleChange); on(root, "input", handleInput);
  cleanups.push(onSync(() => { if (!document.activeElement?.matches("input:not([type=checkbox]),textarea")) render(); }));
  applyLook(); render(); loadMeta(); pushPerm().then((p) => { perm = p; render(); });
  const h = location.hash.slice(1);
  if (h === "plan") setTimeout(() => openPlanSheet(), 80);
  else if (TITLES[h]) setTimeout(() => openSection(h), 80);
  if (new URLSearchParams(location.search).get("upgraded")) { toast("Welcome! Your plan is being activated."); syncNow?.(); }
  return () => cleanups.forEach((fn) => fn());
}
