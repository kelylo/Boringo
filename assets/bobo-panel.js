// The BOBO conversation panel with Gemini Snap & Plan (multimodal) and Gemini Transcribe 1 (voice + smart editing).
import { da as BC, H as token, K as item, M as put, N as sync, Q as state, z as day, a as addDays, ja as today, va as toast, ga as esc, ka as mood, ia as buzz, Tb as device, cc as askPerm, b as xId, ta as tickItems, j as normCircle, P as getCircle } from "./store.js";
const $ = (s, r = box) => r.querySelector(s), I = {
  menu: '<path d="M4 7h16M4 12h11M4 17h7"/>',
  newchat: '<path d="M21 11.5a8.5 8.5 0 01-12.3 7.6L4 20l1-4.5A8.5 8.5 0 1121 11.5z"/><path d="M12 8.5v6M9 11.5h6"/>',
  plan: '<path d="M9 5h6M9 3.5h6a1 1 0 011 1V6H8V4.5a1 1 0 011-1z"/><rect x="5" y="5" width="14" height="16" rx="2.5"/><path d="M9 11h6M9 15h4"/>',
  hist: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor" stroke="none"/>',
  cam: '<path d="M4 8.5A2 2 0 016 6.5h2l1.4-2h5.2l1.4 2h2a2 2 0 012 2v8.5a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><circle cx="12" cy="12.5" r="3.2"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', bin: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  cal: '<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M16 2.5v4M8 2.5v4M3.5 9.5h17"/>',
  gym: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  spark: '<path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>',
}, ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`,
  store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} return null; };
let box, back, conv = store("bc_bobo") || "", title = "", msgs = [], view = "chat", ready = null, busy = false, abortCtl = null, list = null, loaded = false, rec = null, mrec = null, mstream = null, mchunks = [], transcribing = false, attached = null, modePlan = false, modeSearch = false, wide = matchMedia("(min-width:860px)"), pendingSay = "", statusText = "Ready", editIdx = -1, editDraft = "";
const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function api(path, body, signal) {
  let r;
  try { r = await fetch("/api/bobo" + path, { method: body ? "POST" : "GET", cache: "no-store", signal, headers: { "content-type": "application/json", authorization: "Bearer " + token() }, body: body ? JSON.stringify(body) : undefined }); }
  catch (err) { if (err?.name === "AbortError") throw Object.assign(new Error("Stopped."), { abort: 1 }); throw Object.assign(new Error(navigator.onLine ? "We couldn\u2019t reach BOBO right now. Try again." : "You\u2019re offline."), { net: 1 }); }
  if (path === "/chat" && r.ok) return r;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Something went wrong. Try again."), { code: j.code, status: r.status });
  return j;
}
// ── Offline BOBO intelligence & natural conversational variety ──
let offIdx = 0;
const OFF_SAVE_KEY = "bc_bobo_local";
const saveLocalMsgs = () => {
  try {
    const clean = msgs.filter((m) => m.status !== "run").slice(-40).map((m) => ({
      role: m.role, text: m.text, at: m.at, rid: m.rid, status: m.status, local: m.local,
      ...(m.acts?.length ? { acts: m.acts } : {}), ...(m.img ? { img: 1 } : {}),
    }));
    localStorage.setItem(OFF_SAVE_KEY, JSON.stringify(clean));
  } catch {}
};
const loadLocalMsgs = () => {
  try { const a = JSON.parse(localStorage.getItem(OFF_SAVE_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; }
};
const pickOff = (arr) => arr[offIdx++ % arr.length];
const OFF_EXTERNAL = [
  "I can handle your targets and daily actions right now. For external research, an internet connection would help.",
  "I can give you a general explanation now, or we can explore the subject in more detail when you\u2019re connected.",
  "I can help with the basics here. For a more detailed answer, connect to the internet.",
  "I can keep your tasks, workouts, and progress moving right here \u2014 once you\u2019re back online, ask again and I\u2019ll look into that properly.",
];
const OFF_PHOTO = [
  "I need an internet connection to read photos. You can type the tasks out here and I\u2019ll add them right away, or share the photo once you\u2019re connected.",
  "Photo scanning isn\u2019t available offline \u2014 tell me what\u2019s on the list and I\u2019ll save it to your day right now.",
];
const parseTimeOff = (txt) => {
  const m24 = /\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/i.exec(txt);
  if (m24) return `${String(+m24[1]).padStart(2, "0")}:${m24[2]}`;
  const m12 = /\b(?:at\s+)?(1[0-2]|0?[1-9])\s*(am|pm)\b/i.exec(txt);
  if (m12) {
    let h = +m12[1] % 12;
    if (m12[2].toLowerCase() === "pm") h += 12;
    return `${String(h).padStart(2, "0")}:00`;
  }
  return "";
};
const parseMinOff = (txt) => {
  const m = /\b(\d{1,3})\s*(?:m|min|mins|minutes?)\b/i.exec(txt);
  if (m) return Math.max(5, Math.min(240, +m[1]));
  const hr = /\b(\d{1,2})\s*(?:h|hr|hrs|hours?)\b/i.exec(txt);
  if (hr) return Math.max(15, Math.min(240, +hr[1] * 60));
  return 20;
};
const fuzzyOff = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const squashOff = (s) => fuzzyOff(s).replace(/([a-z])\1+/g, "$1");
const rawStartsSlash = (s) => /^\s*\//.test(String(s || ""));
const firstNameOff = (s) => {
  let n = String(s?.prefs?.profile?.name || "").trim();
  if (!n) try { n = JSON.parse(localStorage.getItem("bc_user") || "null")?.name || ""; } catch {}
  if (!n || n === "This device") return "";
  return String(n).trim().split(/\s+/)[0].slice(0, 24);
};
const weekStatsOff = (s, t) => {
  let active = 0, sum = 0, planned = 0;
  for (let i = 6; i >= 0; i--) {
    const dq = day(s, addDays(t, -i));
    if (dq.rest || !dq.all) continue;
    planned++;
    const p = Math.round((dq.done / dq.all) * 100);
    sum += p;
    if (p > 0) active++;
  }
  return { active, pct: planned ? Math.round(sum / planned) : 0, planned };
};
const todayPulseOff = (s, t) => {
  const q = day(s, t);
  if (q.rest) return "Today is a rest day.";
  if (!q.all) return "Nothing is planned yet today \u2014 tell me one small win and I\u2019ll add it.";
  const left = q.items.filter((x) => !x.done);
  if (!left.length) return `All ${q.items.length} planned item${q.items.length === 1 ? "" : "s"} done today!`;
  const next = left.find((x) => x.at) || left[0];
  return `${left.length} of ${q.items.length} left today${next ? ` (next: **${next.title}**${next.at ? ` at ${next.at}` : ""})` : ""}.`;
};
const formatDayListOff = (s, ds, lbl) => {
  const dq = day(s, ds);
  if (dq.rest) return `${lbl} is a rest day \u2014 nothing is due.`;
  if (!dq.items.length) return `Nothing is planned for ${lbl.toLowerCase()} yet. Try **"Add Walk 15m ${lbl === "Tomorrow" ? "tomorrow" : "today"} at 08:00"** and I\u2019ll save it.`;
  const open = dq.items.filter((x) => !x.done);
  const rows = dq.items.slice(0, 14).map((x) => `- ${x.done ? "\u2713 " : ""}${x.k === "g" ? "[Workout] " : ""}**${x.title}**${x.at ? ` \xB7 ${x.at}` : ""}${x.task?.min ? ` (${x.task.min}m)` : ""}`);
  const head = open.length ? `**${lbl}** (${open.length} left of ${dq.items.length}):` : `Everything planned for ${lbl.toLowerCase()} is done (${dq.items.length}/${dq.items.length}):`;
  return `${head}\n${rows.join("\n")}`;
};
const formatExListOff = (s, t) => {
  const dq = day(s, t);
  const lib = (s.ex || []).filter((x) => !x.arch && x.name);
  if (!dq.plan.length && !lib.length) return "You haven\u2019t added any exercises yet. Try **\u201CAdd squats to my exercises\u201D** and I\u2019ll save it right away.";
  const lines = [];
  if (dq.plan.length) {
    lines.push("**Today\u2019s workout:**");
    for (const p of dq.plan.slice(0, 12)) {
      const done = dq.items.some((x) => x.k === "g" && x.id === p.ex.id && x.done);
      lines.push(`- ${done ? "\u2713 " : ""}**${p.ex.name}**${p.ex.sets ? ` (${p.ex.sets}\xD7${p.ex.reps || "10"})` : ""}`);
    }
  }
  const rest = lib.filter((ex) => !dq.plan.some((p) => p.ex.id === ex.id));
  if (rest.length) {
    lines.push(dq.plan.length ? "\n**Other saved exercises:**" : "**Your exercise library:**");
    for (const ex of rest.slice(0, 12)) lines.push(`- **${ex.name}**${ex.sets ? ` (${ex.sets}\xD7${ex.reps || "10"})` : ""}`);
  }
  return lines.join("\n");
};
const formatProgressOff = (s, t) => {
  const mdInfo = mood(s), wk = weekStatsOff(s, t), q = day(s, t), c = getCircle();
  const pct = q.all ? Math.round((q.done / q.all) * 100) : 0;
  const motLine = c.people.length ? `**Motivators:** ${c.people.map((p) => p.name).join(", ")}` : "**Motivators:** none added yet (add one anytime in Progress).";
  return `**Streak:** ${mdInfo.sk} day${mdInfo.sk === 1 ? "" : "s"}\n**Today:** ${pct}% done (${q.done}/${q.all || 0})\n**This week:** ${wk.pct}% \xB7 ${wk.active}/7 active day${wk.active === 1 ? "" : "s"}\n${motLine}`;
};
const helpTextOff = (offline = !navigator.onLine) => [
  "**Here\u2019s what I can do right here:**",
  "- **Tasks:** add, edit, move, complete, or delete tasks",
  "- **Milestones & Plan:** break big targets into doable daily actions",
  "- **Progress:** check your streak, today\u2019s plan, or weekly stats",
  "- **Motivators:** add or list who you show up for",
  "",
  "**Quick commands:** `/today` \xB7 `/tasks` \xB7 `/add` \xB7 `/done` \xB7 `/gym` \xB7 `/streak` \xB7 `/week` \xB7 `/motivators` \xB7 `/rest` \xB7 `/help`",
  ...(offline ? ["", "You\u2019re offline right now, so everything local works instantly. For web research, photo scanning, or deep planning, reconnect and ask again."] : []),
].join("\n");
const ensureGdayWith = (t, exIds) => {
  const cur = item("gday", t) || { id: t, p: [], t: {} };
  const nextP = [...new Set([...(cur.p || []), ...exIds])];
  const obj = { ...cur, id: t, p: nextP };
  put("gday", obj);
  return obj;
};
const addTaskLocal = (nameRaw, ds, at, min, s, t) => {
  const cleanName = String(nameRaw || "")
    .replace(/\b(?:at\s+)?(?:[01]?\d|2[0-3]):[0-5]\d\b/gi, "")
    .replace(/\b(?:at\s+)?(?:1[0-2]|0?[1-9])\s*(?:am|pm)\b/gi, "")
    .replace(/\b(?:for\s+)?\d{1,3}\s*(?:m|min|mins|minutes?|h|hr|hrs|hours?)\b/gi, "")
    .replace(/\b(?:today|tomorrow|on my list|to my tasks|to tasks|for me|please)\b/gi, "")
    .replace(/\s+\b(?:for|at|by|on|in)\b\s*$/gi, "")
    .replace(/^[\s,.:-]+|[\s,.:-]+$/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 80);
  if (cleanName.length < 2) return { text: "Tell me what you want to add \u2014 e.g. **\u201CAdd Read 20m tomorrow at 08:00\u201D**.", acts: [], changed: false };
  const dup = s.tasks.find((x) => !x.arch && fuzzyOff(x.name) === fuzzyOff(cleanName) && (x.on === ds || (!x.on && ds === t)));
  if (dup) return { text: `**${dup.name}** is already on your list for ${ds === t ? "today" : "tomorrow"}.`, acts: [], changed: false };
  const id = xId();
  const name = cleanName[0].toUpperCase() + cleanName.slice(1);
  put("dtask", { id, name, min, ...(at ? { at } : {}), on: ds, from: ds, days: [], c: Date.now() });
  const when = ds === t ? "today" : "tomorrow";
  return {
    text: `Added **${name}** for ${when}${at ? ` at ${at}` : ""} (${min} min).`,
    acts: [{ id: rid(), state: "ok", label: `Added ${name}`, href: "/tasks" }],
    changed: true,
  };
};
const completeLocal = (rawQuery, s, t, markDone = true) => {
  const q = day(s, t);
  const isWk = /\b(workout|gym|training|exercise|exersize|excersise|wrkout)\b/i.test(rawQuery);
  const cleaned = fuzzyOff(rawQuery.replace(/\b(mark|tick|check off|check|undo|uncheck|as|done|complete|completed|finished|finish|my|the|today'?s?|task|taks|off|please|an|a|exercise|exersize|excersise|workout|wrkout|gym)\b/gi, " "));
  // 1) Try matching today's planned items (tasks & workout exercises)
  let hits = [];
  if (cleaned) {
    hits = q.items.filter((x) => {
      const ft = fuzzyOff(x.title);
      return ft === cleaned || ft.includes(cleaned) || cleaned.includes(ft);
    });
  } else if (isWk) {
    hits = q.items.filter((x) => x.k === "g");
    if (!hits.length && (s.ex || []).some((e) => !e.arch)) {
      const firstEx = (s.ex || []).filter((e) => !e.arch).slice(0, 1);
      ensureGdayWith(t, firstEx.map((e) => e.id));
      hits = day(state(), t).items.filter((x) => x.k === "g" && firstEx.some((e) => e.id === x.id));
    }
  } else {
    const open = q.items.filter((x) => (markDone ? !x.done : x.done));
    if (open.length === 1) hits = open;
    else if (open.length > 1) {
      return { text: `Which one would you like to ${markDone ? "tick off" : "undo"}?\n${open.slice(0, 8).map((x) => `- **${x.title}**`).join("\n")}`, acts: [], changed: false };
    }
  }
  // 2) If user named an exercise from the library not yet placed in today's gday, place & tick it!
  if (!hits.length && cleaned) {
    const exHit = (s.ex || []).find((ex) => {
      if (ex.arch || !ex.name) return false;
      const fn = fuzzyOff(ex.name);
      return fn === cleaned || fn.includes(cleaned) || cleaned.includes(fn);
    });
    if (exHit) {
      ensureGdayWith(t, [exHit.id]);
      const nq = day(state(), t);
      tickItems(t, "g", exHit.id, nq.targetIds, markDone);
      return {
        text: markDone ? `Marked **${exHit.name}** complete for today.` : `Unmarked **${exHit.name}**.`,
        acts: [{ id: rid(), state: "ok", label: `${markDone ? "Done" : "Undone"}: ${exHit.name}`, href: "/" }],
        changed: true,
      };
    }
    const taskHit = (s.tasks || []).find((tk) => {
      if (tk.arch || !tk.name) return false;
      const fn = fuzzyOff(tk.name);
      return fn === cleaned || fn.includes(cleaned) || cleaned.includes(fn);
    });
    if (taskHit) {
      const targetDs = taskHit.on || t;
      const tq = day(state(), targetDs);
      tickItems(targetDs, "t", taskHit.id, tq.targetIds, markDone);
      return {
        text: markDone ? `Ticked off **${taskHit.name}**.` : `Reopened **${taskHit.name}**.`,
        acts: [{ id: rid(), state: "ok", label: `${markDone ? "Done" : "Reopened"}: ${taskHit.name}`, href: "/tasks" }],
        changed: true,
      };
    }
    return { text: `I couldn\u2019t find **${cleaned}** in your tasks or exercises yet. Want me to add it?`, acts: [], changed: false };
  }
  if (!hits.length) return { text: "Nothing is planned yet today. Say **\u201CAdd Walk 15m\u201D** to get started.", acts: [], changed: false };
  const changedNames = [];
  for (const x of hits) {
    if (x.done !== markDone) {
      tickItems(t, x.k, x.id, q.targetIds, markDone);
      changedNames.push(x.title);
    }
  }
  if (changedNames.length) {
    const left = day(state(), t).items.filter((x) => !x.done).length;
    const onlyGym = hits.every((x) => x.k === "g");
    return {
      text: markDone
        ? `Ticked off **${changedNames.join(", ")}**.${left ? ` ${left} left today.` : " Everything planned today is done."}`
        : `Reopened **${changedNames.join(", ")}**.`,
      acts: [{ id: rid(), state: "ok", label: `${markDone ? "Done" : "Undone"}: ${changedNames.slice(0, 3).join(", ")}`, href: onlyGym ? "/gym" : "/" }],
      changed: true,
    };
  }
  return { text: `**${hits[0].title}** is already ${markDone ? "ticked off" : "open"} for today.`, acts: [], changed: false };
};
function offlineReply(text, imgPayload, modeOpts) {
  const raw = String(text || "").trim(), low = raw.toLowerCase(), sq = squashOff(raw), fz = fuzzyOff(raw);
  const s = state(), t = today(), q = day(s, t), nm = firstNameOff(s);
  const hiName = nm ? `, ${nm}` : "";
  if (imgPayload) return { text: pickOff(OFF_PHOTO), acts: [], changed: false };
  if (modeOpts?.search) return { text: pickOff(OFF_EXTERNAL), acts: [], changed: false };

  // 0. Telegram-style slash commands (work identically offline)
  if (raw.startsWith("/")) {
    const m = /^\/([a-z_]+)(?:@[a-z0-9_]+)?(?:\s+([\s\S]*))?$/i.exec(raw);
    const cmd = (m?.[1] || "").toLowerCase(), arg = (m?.[2] || "").trim();
    if (cmd === "start" || cmd === "help" || cmd === "menu") return { text: helpTextOff(), acts: [], changed: false };
    if (cmd === "today" || cmd === "tasks" || cmd === "list" || cmd === "schedule") return { text: formatDayListOff(s, /\btomorrow\b/i.test(arg) ? addDays(t, 1) : t, /\btomorrow\b/i.test(arg) ? "Tomorrow" : "Today"), acts: [], changed: false };
    if (cmd === "add") {
      if (!arg) return { text: "Send `/add <task> [time] [min] [tomorrow]` \u2014 e.g. `/add Stretch 15m 08:00`.", acts: [], changed: false };
      return addTaskLocal(arg, /\btomorrow\b/i.test(arg) ? addDays(t, 1) : t, parseTimeOff(arg), parseMinOff(arg), s, t);
    }
    if (cmd === "done" || cmd === "tick" || cmd === "complete") return completeLocal(arg, s, t, true);
    if (cmd === "undo") return completeLocal(arg, s, t, false);
    if (cmd === "gym" || cmd === "workout" || cmd === "exercises") return { text: formatExListOff(s, t), acts: [], changed: false };
    if (cmd === "streak" || cmd === "week" || cmd === "progress" || cmd === "stats") return { text: formatProgressOff(s, t), acts: [], changed: false };
    if (cmd === "motivators" || cmd === "why") {
      const c = getCircle();
      return { text: c.people.length ? `**Your motivators:**\n${c.people.map((p) => `- **${p.name}**`).join("\n")}` : "No motivators added yet. Try **\u201CAdd motivator Mom\u201D** anytime.", acts: [], changed: false };
    }
    if (cmd === "rest") {
      const pf = item("prefs", "prefs") || { id: "prefs" };
      const rm = { ...(pf.rest || {}) };
      const was = !!rm[t];
      if (was) delete rm[t]; else rm[t] = 1;
      put("prefs", { ...pf, id: "prefs", rest: rm });
      return { text: was ? "Rest day removed \u2014 today\u2019s plan is back on." : "Marked today as a rest day. Recharge without guilt.", acts: [{ id: rid(), state: "ok", label: was ? "Back to active day" : "Rest day set", href: "/" }], changed: true };
    }
  }

  // 1. Conversational greetings, time-of-day, check-ins, thanks & goodbyes (with typo/slang tolerance)
  if (/^(hi|hey|helo|hello|hlo|hy|yo|sup|hiya|heya|hola|salut|bonjour|wassup|whatsup|greetings)(\s+(bobo|there|buddy|friend|bro|man|mate))?$/.test(sq)) {
    const pulse = todayPulseOff(s, t);
    return {
      text: pickOff([
        `Hey${hiName}! ${pulse}`,
        `Hi${hiName}! Ready when you are. ${pulse}`,
        `Hello${hiName}! What can I help you get done right now? ${pulse}`,
      ]),
      acts: [], changed: false,
    };
  }
  if (/^(good\s*morning|gm|mornin|morning)(\s+bobo)?$/.test(fz)) {
    return { text: pickOff([`Good morning${hiName}! ${todayPulseOff(s, t)}`, `Morning${hiName}. Start with one small win today. ${todayPulseOff(s, t)}`]), acts: [], changed: false };
  }
  if (/^(good\s*afternoon|afternoon)(\s+bobo)?$/.test(fz)) {
    return { text: `Good afternoon${hiName}! ${todayPulseOff(s, t)}`, acts: [], changed: false };
  }
  if (/^(good\s*evening|evening)(\s+bobo)?$/.test(fz)) {
    return { text: `Good evening${hiName}! ${todayPulseOff(s, t)}`, acts: [], changed: false };
  }
  if (/^(good\s*night|gn|nite|night)(\s+bobo)?$/.test(fz)) {
    const left = q.items.filter((x) => !x.done).length;
    return { text: left ? `Good night${hiName}. Rest well \u2014 we\u2019ll pick up fresh tomorrow.` : `Good night${hiName}! Strong finish today. Rest well.`, acts: [], changed: false };
  }
  if (/^(how are you|how r u|how are u|hru|how you doing|how is it going|how s it going|whats up|what s up)/.test(fz)) {
    return { text: pickOff([`Doing great${hiName}, ready to help! ${todayPulseOff(s, t)}`, `Steady and ready${hiName}! How are you feeling about today? ${todayPulseOff(s, t)}`]), acts: [], changed: false };
  }
  if (/^(thank|thanks|thx|tnx|ty|appreciate|cheers|grateful)/.test(sq)) {
    return { text: pickOff([`Anytime${hiName}!`, `You\u2019re welcome${hiName}. One small step at a time.`, `Happy to help${hiName}!`]), acts: [], changed: false };
  }
  if (/^(bye|goodbye|see you|cya|later|take care)/.test(sq)) {
    return { text: pickOff([`See you soon${hiName}! Keep showing up.`, `Take care${hiName} \u2014 I\u2019m right here whenever you need me.`]), acts: [], changed: false };
  }
  if (/^(ok|okay|k|cool|nice|great|awesome|got it|sounds good)$/.test(sq)) {
    return { text: pickOff(["Sounds good! Just tell me when you want to add or tick something.", "Ready whenever you are."]), acts: [], changed: false };
  }

  // 2. Help, capabilities & Atomic Habits consistency coaching
  if (/\b(what can you do|wat can u do|wht can you do|help me with boringo|how does boringo work|help|commands|what do you do|features)\b/i.test(fz)) {
    return { text: helpTextOff(), acts: [], changed: false };
  }
  if (/\b(build consist|stay consist|be consist|consistancy|consistency|atomic habits?|how to start|motivation|motivat|keep going|tips|advice)\b/i.test(raw)) {
    const sk = mood(s).sk;
    return {
      text: [
        `**Building consistency${sk > 0 ? ` (keep your ${sk}-day streak going)` : ""}:**`,
        "- **Start tiny:** shrink one task until it takes under 2 minutes.",
        "- **Never miss twice:** if you miss a day, do one small win the very next day.",
        "- **Tie it to why:** add a personal motivator so effort feels meaningful.",
        "- **Anchor it:** pair a new habit right after something you already do.",
        "",
        "Want to pick one small task for today?",
      ].join("\n"),
      acts: [], changed: false,
    };
  }
  if (/\b(what should i do|what next|whats next|next task|where should i start)\b/i.test(fz)) {
    const open = q.items.filter((x) => !x.done);
    if (!open.length) return { text: q.all ? "You finished everything planned for today! Want to add one small task for tomorrow?" : "Nothing is planned yet today. Pick one 2-minute win \u2014 e.g. **\u201CAdd Stretch 5m\u201D**.", acts: [], changed: false };
    const nx = open.find((x) => x.at) || open[0];
    return { text: `Start small with **${nx.title}**${nx.at ? ` (${nx.at})` : ""}. ${open.length > 1 ? `${open.length - 1} more waiting after that.` : "It\u2019s your last item today!"}`, acts: [], changed: false };
  }

  // 3. Add individual motivator (flat, zero groups)
  const mMot = /^(?:add (?:a )?motivator|new motivator|dedicate (?:to|my work to)|i'?m doing this for)\s*:?\s+(.+)$/i.exec(raw);
  if (mMot) {
    const name = mMot[1].replace(/[.!?]+$/, "").trim().slice(0, 40);
    if (name) {
      const c = getCircle();
      if (c.people.some((p) => fuzzyOff(p.name) === fuzzyOff(name))) return { text: `**${name}** is already in your motivators.`, acts: [], changed: false };
      put("circle", normCircle({ id: "circle", people: [...c.people, { id: xId(), name, what: "" }] }));
      return { text: `Added **${name}** to your motivators.`, acts: [{ id: rid(), state: "ok", label: `Added ${name}`, href: "/progress#people" }], changed: true };
    }
  }

  // 4. Add exercise to Gym library (and optionally today's workout)
  const mExAdd = /^(?:add (?:the )?(?:exercise|exersize|excersise|workout)|new exercise)\s*:?\s+(.+?)(?:\s+(?:to|in)\s+(?:my\s+)?(?:gym|exercises?|exersizes?|workout|library))?$/i.exec(raw)
    || /^(?:add)\s+(.+?)\s+(?:to|into)\s+(?:my\s+)?(?:gym(?:\s+exercises?)?|exercises?|exersizes?|workout(?:\s+plan|\s+library)?)$/i.exec(raw);
  if (mExAdd) {
    const exName = mExAdd[1].replace(/[.!?]+$/, "").trim().slice(0, 48);
    if (exName.length >= 2) {
      const nice = exName[0].toUpperCase() + exName.slice(1);
      let ex = (s.ex || []).find((x) => !x.arch && fuzzyOff(x.name) === fuzzyOff(nice));
      if (!ex) {
        const id = xId();
        ex = { id, name: nice, sets: 3, reps: "10", place: "both", o: (s.ex || []).length };
        put("ex", ex);
      }
      if (/\btoday\b|\bworkout\b/i.test(raw)) ensureGdayWith(t, [ex.id]);
      return {
        text: `Added **${ex.name}** to your exercises${/\btoday\b|\bworkout\b/i.test(raw) ? " and today\u2019s workout" : ""}.`,
        acts: [{ id: rid(), state: "ok", label: `Added ${ex.name}`, href: "/" }],
        changed: true,
      };
    }
  }

  // 5. Organize / plan today's workout from existing exercise library
  if (/\b(organize|organise|plan|set up|setup|arrange)\s+(?:my\s+)?(?:exercises?|exersizes?|workout|gym)\b/i.test(raw)) {
    const lib = (s.ex || []).filter((x) => !x.arch && x.name);
    if (!lib.length) return { text: "Your exercise library is empty right now. Try **\u201CAdd Squats to my exercises\u201D** and I\u2019ll build today\u2019s plan from what you add.", acts: [], changed: false };
    const pick = lib.slice(0, 4);
    ensureGdayWith(t, pick.map((x) => x.id));
    return {
      text: `Organized today\u2019s workout (${pick.length} exercise${pick.length === 1 ? "" : "s"}):\n${pick.map((x) => `- **${x.name}** (${x.sets || 3}\xD7${x.reps || "10"})`).join("\n")}`,
      acts: [{ id: rid(), state: "ok", label: "Workout organized", href: "/" }],
      changed: true,
    };
  }

  // 6. Edit / rename / reschedule existing task
  const mRen = /^(?:rename|change|edit)(?:\s+task)?\s+["'\u201C]?(.+?)["'\u201D]?\s+to\s+["'\u201C]?(.+?)["'\u201D]?$/i.exec(raw);
  if (mRen) {
    const oldQ = fuzzyOff(mRen[1]), newVal = mRen[2].trim();
    const target = (s.tasks || []).find((x) => !x.arch && (fuzzyOff(x.name) === oldQ || fuzzyOff(x.name).includes(oldQ)));
    if (target) {
      const tm = parseTimeOff(newVal);
      const hasMin = /\b\d{1,3}\s*(?:m|min|mins|minutes?|h|hr|hrs|hours?)\b/i.test(newVal);
      const isDateOnly = /^(today|tomorrow)$/i.test(newVal.replace(/[.!?]+$/, "").trim());
      if (isDateOnly) {
        const ds = /tomorrow/i.test(newVal) ? addDays(t, 1) : t;
        put("dtask", { ...target, on: ds, from: ds });
        return { text: `Moved **${target.name}** to ${ds === t ? "today" : "tomorrow"}.`, acts: [{ id: rid(), state: "ok", label: `Moved ${target.name}`, href: "/tasks" }], changed: true };
      }
      if (tm && newVal.replace(/\s+/g, "").length <= 7) {
        put("dtask", { ...target, at: tm });
        return { text: `Updated **${target.name}** to **${tm}**.`, acts: [{ id: rid(), state: "ok", label: `Updated ${target.name}`, href: "/tasks" }], changed: true };
      }
      if (hasMin && newVal.length <= 10) {
        const mm = parseMinOff(newVal);
        put("dtask", { ...target, min: mm });
        return { text: `Updated **${target.name}** to **${mm} min**.`, acts: [{ id: rid(), state: "ok", label: `Updated ${target.name}`, href: "/tasks" }], changed: true };
      }
      const nextName = newVal.replace(/[.!?]+$/, "").slice(0, 60);
      put("dtask", { ...target, name: nextName });
      return { text: `Renamed **${target.name}** to **${nextName}**.`, acts: [{ id: rid(), state: "ok", label: `Renamed to ${nextName}`, href: "/tasks" }], changed: true };
    }
  }
  const mMove = /^(?:move|reschedule)\s+["'\u201C]?(.+?)["'\u201D]?\s+to\s+(today|tomorrow|(?:\d{1,2}(?::\d{2}|\s*(?:am|pm))))$/i.exec(raw);
  if (mMove) {
    const oldQ = fuzzyOff(mMove[1]), dest = mMove[2].trim();
    const target = (s.tasks || []).find((x) => !x.arch && (fuzzyOff(x.name) === oldQ || fuzzyOff(x.name).includes(oldQ)));
    if (target) {
      if (/tomorrow/i.test(dest)) {
        const ds = addDays(t, 1);
        put("dtask", { ...target, on: ds, from: ds });
        return { text: `Moved **${target.name}** to tomorrow.`, acts: [{ id: rid(), state: "ok", label: `Moved ${target.name}`, href: "/tasks" }], changed: true };
      }
      if (/today/i.test(dest)) {
        put("dtask", { ...target, on: t, from: t });
        return { text: `Moved **${target.name}** to today.`, acts: [{ id: rid(), state: "ok", label: `Moved ${target.name}`, href: "/tasks" }], changed: true };
      }
      const tm = parseTimeOff(dest);
      if (tm) {
        put("dtask", { ...target, at: tm });
        return { text: `Moved **${target.name}** to **${tm}**.`, acts: [{ id: rid(), state: "ok", label: `Moved ${target.name}`, href: "/tasks" }], changed: true };
      }
    }
  }

  // 7. Delete / remove task
  const mDel = /^(?:delete|remove)(?:\s+task)?\s+["'\u201C]?(.+?)["'\u201D]?$/i.exec(raw);
  if (mDel) {
    const dq = fuzzyOff(mDel[1]);
    const target = (s.tasks || []).find((x) => !x.arch && (fuzzyOff(x.name) === dq || fuzzyOff(x.name).includes(dq)));
    if (target) {
      put("dtask", { ...target, arch: true });
      return { text: `Removed **${target.name}**.`, acts: [{ id: rid(), state: "ok", label: `Removed ${target.name}`, href: "/tasks" }], changed: true };
    }
  }

  // 8. Complete / undo task or exercise
  if (/\b(undo|uncheck|reopen)\b/i.test(raw) && !/^(what|which|show|list)\b/i.test(raw)) {
    return completeLocal(raw, s, t, false);
  }
  if (/\b(mark|tick|check off|done|complete|completed|finished|finish)\b/i.test(raw) && !/^(what|which|show|list|how|is|are|did)\b/i.test(raw)) {
    return completeLocal(raw, s, t, true);
  }

  // 9. Add a task locally
  const mAdd = /^(?:add (?:a )?task|create (?:a )?task|new task|add|create|remind me to|i need to|schedule|put)\s*:?\s+(.+)$/i.exec(raw);
  if (mAdd) {
    return addTaskLocal(mAdd[1], /\btomorrow\b/i.test(raw) ? addDays(t, 1) : t, parseTimeOff(raw), parseMinOff(raw), s, t);
  }

  // 10. View exercises / workout
  if (/\b(exercises?|exersizes?|excersises?|workouts?|wrkouts?|gym)\b/i.test(raw)) {
    return { text: formatExListOff(s, t), acts: [], changed: false };
  }

  // 11. View progress / streak / motivators
  if (/\b(streak|progress|week|stats?|how am i|motivators?|people)\b/i.test(raw)) {
    return { text: formatProgressOff(s, t), acts: [], changed: false };
  }

  // 12. View today / tomorrow / tasks / schedule
  if (/\b(today|tomorrow|next|left|unfinished|schedule|plan|tasks|taks|tsks|list|todo|to-do)\b/i.test(raw)) {
    const isTom = /\btomorrow\b/i.test(raw);
    return { text: formatDayListOff(s, isTom ? addDays(t, 1) : t, isTom ? "Tomorrow" : "Today"), acts: [], changed: false };
  }

  // 13. External research / general web requests (varied natural offline personality)
  const isExternal = /\b(search|research|look up|google|latest|news|weather|price|article|sources?|study guide|what is|who is|why does|how does|explain)\b/i.test(raw);
  if (isExternal) return { text: pickOff(OFF_EXTERNAL), acts: [], changed: false };

  return { text: pickOff(OFF_EXTERNAL), acts: [], changed: false };
}
// ── Text ──
const BAD_EXT = /\.(exe|msi|apk|bat|cmd|scr|vbs|ps1|sh|dmg|pkg|iso|jar|hta|com|pif|lnk|dll)$/i;
const SHORT_HOSTS = new Set(["bit.ly", "tinyurl.com", "t.co", "rb.gy", "cutt.ly", "is.gd", "ow.ly", "shorturl.at"]);
const isSafeUrl = (raw) => {
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "https:" || u.username || u.password) return false;
    const h = u.hostname.toLowerCase();
    if (!h || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(":") || h.includes("xn--") || SHORT_HOSTS.has(h) || BAD_EXT.test(u.pathname)) return false;
    return true;
  } catch { return false; }
};
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^\*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (_, label, url) => isSafeUrl(url) ? `<a href="${url}" target="_blank" rel="noopener noreferrer nofollow">${label}</a>` : label);
function md(t) {
  let out = "", l = "", tbl = [], inCode = false, code = [];
  const endL = () => { if (l) { out += `</${l}>`; l = ""; } };
  const endT = () => {
    if (!tbl.length) return;
    const rows = tbl.filter((r) => !/^\s*\|?[\s:\-|]+\|?\s*$/.test(r)).map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim())));
    if (rows.length) out += `<div class="bbtbl"><table><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead>${rows.length > 1 ? `<tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>` : ""}</table></div>`;
    tbl = [];
  };
  for (const p of String(t).split("\n")) {
    if (/^\s*```/.test(p)) {
      endL(); endT();
      if (inCode) { out += `<pre><code>${esc(code.join("\n"))}</code></pre>`; code = []; inCode = false; }
      else inCode = true;
      continue;
    }
    if (inCode) { code.push(p); continue; }
    if (/^\s*\|.+\|\s*$/.test(p)) { endL(); tbl.push(p); continue; }
    endT();
    const h = /^(#{1,4})\s+(.*)/.exec(p);
    if (h) { endL(); out += `<${h[1].length <= 2 ? "h3" : "h4"}>${inline(h[2])}</${h[1].length <= 2 ? "h3" : "h4"}>`; continue; }
    const bq = /^\s*>\s?(.*)/.exec(p);
    if (bq) { endL(); out += `<blockquote>${inline(bq[1])}</blockquote>`; continue; }
    const b = /^\s*[-*\u2022]\s+(.*)/.exec(p), n = /^\s*\d+[.)]\s+(.*)/.exec(p);
    if (b || n) { const k = b ? "ul" : "ol"; l !== k && (endL(), (out += `<${k}>`), (l = k)); out += `<li>${inline((b || n)[1])}</li>`; }
    else { endL(); p.trim() && (out += `<p>${inline(p)}</p>`); }
  }
  if (inCode && code.length) out += `<pre><code>${esc(code.join("\n"))}</code></pre>`;
  endL(); endT(); return out;
}
const clock = (t) => { const d = new Date(t), s = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); return d.toDateString() === new Date().toDateString() ? s : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ", " + s; };
// ── Instant offline brief ──
function brief() {
  const s = state(), t = today(), q = day(s, t), left = q.items.filter((x) => !x.done), now = new Date().toTimeString().slice(0, 5), l = [], m = mood(s);
  const timed = left.filter((x) => x.k === "t" && x.at), next = timed.find((x) => x.at >= now), late = timed.filter((x) => x.at < now);
  if (q.rest) l.push("Rest day. Nothing is due.");
  else if (!q.all) l.push(q.free ? "It\u2019s your free day, nothing is planned." : "Nothing is planned yet. Add your first task, snap a schedule, or tell me what matters to you.");
  else if (!left.length) l.push("Everything is done today.");
  else l.push(`${left.length} of ${q.items.length} left today.` + (next ? ` Next: <b>${esc(next.title)}</b> at ${next.at}.` : ""));
  if (late.length) l.push(`${late.length === 1 ? `<b>${esc(late[0].title)}</b> is` : `${late.length} tasks are`} past ${late.length === 1 ? "its" : "their"} time.`);
  for (let i = 1; i < timed.length; i++) { const a = timed[i - 1], [h, k] = a.at.split(":").map(Number), [y, z] = timed[i].at.split(":").map(Number); if (h * 60 + k + a.task.min > y * 60 + z) { l.push(`<b>${esc(a.title)}</b> and <b>${esc(timed[i].title)}</b> overlap.`); break; } }
  const due = s.tasks.find((x) => !x.arch && x.name && (x.due === t || x.due === addDays(t, 1)));
  due && l.push(`<b>${esc(due.name)}</b> is due ${due.due === t ? "today" : "tomorrow"}.`);
  m.miss >= 2 && l.push(`${m.miss} quiet day${m.miss === 1 ? "" : "s"} \u2014 pick one tiny 2-minute win to avoid missing twice.`);
  return l.slice(0, 3).join(" ");
}
function ideas() {
  const s = state(), q = day(s, today()), p = document.body.dataset.p, some = s.tasks.some((x) => !x.arch && x.name), goal = s.prefs?.profile?.goal || s.prefs?.profile?.dlabel || "";
  if (!some) return [
    "Break down my target into small steps",
    "Add one 5-minute action for today",
    "Help me set a realistic deadline",
  ];
  return {
    plan: [goal ? `Break down ${goal} into milestones` : "Break down my goal into milestones", "Organize my week realistically", "Add a tiny daily action"],
    progress: ["How consistent am I toward my target?", "Help me restart gently", "Add a motivator"],
    settings: ["Move my morning reminder to 07:00", "Set quiet hours from 22:30 to 07:00"],
  }[p] || (q.items.some((x) => !x.done) ? ["Shrink today’s list to what matters", "What should I do next?", "Help me restart without guilt"] : ["Plan tomorrow", "Check my pace toward my target", "Add one tiny step"]);
}
// ── Drawing ──
const setStatus = (t, isBusy = false) => {
  statusText = t;
  const el = box?.querySelector(".bbt .bbhead small");
  if (el) { el.textContent = t; el.classList.toggle("busy", isBusy); }
  dispatchEvent(new CustomEvent("bobo:busy", { detail: isBusy }));
};
const card = (a) => a.state === "wait"
  ? `<div class="bbq" data-act="${esc(a.id)}"><p>${esc(a.label)}</p><div><button class="btn sm" data-yes>Yes, do it</button><button class="btn sm o" data-no>No</button></div></div>`
  : `<div class="bbr ${esc(a.state)}" data-act="${esc(a.id)}"><span>${a.state === "ok" ? ic("check") : ""}</span><p>${a.state === "ok" && a.href ? `<a href="${esc(a.href)}">${esc(a.label)}</a>` : `<span>${esc(a.label)}</span>`}${{ no: "<small>You said no</small>", undone: "<small>Undone</small>", old: "<small>Expired, ask again</small>", fail: "<small>Not saved</small>" }[a.state] || ""}</p>${a.undo ? '<button class="lnk" data-undo>Undo</button>' : ""}</div>`;
const srcs = (m) => (m.src?.length ? `<div class="bbs"><small>Sources</small><ol>${m.src.filter((s) => /^https:\/\//.test(s.u)).map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t || s.u)}</a></li>`).join("")}</ol>${m.sg ? `<iframe sandbox="allow-popups allow-popups-to-escape-sandbox" title="Google Search suggestions" loading="lazy" srcdoc="${esc(m.sg)}"></iframe>` : ""}</div>` : "");
const execSub = (step = "") => {
  const s = String(step).toLowerCase();
  if (/search|web|google|research/.test(s)) return "Checking live sources";
  if (/image|photo|snap/.test(s)) return "Extracting schedule details";
  if (/task|schedule|plan|organiz|remind|habit|routine/.test(s)) return "Updating your schedule";
  if (/retry|again/.test(s)) return "Reconnecting to your assistant";
  return "Working through your request";
};
function bubble(m, i) {
  if (m.role === "user") {
    if (editIdx === i) {
      return `<article class="bbm bbme bbediting" data-i="${i}"><div class="bbedit-box"><textarea class="bbedit-in" data-edit-in rows="3" maxlength="2000" aria-label="Edit message">${esc(editDraft)}</textarea><div class="bbedit-acts"><button type="button" class="bbedit-btn cancel" data-edit-cancel>Cancel</button><button type="button" class="bbedit-btn send" data-edit-send>Resend</button></div></div></article>`;
    }
    return `<article class="bbm bbme" data-i="${i}"><div dir="auto">${m.img ? `<span class="bbimgtag">${ic("cam")} Photo attached</span><br>` : ""}${esc(m.text).replace(/\n/g, "<br>")}</div><small>${!busy ? `<button type="button" class="bbedit" data-edit="${i}" aria-label="Edit message" title="Edit message">${ic("pen")}</button>` : ""}${clock(m.at)}</small></article>`;
  }
  const av = `<div class="bbav">${BC.face(BC.mood())}</div>`;
  if (m.status === "run") {
    const step = m.step || "Preparing request";
    const trail = (m.doneSteps || []).slice(-4);
    return `<article class="bbm bbit" data-i="${i}">${av}<div class="bbcard"><div class="bbexec" role="status" aria-live="polite"><div class="bbexec-txt"><b>${esc(step)}</b><small>${esc(execSub(step))}</small></div><div class="bbexec-bar" aria-hidden="true"><i></i></div>${trail.length ? `<div class="bbexec-trail">${trail.map((x) => `<span>${ic("check")}${esc(x)}</span>`).join("")}</div>` : ""}</div>${(m.acts || []).map(card).join("")}</div></article>`;
  }
  return `<article class="bbm bbit${m.status === "fail" ? " fail" : ""}" data-i="${i}">${av}<div class="bbcard"><div dir="auto">${md(m.text)}</div>${(m.acts || []).map(card).join("")}${srcs(m)}</div><small>${clock(m.at)}${m.status === "fail" ? '<button class="lnk" data-retry>Try again</button>' : '<button class="lnk" data-copy>Copy</button>'}</small></article>`;
}
function body() {
  if (view === "list") return !list ? '<p class="bbw"><i></i><span>Loading</span></p>' : list.length
    ? `<ul class="bbl">${list.map((c) => `<li data-c="${esc(c.id)}"${c.id === conv ? ' class="cur"' : ""}><button data-go><b dir="auto">${esc(c.title)}</b><small>${clock(c.updated)}</small></button><button class="ib sm" data-ren aria-label="Rename ${esc(c.title)}">${ic("pen")}</button><button class="ib sm" data-del aria-label="Delete ${esc(c.title)}">${ic("bin")}</button></li>`).join("")}</ul><button class="lnk bbx" data-delall>Delete all conversations</button>`
    : '<p class="bbn">No conversations yet.</p>';
  if (navigator.onLine && ready && !ready.ready) return `<div class="bbe"><div class="bbwm-face">${BC.face(BC.mood())}</div><h2>I\u2019m resting right now</h2><p class="bbh">${brief()}</p><p class="bbf">Everything else in Boringo works as usual \u2014 please check back soon.</p></div>`;
  if (!consent()) return `<div class="bbe"><div class="bbwm-face">${BC.face(BC.mood())}</div><h2>How can I help you today?</h2><p class="bbf">Plan your day, snap a schedule photo, dictate a voice note, or search the web. Every change can be undone, and BOBO asks before removing anything.</p><p class="bbf">Your messages (and any photo or voice note you share) are processed securely by an AI assistant service. <a href="/privacy.html#assistant">Privacy policy</a></p><button class="btn wide" data-ok>Start using BOBO</button></div>`;
  if (!msgs.length) {
    if (conv && !loaded) return '<p class="bbw"><i></i><span>Loading</span></p>';
    const chips = ideas().slice(0, 3);
    const chipIc = (x) => /search|web|research|curate/i.test(x) ? "globe" : /workout|gym|exercise|push/i.test(x) ? "gym" : /roadmap|plan|week|day|habit|tomorrow|organize/i.test(x) ? "cal" : "spark";
    return `<div class="bbe"><div class="bbwm-face">${BC.face(BC.mood())}</div><h2>How can I help you today?</h2><p class="bbh">${brief()}</p><div class="bbchips">${chips.map((x) => `<button type="button" data-say="${esc(x)}">${ic(chipIc(x))}<span>${esc(x)}</span></button>`).join("")}</div></div>`;
  }
  return msgs.map(bubble).join("");
}
const consent = () => !!(ready?.ok || item("prefs", "bobo")?.ok);
function drawPrev() {
  const pv = box?.querySelector(".bbprev");
  if (!pv) return;
  if (!attached) { pv.hidden = true; pv.innerHTML = ""; return; }
  pv.hidden = false;
  pv.innerHTML = `<img src="${esc(attached.preview)}" alt="Attached photo"><span>${esc(attached.name || "Photo ready for Snap & Plan")}</span><button type="button" class="ib sm" data-rmimg aria-label="Remove image">${ic("x")}</button>`;
}
function draw(stay) {
  if (!box) return;
  const on = view === "chat" && consent() && (!navigator.onLine || !ready || ready.ready), log = $(".bbb"), near = log.scrollHeight - log.scrollTop - log.clientHeight < 90;
  const hasChat = view === "chat" && msgs.length > 0;
  box.querySelector(".bbt")?.classList.toggle("haschat", hasChat);
  $(".bbt .bbhead b").textContent = view === "list" ? "History" : (msgs.length && title) || "New chat";
  const st = $(".bbt .bbhead small");
  st.textContent = view === "list" ? "" : busy ? statusText : "";
  st.classList.toggle("busy", busy && view === "chat");
  $("[data-hist]").innerHTML = ic(view === "list" ? "back" : "menu"); $("[data-hist]").setAttribute("aria-label", view === "list" ? "Back to the conversation" : "Conversations");
  const mp = $("[data-mode=plan]"), ms = $("[data-mode=search]");
  if (mp) mp.setAttribute("aria-pressed", String(modePlan));
  if (ms) ms.setAttribute("aria-pressed", String(modeSearch));
  log.innerHTML = body(); const shown = $(".bbc").hidden === on; $(".bbc").hidden = !on; shown && on && grow();
  drawPrev();
  box.querySelector(".bbdock")?.classList.toggle("busy", busy);
  const sb = $("[data-send]");
  if (sb) {
    sb.classList.toggle("is-stop", busy);
    sb.setAttribute("aria-label", busy ? "Stop generating" : "Send");
    sb.innerHTML = ic(busy ? "stop" : "up");
    sb.disabled = busy ? false : (transcribing || (!$("textarea").value.trim() && !attached));
  }
  const jp = box.querySelector(".bbjump");
  if (jp) jp.hidden = !(view === "chat" && msgs.length && !near && stay);
  if (view === "chat" && msgs.length && (!stay || near)) log.scrollTop = log.scrollHeight;
}
function grow() { const t = $("textarea"); t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 132) + "px"; const sb = $("[data-send]"); if (sb && !busy) sb.disabled = transcribing || (!t.value.trim() && !attached); try { sessionStorage.setItem("bc_bobo_d", t.value); } catch {} }
// ── Snap & Plan image downscale ──
function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) return reject(new Error("Please pick an image file."));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        const max = 1280, scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, w, h);
        const url = c.toDataURL("image/jpeg", 0.84);
        const data = url.split(",")[1];
        if (!data || data.length > 2_500_000) return reject(new Error("Image is still too large. Try cropping closer."));
        resolve({ data, mimeType: "image/jpeg", preview: url, name: file.name || "Photo" });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
async function attachFile(file) {
  if (!file) return;
  try {
    attached = await compressImage(file);
    drawPrev(); grow();
    $("textarea")?.focus();
    toast("Photo attached \u2014 tap Send to Snap & Plan");
  } catch (e) { toast(e.message); }
}
// ── Talking ──
async function send(text, again, editMeta) {
  const imgPayload = again || editMeta ? null : attached ? { data: attached.data, mimeType: attached.mimeType } : null;
  text = String(text || "").trim() || (imgPayload ? "Analyze this image and organize anything actionable into Boringo (tasks, workouts, exercises, or reminders)." : "");
  if (!text || busy) return;
  const modeOpts = { plan: modePlan, search: modeSearch };
  if (!navigator.onLine || (rawStartsSlash(text) && !token())) {
    view = "chat";
    const m = again || { role: "assistant", rid: rid(), at: Date.now(), local: 1 };
    if (!again) msgs.push({ role: "user", text, img: !!imgPayload, at: Date.now(), rid: m.rid, local: 1 }, m);
    m.ask = text; $("textarea").value = ""; attached = null; grow();
    const r = offlineReply(text, imgPayload, modeOpts);
    Object.assign(m, { status: "ok", text: r.text, acts: r.acts || [], changed: r.changed, local: 1, at: Date.now() });
    saveLocalMsgs(); setStatus("Ready", false); draw(); say(m.text);
    if (r.changed) { buzz(10); sync().catch(() => {}); }
    return;
  }
  const initStep = imgPayload ? "Reading your image" : modeSearch ? "Searching the web" : modePlan ? "Organizing your schedule" : "Preparing request";
  busy = true; view = "chat"; setStatus(initStep + "...", true);
  const m = again || { role: "assistant", rid: rid(), at: Date.now() };
  if (again) Object.assign(m, { status: "run", step: "Trying again", doneSteps: [] });
  else { msgs.push({ role: "user", text, img: !!imgPayload, at: Date.now(), rid: m.rid }, m); m.status = "run"; m.step = initStep; m.doneSteps = []; }
  m.ask = text; $("textarea").value = ""; attached = null; grow(); draw(); say(m.step);
  try {
    abortCtl = new AbortController();
    let connTimer = setTimeout(() => { if (!m.started) try { abortCtl?.abort(new Error("timeout")); } catch {} }, 12000);
    await Promise.race([sync().catch(() => {}), new Promise((r) => setTimeout(r, 1200))]);
    for (let n = 0; ; n++) {
      try { await stream(m, text, imgPayload, abortCtl.signal, modeOpts, editMeta); clearTimeout(connTimer); break; }
      catch (e) {
        clearTimeout(connTimer);
        if (e.abort && !abortCtl?.signal?.reason) throw e;
        if (e.abort && abortCtl?.signal?.reason) {
          throw Object.assign(new Error("Connection timed out."), { net: 1 });
        }
        if (e.code === "consent" && n === 0 && consent()) {
          await api("/consent", { ok: true }).catch(() => {});
          if (ready) ready.ok = true;
          continue;
        }
        if (n < 1 && (e.net || e.code === "busy") && navigator.onLine) {
          await new Promise((f) => setTimeout(f, 900));
          connTimer = setTimeout(() => { if (!m.started) try { abortCtl?.abort(new Error("timeout")); } catch {} }, 12000);
          continue;
        }
        throw e;
      }
    }
  } catch (e) {
    if (e.code === "gone") { conv = ""; store("bc_bobo", null); }
    if (e.net) {
      const r = offlineReply(text, imgPayload, modeOpts);
      Object.assign(m, { status: "ok", text: r.text, acts: r.acts || [], changed: r.changed, local: 1, at: Date.now() });
      saveLocalMsgs();
    } else {
      Object.assign(m, { status: e.abort ? "ok" : "fail", text: e.abort ? "Stopped. Any completed action receipts remain above." : (e.message || "Something went wrong."), at: Date.now() });
      if (e.code === "limit" || e.code === "off") m.final = 1;
    }
  }
  abortCtl = null; busy = false; setStatus("Ready", false); saveLocalMsgs(); draw(); say(m.text || "");
  if (m.status === "ok") dispatchEvent(new Event("bobo:ready"));
  if (m.changed || m.acts?.length) { buzz(10); sync().then(sync).catch(() => {}); }
}
async function resendEdited(idx, newText) {
  const text = String(newText || "").trim();
  if (!text || busy || idx < 0 || !msgs[idx] || msgs[idx].role !== "user") return;
  const target = msgs[idx];
  editIdx = -1; editDraft = "";
  msgs = msgs.slice(0, idx);
  if (idx === 0) title = text.slice(0, 48);
  await send(text, null, { editId: target.id || "", editRid: target.rid || "" });
}
async function stream(m, text, imgPayload, signal, modeOpts, editMeta) {
  const r = await api("/chat", { rid: m.rid, conv: conv || undefined, text, page: document.body.dataset.p, ...(editMeta?.editId ? { editId: editMeta.editId } : {}), ...(editMeta?.editRid ? { editRid: editMeta.editRid } : {}), ...(modeOpts ? { modes: modeOpts } : {}), ...(imgPayload ? { image: imgPayload } : {}) }, signal), rd = r.body.getReader(), dec = new TextDecoder(); let buf = "", end = null;
  try {
    for (;;) {
      const { value, done } = await rd.read(); buf += done ? dec.decode() : dec.decode(value, { stream: true });
      const l = buf.split("\n"); buf = l.pop();
      for (const x of l) if (x) { const j = JSON.parse(x); if (j.t === "start") { m.started = 1; conv = j.conv; loaded = true; store("bc_bobo", conv); title ||= text.slice(0, 48); } else if (j.t === "step") { m.started = 1; if (m.step && m.step !== j.text && !(m.doneSteps || []).includes(m.step)) (m.doneSteps ||= []).push(m.step); m.step = j.text; setStatus(j.text, true); draw(true); say(j.text); } else { m.started = 1; end = j; } }
      if (done) break;
    }
  } catch (err) { if (err?.name === "AbortError" || signal?.aborted) throw Object.assign(new Error("Stopped."), { abort: 1 }); throw Object.assign(new Error("The connection dropped."), { net: 1 }); }
  if (!end) throw Object.assign(new Error("The connection dropped."), { net: 1 });
  if (end.t === "error") throw Object.assign(new Error(end.error), { code: end.code });
  Object.assign(m, end.msg); conv = end.msg.conv || conv;
}
const say = (t) => { const l = $("#bblive"); if (l) l.textContent = String(t).slice(0, 400); };
async function openConv(id) {
  editIdx = -1; editDraft = "";
  conv = id; msgs = []; loaded = false; view = "chat"; title = ""; store("bc_bobo", id || null); draw(); if (!id) return void ((loaded = true), draw());
  try { const c = await api("/open?id=" + id); if (conv !== id) return; title = c.title; msgs = c.msgs.map((m, i, l) => (m.role === "assistant" ? { ...m, ask: l.findLast?.((x) => x.role === "user" && x.rid === m.rid)?.text } : m)); }
  catch (e) { if (e.code === "gone") { conv = ""; store("bc_bobo", null); } else toast(e.message); }
  loaded = true; draw();
  const w = msgs.find((m) => m.status === "run"); w && setTimeout(() => conv === id && !busy && box.open && openConv(id), 3500);
}
// ── Voice: Universal MediaRecorder -> Gemini Transcribe 1 (with Smart Voice Editing), browser SR fallback ──
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const HAS_MR = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
const LANG = [["en-US", "English"], ["fr-FR", "Fran\u00e7ais"], ["ar-DZ", "\u0627\u0644\u0639\u0631\u0628\u064a\u0629"], ["sw-KE", "Kiswahili"], ["de-DE", "Deutsch"]];
const lang = () => store("bc_bobo_l") || navigator.language || "en-US";
const blobToB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => res(String(r.result || "").split(",")[1] || ""); r.readAsDataURL(blob); });
function stopMediaTracks() { if (mstream) { mstream.getTracks().forEach((tr) => tr.stop()); mstream = null; } }
function uiMic(on, label) {
  const b = $("[data-mic]"), bar = $(".bbv");
  if (!b || !bar) return;
  b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
  b.innerHTML = ic(on ? "stop" : "mic");
  bar.hidden = !on && !transcribing;
  if (label) bar.querySelector("span").textContent = label;
}
async function voiceGemini(on) {
  const t = $("textarea");
  if (!on) {
    if (mrec && mrec.state !== "inactive") mrec.stop();
    else { stopMediaTracks(); uiMic(false); }
    return;
  }
  if (!navigator.onLine) return toast("Voice input needs an internet connection \u2014 you can type right here.");
  const pr = await askPerm("mic", { explicit: true });
  if (pr === "denied" || pr === "dismissed" || pr === "unsupported") return;
  try {
    mstream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((x) => MediaRecorder.isTypeSupported?.(x)) || "";
    mchunks = [];
    mrec = mime ? new MediaRecorder(mstream, { mimeType: mime }) : new MediaRecorder(mstream);
    mrec.ondataavailable = (ev) => { if (ev.data?.size) mchunks.push(ev.data); };
    mrec.onstop = async () => {
      const actualMime = mrec?.mimeType || mime || "audio/webm";
      mrec = null; stopMediaTracks();
      const blob = new Blob(mchunks, { type: actualMime }); mchunks = [];
      if (blob.size < 400) { uiMic(false); return; }
      transcribing = true; setStatus("Transcribing...", true);
      uiMic(false, "Turning your voice note into text\u2026"); grow();
      try {
        const audio = await blobToB64(blob);
        const existing = t.value.trim();
        const r = await api("/transcribe", { audio, mimeType: actualMime, ...(existing ? { sourceText: existing } : {}) });
        if (r.text) {
          t.value = r.text;
          t.focus(); t.setSelectionRange(t.value.length, t.value.length);
          toast(existing ? "Draft updated by voice" : "Transcribed \u2014 review before sending");
        }
      } catch (e) {
        if (e.code === "off" && SR) { toast("Using device voice typing"); voiceSR(true); }
        else toast(e.message || "Could not transcribe audio.");
      } finally {
        transcribing = false; setStatus("Ready", false); uiMic(false); grow();
      }
    };
    mrec.start(); buzz(8); setStatus("Listening...", true);
    uiMic(true, t.value.trim() ? "Listening (speak your edit to update the draft)\u2026" : "Listening\u2026 tap stop to transcribe.");
  } catch (e) {
    stopMediaTracks(); mrec = null;
    if (e?.name === "NotAllowedError" || e?.name === "PermissionDeniedError") await askPerm("mic", { denied: true });
    else if (SR) voiceSR(true);
    else toast("Could not access the microphone.");
  }
}
async function voiceSR(on) {
  const t = $("textarea");
  if (rec) { const r = rec; rec = null; r.onend = r.onresult = r.onerror = null; try { r.stop(); } catch {} }
  uiMic(false);
  if (!on) return grow();
  if (!navigator.onLine) return toast("Voice input needs an internet connection \u2014 you can type right here.");
  const pr = await askPerm("mic", { explicit: true });
  if (pr === "denied" || pr === "dismissed" || pr === "unsupported") return;
  const base = t.value ? t.value.trimEnd() + " " : "", r = (rec = new SR()); let heard = "";
  r.lang = lang(); r.interimResults = true; r.continuous = !/Android/i.test(navigator.userAgent);
  r.onresult = (e) => { heard = [...e.results].map((x) => x[0].transcript).join(" ").replace(/\s+/g, " ").trim(); t.value = base + heard; grow(); };
  r.onerror = (e) => { if (e.error !== "aborted") toast("Voice typing stopped. You can type instead."); voiceSR(false); };
  r.onend = () => { voiceSR(false); if (t.value.trim()) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
  try { r.start(); uiMic(true, "Listening. Check the text before you send it."); buzz(8); } catch { rec = null; toast("Voice typing couldn\u2019t start."); }
}
function voice(on) {
  if (!on) { if (mrec) voiceGemini(false); if (rec) voiceSR(false); return; }
  if (HAS_MR && ready?.gemini !== false) return voiceGemini(true);
  if (SR) return voiceSR(true);
  return toast("Voice input isn\u2019t supported on this device.");
}
// ── Window ──
function make() {
  box = document.createElement("dialog"); box.id = "bobo"; box.setAttribute("aria-label", "BOBO");
  const l0 = lang(), opts = LANG.some((x) => x[0].slice(0, 2) === l0.slice(0, 2)) ? LANG : [[l0, l0], ...LANG];
  box.innerHTML = `<div class="bbgrab" aria-hidden="true"></div><header class="bbt"><button class="ib" data-hist aria-label="Conversations">${ic("menu")}</button><div class="bbhead"><div class="bbhead-row"><img class="bbmark" src="/icons/boringo.svg?v=217" alt=""><b dir="auto">New chat</b></div><small></small></div><div class="bbtr"><button class="ib" data-new aria-label="New chat" title="New chat">${ic("newchat")}</button><button class="ib" data-x aria-label="Close BOBO">${ic("x")}</button></div></header>
  <div class="bbbody-wrap"><div class="bbb" role="log" aria-live="off" tabindex="-1"></div><button type="button" class="bbjump" data-jump hidden>Jump to latest</button></div><p id="bblive" class="bbsr" aria-live="polite"></p>
  <form class="bbc"><div class="bbv" hidden><i></i><span>Listening\u2026</span><select aria-label="Voice language"${HAS_MR ? " hidden" : ""}>${opts.map(([v, n]) => `<option value="${v}"${v.slice(0, 2) === l0.slice(0, 2) ? " selected" : ""}>${n}</option>`).join("")}</select></div>
  <div class="bbprev" hidden></div>
  <input type="file" accept="image/*" hidden data-snapin>
  <div class="bbdock"><textarea rows="1" maxlength="8000" dir="auto" placeholder="Message BOBO" aria-label="Message to BOBO" enterkeyhint="send"></textarea><div class="bbbar"><div class="bbmodes"><button type="button" class="bbpill" data-mode="plan" aria-pressed="false">${ic("plan")}<span>Plan</span></button><button type="button" class="bbpill" data-mode="search" aria-pressed="false">${ic("globe")}<span>Search</span></button></div><div class="bbacts"><button type="button" class="bbact" data-snap aria-label="Snap & Plan (attach photo)" title="Snap & Plan">${ic("plus")}</button>${HAS_MR || SR ? `<button type="button" class="bbact" data-mic aria-pressed="false" aria-label="Voice dictation" title="Voice">${ic("mic")}</button>` : ""}<button class="bbg" data-send aria-label="Send">${ic("up")}</button></div></div></div></form>`;
  document.body.appendChild(box);
  try { $("textarea").value = sessionStorage.getItem("bc_bobo_d") || ""; } catch {}
  $("form").onsubmit = (e) => { e.preventDefault(); if (busy) { abortCtl?.abort(); return; } voice(false); send($("textarea").value); };
  $(".bbb").addEventListener("scroll", () => { const log = $(".bbb"), jp = box.querySelector(".bbjump"); if (jp) jp.hidden = log.scrollHeight - log.scrollTop - log.clientHeight < 90; }, { passive: true });
  $("textarea").oninput = grow;
  $("textarea").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(hover:hover)").matches) { e.preventDefault(); $("form").requestSubmit(); } };
  $("textarea").addEventListener("paste", (e) => {
    const f = [...(e.clipboardData?.items || [])].find((x) => x.type.startsWith("image/"))?.getAsFile();
    if (f) { e.preventDefault(); attachFile(f); }
  });
  $("[data-snapin]").onchange = (e) => { const f = e.target.files?.[0]; e.target.value = ""; f && attachFile(f); };
  box.addEventListener("dragover", (e) => { e.preventDefault(); box.classList.add("bbdrop"); });
  box.addEventListener("dragleave", () => box.classList.remove("bbdrop"));
  box.addEventListener("drop", (e) => { e.preventDefault(); box.classList.remove("bbdrop"); const f = e.dataTransfer?.files?.[0]; f && attachFile(f); });
  $("select").onchange = (e) => { store("bc_bobo_l", e.target.value); if (rec) voiceSR(true); };
  box.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  box.addEventListener("input", (e) => {
    const ta = e.target.closest?.("[data-edit-in]");
    if (ta) { editDraft = ta.value; ta.style.height = "auto"; ta.style.height = Math.min(200, ta.scrollHeight) + "px"; }
  });
  box.addEventListener("keydown", (e) => {
    const ta = e.target.closest?.("[data-edit-in]");
    if (ta) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); editIdx = -1; editDraft = ""; draw(true); return; }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); resendEdited(editIdx, ta.value); return; }
      return;
    }
    if (e.key === "Escape" && !box.matches(":modal")) { e.stopPropagation(); close(); }
  });
  box.addEventListener("click", (e) => {
    if (e.target === box) {
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { close(); return; }
    }
    click(e);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!box?.open) return;
    if (box.contains(e.target) || e.target.closest?.("#bobob") || e.target.closest?.("dialog[open]:not(#bobo)")) return;
    close();
  }, { capture: true });
  wide.addEventListener("change", () => { if (box.open) { box.close(); show(); } });
}
async function click(e) {
  const q = (s) => e.target.closest(s), m = msgs[q("[data-i]")?.dataset.i], act = q("[data-act]")?.dataset.act;
  if (q("[data-x]")) return close();
  if (q("[data-jump]")) { const log = $(".bbb"); log.scrollTop = log.scrollHeight; q("[data-jump]").hidden = true; return; }
  if (q("a[href^='/']") && !wide.matches) return close();
  if (q("[data-edit]")) {
    if (busy) return;
    const i = +q("[data-edit]").dataset.edit;
    if (!msgs[i] || msgs[i].role !== "user") return;
    editIdx = i; editDraft = msgs[i].text || ""; draw(true);
    const ta = box.querySelector("[data-edit-in]");
    if (ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch {} ta.style.height = "auto"; ta.style.height = Math.min(200, ta.scrollHeight) + "px"; }
    return;
  }
  if (q("[data-edit-cancel]")) { editIdx = -1; editDraft = ""; draw(true); return; }
  if (q("[data-edit-send]")) { const ta = box.querySelector("[data-edit-in]"); return resendEdited(editIdx, ta ? ta.value : editDraft); }
  if (q("[data-new]")) { if (busy) return; editIdx = -1; editDraft = ""; attached = null; store(OFF_SAVE_KEY, null); return void (await openConv(""), $("textarea").focus()); }
  if (q("[data-hist]")) { if (view === "list") { view = "chat"; return draw(); } if (!token() || !navigator.onLine) { list = []; view = "list"; return draw(); } view = "list"; draw(); try { list = (await api("")).convs; } catch { list ||= []; } return draw(); }
  if (q("[data-mode=plan]")) { modePlan = !modePlan; q("[data-mode=plan]").setAttribute("aria-pressed", String(modePlan)); buzz(6); return; }
  if (q("[data-mode=search]")) { modeSearch = !modeSearch; q("[data-mode=search]").setAttribute("aria-pressed", String(modeSearch)); buzz(6); return; }
  if (q("[data-snap]")) return $("[data-snapin]").click();
  if (q("[data-rmimg]")) { attached = null; drawPrev(); grow(); return; }
  if (q("[data-mic]")) return voice(!(rec || mrec));
  if (q("[data-say]")) return send(q("[data-say]").dataset.say);
  if (q("[data-copy]")) { try { await navigator.clipboard.writeText(m.text + (m.src?.length ? "\n\n" + m.src.map((s) => s.u).join("\n") : "")); toast("Copied"); } catch { toast("Copying isn\u2019t allowed here"); } return; }
  if (q("[data-retry]")) return send(m.ask || msgs[msgs.indexOf(m) - 1]?.text, m);
  if (q("[data-ok]")) {
    const b = q("[data-ok]"); b.disabled = true; b.textContent = "One moment";
    put("prefs", { id: "bobo", ok: 1, at: Date.now() });
    if (ready) ready.ok = true;
    if (navigator.onLine) {
      try {
        if (!token()) await device();
        await api("/consent", { ok: true });
        await sync(); await check();
      } catch {}
    }
    draw(); if (consent()) { $("textarea").focus(); if (pendingSay) { const s = pendingSay; pendingSay = ""; send(s); } } return;
  }
  if (act && (q("[data-yes]") || q("[data-no]") || q("[data-undo]"))) {
    const b = e.target.closest("button"); b.disabled = true;
    try {
      const r = q("[data-undo]") ? await api("/undo", { id: act }) : await api("/answer", { id: act, yes: !!q("[data-yes]") }), a = m.acts.find((x) => x.id === act);
      Object.assign(a, r); buzz(10); draw(true); say(a.state === "undone" ? "Undone" : a.state === "no" ? "Nothing changed" : a.label); r.skipped && toast("Part of it had changed since and was left alone"); await sync(); await sync();
    } catch (x) { b.disabled = false; toast(x.message); }
    return;
  }
  const li = q("[data-c]"), c = li && list.find((x) => x.id === li.dataset.c);
  if (c && q("[data-go]")) return openConv(c.id);
  if (c && q("[data-ren]")) {
    li.innerHTML = `<form><input class="in" maxlength="60" value="${esc(c.title)}" aria-label="Conversation name"><button class="btn sm">Save</button></form>`; const i = li.querySelector("input"); i.focus(); i.select();
    i.onkeydown = (k) => { if (k.key === "Escape") { k.stopPropagation(); k.preventDefault(); draw(); } };
    li.querySelector("form").onsubmit = async (f) => { f.preventDefault(); const v = i.value.trim(); if (v && v !== c.title) try { c.title = (await api("/rename", { id: c.id, title: v })).title; c.id === conv && (title = c.title); } catch (x) { toast(x.message); } draw(); };
    return;
  }
  if (c && q("[data-del]")) { li.innerHTML = '<div class="bbd"><span>Delete this conversation?</span><button class="btn sm danger" data-del2>Delete</button><button class="btn sm o" data-keep>Keep</button></div>'; return li.querySelector("[data-keep]").focus(); }
  if (q("[data-keep]")) return draw();
  if (c && q("[data-del2]")) { try { await api("/delete", { id: c.id }); list = list.filter((x) => x !== c); if (c.id === conv) { conv = ""; msgs = []; title = ""; store("bc_bobo", null); } } catch (x) { toast(x.message); } return draw(); }
  if (q("[data-delall]")) { const b = q("[data-delall]"); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete them all"; return; } try { await api("/delete", { all: true }); list = []; conv = ""; msgs = []; title = ""; store("bc_bobo", null); } catch (x) { toast(x.message); } return draw(); }
}
async function check() {
  if (!token()) { try { const h = await (await fetch("/api/health", { cache: "no-store" })).json(); ready = { ready: h.bobo !== false }; } catch {} return; }
  try {
    ready = await api("");
    list = ready.convs;
    if (ready.ok && !item("prefs", "bobo")?.ok) put("prefs", { id: "bobo", ok: 1, at: Date.now() });
    else if (!ready.ok && item("prefs", "bobo")?.ok) await api("/consent", { ok: true }).then(() => { ready.ok = true; }).catch(() => {});
  } catch {}
}
addEventListener("bobo:auth-change", () => {
  conv = ""; msgs = []; title = ""; list = null; ready = null; loaded = false;
  store("bc_bobo", null);
  if (box?.open) check().then(() => draw());
});
function show() { wide.matches ? box.show() : box.showModal(); document.documentElement.classList.toggle("bbon", true); document.querySelectorAll(".adzone").forEach((a) => (a.hidden = true)); }
export const isOpen = () => !!box?.open;
export function close() { if (!box?.open) return; editIdx = -1; editDraft = ""; voice(false); box.close(); document.documentElement.classList.remove("bbon"); document.querySelectorAll(".adzone").forEach((a) => (a.hidden = false)); back?.focus?.({ preventScroll: true }); }
export async function open(o = {}, from) {
  box || make(); back = from; const was = box.open; was || show();
  if (o.say) { if (consent()) { if (busy) return; if (o.fresh || (msgs.length && Date.now() - msgs.at(-1).at > 36e5)) await openConv(""); } else pendingSay = o.say; }
  draw(); grow();
  if (consent() && matchMedia("(hover:hover)").matches && !o.snap) $("textarea").focus(); else $(".bbb").focus({ preventScroll: true });
  if (!navigator.onLine) {
    if (!msgs.length) msgs = loadLocalMsgs();
    loaded = true;
    draw();
    return;
  }
  const c = check().then(() => draw(true));
  if (o.snap && consent()) { setTimeout(() => $("[data-snapin]")?.click(), 120); if (o.say) $("textarea").value = o.say; grow(); return await c; }
  if (o.say && consent()) return void send(o.say);
  if (consent() && token() && conv && !msgs.length && !busy) {
    await openConv(conv); const l = msgs.at(-1); if (l && Date.now() - l.at > 12 * 36e5) openConv("");
  }
  else if (!conv) { loaded = true; draw(); }
  await c;
}
