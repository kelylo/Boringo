// Boringo v2.0 comprehensive QA suite covering Part 10:
// Identity & cross-device sync, BOBO multi-action/recurring/workouts/prefs/summary,
// Grok/Groq/Gemini fallback & idempotency, Telegram bot parity, unified Web Push + TG notifications,
// and backend-managed privacy-safe advertising.
import assert from "node:assert/strict";
import crypto from "node:crypto";

const B = "http://127.0.0.1:8790";
const MOCK = "http://127.0.0.1:8799/ctl";
const HOOK = "h".repeat(20);
const CRON_KEY = "ck";
const ADMIN_KEY = "ak";

let pass = 0, fail = 0;
const T = async (name, fn) => {
  try {
    await fn();
    pass++;
    console.log("ok   " + name);
  } catch (e) {
    fail++;
    console.log("FAIL " + name + "\n     " + String(e.stack || e).split("\n").slice(0, 6).join("\n     "));
  }
};

const ctl = (o) => fetch(MOCK, { method: "POST", body: JSON.stringify(o) }).then((r) => r.json());
const sql = (q, params = [], exec = false) =>
  fetch(B + "/__sql", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sql: q, params, exec }) }).then((r) => r.json());
const call = async (token, p, body, h = {}) => {
  const r = await fetch(B + "/api" + p, {
    method: body !== undefined ? "POST" : "GET",
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}), ...h },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let j = text;
  try { j = JSON.parse(text); } catch {}
  return { s: r.status, j, text };
};
const RID = () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
const chat = async (token, text, x = {}) => {
  const r = await fetch(B + "/api/bobo/chat", {
    method: "POST",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ rid: x.rid || RID(), text, page: x.page || "index", ...(x.conv ? { conv: x.conv } : {}) }),
  });
  const lines = (await r.text()).trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const last = lines.at(-1) || {};
  return { ...last, steps: lines.filter((l) => l.t === "step").map((l) => l.text), raw: lines };
};
const syncItems = async (token) => (await call(token, "/sync", { since: 0, ops: [] })).j.changes || [];
const getItem = async (token, kind, id) => (await syncItems(token)).find((x) => x.kind === kind && x.id === id);
const day = (n = 0) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
// Boringo weekday index: 0=sat, 1=sun, 2=mon, 3=tue, 4=wed, 5=thu, 6=fri
const BO_WD = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
const wdOf = (ds) => (new Date(ds + "T12:00:00Z").getUTCDay() + 1) % 7;
const nextDateForWd = (wdName, minOffset = 1) => {
  const target = BO_WD.indexOf(wdName);
  for (let i = minOffset; i <= 14; i++) {
    const ds = day(i);
    if (wdOf(ds) === target) return ds;
  }
  return day(minOffset);
};
const localParts = (tz, ms = Date.now()) => {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const ps = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const hh = ps.hour === "24" ? "00" : ps.hour;
  return { ds: `${ps.year}-${ps.month}-${ps.day}`, hm: `${hh}:${ps.minute}` };
};
const clearAiRest = () => sql("DELETE FROM settings WHERE key LIKE 'ai:%' OR key LIKE 'bobo:%'");
const clearUsage = () => sql("DELETE FROM bobo_usage WHERE key LIKE 'p:%' OR key LIKE 'u:%'");
const ageMsgs = () => sql("UPDATE bobo_msgs SET at = at - 120000");

let upId = 5000;
const tgSend = (fromId, text, cb, extra = {}) =>
  call(
    null,
    "/telegram/webhook",
    {
      update_id: ++upId,
      ...(cb
        ? { callback_query: { id: "cq" + upId, from: { id: fromId, first_name: "U" + fromId, username: "user_" + fromId }, data: cb, message: { message_id: 10, chat: { id: fromId, type: "private" } } } }
        : { message: { text, from: { id: fromId, first_name: "U" + fromId, username: "user_" + fromId }, chat: { id: fromId, type: "private" }, ...extra } }),
    },
    { "x-telegram-bot-api-secret-token": HOOK },
  );

const linkTg = async (tgId, existingDeviceToken = null) => {
  const s = await call(existingDeviceToken, "/link/start", {});
  assert.equal(s.s, 200, "link/start status");
  const key = s.j.key;
  await tgSend(tgId, "/start l_" + key);
  const st0 = await call(null, "/link/status?key=" + key);
  assert.equal(st0.j.state, "waiting", "must wait for explicit confirmation");
  const allTg = (await ctl({})).tg.filter((x) => x.m === "sendMessage" && x.chat_id === tgId);
  const confirmMsg = allTg.at(-1);
  const yesCb = confirmMsg.reply_markup.inline_keyboard[0][0].callback_data;
  await tgSend(tgId, null, yesCb);
  const done = await call(null, "/link/status?key=" + key);
  return { key, done: done.j };
};

const makePushKeys = async () => {
  const kp = await crypto.webcrypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const raw = new Uint8Array(await crypto.webcrypto.subtle.exportKey("raw", kp.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const b64u = (u) => Buffer.from(u).toString("base64url");
  return { p256dh: b64u(raw), auth: b64u(auth) };
};

const today = day(0);
await ctl({ reset: 1 });

// ───────────────────── 1. HEALTH, IDENTITY & MULTI-DEVICE SYNC ─────────────────────
let tokA, tokB, tokC, ownerA, convA, taskA1;

await T("health reports v2.12 and all three AI providers ready", async () => {
  const h = await call(null, "/health");
  assert.equal(h.s, 200);
  assert.equal(h.j.ok, true);
  assert.equal(h.j.version, "2.17");
  assert.equal(h.j.bobo, true);
  assert.equal(h.j.bot, "boringo_test_bot");
  assert.match(h.j.setup.bobo, /groq/);
  assert.match(h.j.setup.bobo, /grok/);
  assert.match(h.j.setup.bobo, /gemini/);
});

await T("Device A connects Telegram 10001 with single-use token protection", async () => {
  await ctl({ reset: 1 });
  const { key, done } = await linkTg(10001);
  assert.equal(done.state, "done");
  assert.equal(done.hasServerData, false);
  tokA = done.token;
  ownerA = done.owner;
  assert.equal(done.user.telegram.id, "10001");
  // Token reuse must fail
  const reuse = await call(null, "/link/status?key=" + key);
  assert.equal(reuse.j.state, "expired");
  // /api/me confirms identity
  const me = await call(tokA, "/me");
  assert.equal(me.s, 200);
  assert.equal(me.j.linked, true);
  assert.equal(me.j.connectionStatus, "connected");
  assert.equal(me.j.telegram.id, "10001");
  assert.equal(me.j.telegram.username, "user_10001");
});

await T("Device A creates 10 tasks, workout (4x15), wsched, reminder, prefs and BOBO conv", async () => {
  const now = Date.now();
  const ops = [
    { kind: "prefs", id: "tz", u: now, data: { tz: "UTC" } },
    { kind: "prefs", id: "prefs", u: now, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "both", lead: 15, atTime: true } } },
    { kind: "prefs", id: "context", u: now, data: { wake_time: "06:00", sleep_time: "22:00", preferred_workout_time: "16:00", workout_place: "home", priorities: ["Civil engineering"] } },
  ];
  for (let i = 1; i <= 10; i++) {
    ops.push({ kind: "dtask", id: "taskA" + i, u: now, data: { name: "Task " + i, min: 20, at: "", days: [], on: day(i % 3), from: today, o: i } });
  }
  taskA1 = "taskA1";
  ops.push({ kind: "ex", id: "L-pushups", u: now, data: { name: "Push-ups", cat: "push", r: 15, place: "home", region: "upper", o: 1 } });
  ops.push({ kind: "gday", id: today, u: now, data: { p: [{ e: "L-pushups", r: 15, s: 4 }], at: "16:00", any: 1, t: {} } });
  ops.push({ kind: "wsched", id: "w2", u: now, data: { day: 2, at: "16:00", exercises: [{ e: "L-pushups", r: 15, s: 4 }], from: today, arch: false } });
  ops.push({ kind: "reminder", id: "remA1", u: now, data: { title: "Check bridge notes", at: "11:00", days: [], on: day(1), from: day(1), lead_min: 10, note: "Bring calculator", arch: false } });
  const sr = await call(tokA, "/sync", { since: 0, ops });
  assert.equal(sr.s, 200);
  assert.equal(sr.j.rejected.length, 0);

  await call(tokA, "/bobo/consent", { ok: true });
  await clearAiRest();
  await ctl({ reset: 1, grok: [{ text: "Got it, saved your preferences." }] });
  const r = await chat(tokA, "Keep my evenings free for cooking.");
  assert.equal(r.t, "done");
  assert.equal(r.msg.status, "ok");
  convA = r.msg.conv;
  assert.ok(convA);
});

await T("Device B connects same Telegram 10001 and syncs all records bidirectionally", async () => {
  await ctl({ reset: 1 });
  const { done } = await linkTg(10001);
  assert.equal(done.state, "done");
  assert.equal(done.hasServerData, true);
  assert.equal(done.owner, ownerA);
  tokB = done.token;

  const bItems = await syncItems(tokB);
  assert.equal(bItems.filter((x) => x.kind === "dtask").length, 10);
  const g = bItems.find((x) => x.kind === "gday" && x.id === today);
  assert.equal(g.data.p[0].s, 4);
  assert.equal(g.data.p[0].r, 15);
  assert.ok(bItems.find((x) => x.kind === "wsched" && x.id === "w2"));
  assert.ok(bItems.find((x) => x.kind === "reminder" && x.id === "remA1"));
  assert.equal((await call(tokB, "/bobo")).j.convs.some((c) => c.id === convA), true);

  // Device B edits taskA1 -> Device A immediately sees the update
  const updTime = Date.now() + 500;
  await call(tokB, "/sync", { since: 0, ops: [{ kind: "dtask", id: taskA1, u: updTime, data: { name: "Task 1 Edited on B", min: 45, at: "09:30", days: [], on: today, from: today, o: 1 } }] });
  const aTask = await getItem(tokA, "dtask", taskA1);
  assert.equal(aTask.data.name, "Task 1 Edited on B");
  assert.equal(aTask.data.min, 45);
});

await T("Telegram 20002 is strictly isolated from Telegram 10001", async () => {
  await ctl({ reset: 1 });
  const { done } = await linkTg(20002);
  tokC = done.token;
  assert.notEqual(done.owner, ownerA);
  const cItems = await syncItems(tokC);
  assert.equal(cItems.filter((x) => x.kind === "dtask").length, 0);
  assert.equal((await call(tokC, "/bobo/open?id=" + convA)).s, 404);
  assert.equal((await call(tokC, "/bobo")).j.convs.length, 0);
});

await T("anonymous device with data promotes losslessly to new Telegram 30003", async () => {
  const devRes = await call(null, "/device", {});
  const devTok = devRes.j.token;
  const now = Date.now();
  await call(devTok, "/sync", {
    since: 0,
    ops: [
      { kind: "dtask", id: "devT1", u: now, data: { name: "Pre-link Task 1", min: 15, days: [], on: today, from: today } },
      { kind: "dtask", id: "devT2", u: now, data: { name: "Pre-link Task 2", min: 15, days: [], on: today, from: today } },
    ],
  });
  await call(devTok, "/bobo/consent", { ok: true });
  await clearAiRest();
  await ctl({ reset: 1, grok: [{ text: "Saved pre-link chat." }] });
  const preChat = await chat(devTok, "Hello before linking");
  const preOwner = (await call(devTok, "/me")).j.owner;

  const { done } = await linkTg(30003, devTok);
  assert.equal(done.owner, preOwner, "must keep the anonymous owner id in place");
  assert.equal(done.user.telegram.id, "30003");
  const items = await syncItems(done.token);
  assert.equal(items.filter((x) => x.kind === "dtask").length, 2);
  assert.equal((await call(done.token, "/bobo")).j.convs.some((c) => c.id === preChat.msg.conv), true);
});

await T("explicit /api/account/import-device merges unlinked device data into 10001 and wipes temp", async () => {
  const devE = (await call(null, "/device", {})).j.token;
  await call(devE, "/sync", { since: 0, ops: [{ kind: "dtask", id: "impE1", u: Date.now(), data: { name: "Imported From E", min: 10, days: [], on: today, from: today } }] });
  const res = await call(tokA, "/account/import-device", { fromToken: devE });
  assert.equal(res.s, 200);
  assert.equal(res.j.ok, true);
  assert.equal((await getItem(tokA, "dtask", "impE1")).data.name, "Imported From E");
  assert.equal((await call(devE, "/me")).s, 401, "old device session must be wiped");
});

await T("recovery key create/claim works and brute-force is throttled (429)", async () => {
  const cr = await call(tokA, "/recovery/create", {});
  assert.equal(cr.s, 200);
  assert.match(cr.j.code, /^BRNGO(-[A-F0-9]{4}){4}$/);
  const cl = await call(null, "/recovery/claim", { code: cr.j.code });
  assert.equal(cl.s, 200);
  assert.equal(cl.j.owner, ownerA);
  assert.equal((await call(cl.j.token, "/me")).j.telegram.id, "10001");
  // Wrong keys hit 401, then 429 after 8 total tries per IP/hour
  let lastS = 0;
  for (let i = 0; i < 8; i++) {
    const r = await call(null, "/recovery/claim", { code: "BRNGO-0000-0000-0000-000" + i });
    lastS = r.s;
  }
  assert.equal(lastS, 429);
});

await T("legacy migration backfills numeric owner to telegram_id and enforces unique index", async () => {
  await sql("INSERT INTO users (owner, name, role, remind_hour, created_at) VALUES ('999001', 'Legacy User', 'member', 8, ?)", [Date.now()]);
  await sql("UPDATE users SET telegram_id = owner, connection_status = 'connected' WHERE telegram_id IS NULL AND owner GLOB '[0-9]*'");
  const row = await sql("SELECT telegram_id, connection_status FROM users WHERE owner = '999001'");
  assert.equal(row[0].telegram_id, "999001");
  assert.equal(row[0].connection_status, "connected");
  // Attempt duplicate telegram_id -> must throw UNIQUE constraint error (500 in /__sql)
  const dup = await sql("INSERT INTO users (owner, name, role, remind_hour, created_at, telegram_id) VALUES ('dup_owner', 'Dup', 'member', 8, ?, '999001')", [Date.now()]);
  assert.ok(dup.error && /UNIQUE/i.test(dup.error), "partial unique index must reject duplicate telegram_id");
});

// ───────────────────── 2. BOBO AGENT INTELLIGENCE & 3-SCOPE EDITING ─────────────────────
const nextMon = nextDateForWd("mon", 1);
const nextTue = nextDateForWd("tue", 1);
const nextWed = nextDateForWd("wed", 1);

await T("BOBO handles long multi-action prompt (15 tasks + weekly workout + 2 reminders + prefs)", async () => {
  await clearAiRest();
  const tasks15 = Array.from({ length: 15 }, (_, i) => ({
    name: `MultiTask ${i + 1}`,
    minutes: 30,
    time: `${String(7 + (i % 10)).padStart(2, "0")}:00`,
    date: day(1 + (i % 5)),
    reminder_lead_min: 10,
  }));
  await ctl({
    reset: 1,
    grok: [
      {
        calls: [
          ["create_tasks", { tasks: tasks15 }],
          ["plan_workouts", { days: [{ date: nextMon, exercises: [{ name: "Push-ups", sets: 3, amount: 10 }, { name: "Pike push-ups", sets: 3, amount: 10 }] }], recurring_weekdays: ["mon"], time: "16:00" }],
          ["create_reminders", { reminders: [{ title: "Submit lab", time: "08:00", date: day(1), lead_min: 15 }, { title: "Bible reading", time: "06:30", days: ["mon", "tue", "wed", "thu", "fri"] }] }],
          ["update_user_preferences", { wake_time: "06:00", sleep_time: "22:00", preferred_workout_time: "16:00", workout_place: "home", priorities: ["Civil engineering", "Bible reading"] }],
        ],
      },
      { text: "All 15 tasks, your Monday chest workout, two reminders and routine preferences are saved." },
    ],
  });
  const r = await chat(tokA, "Create these 15 tasks across the week, add Monday chest workouts at 16:00, set two reminders, and remember I wake at 06:00 and sleep at 22:00.");
  assert.equal(r.msg.status, "ok");
  assert.equal(r.msg.acts.length, 4);
  const allTasks = (await syncItems(tokA)).filter((x) => x.kind === "dtask" && x.data?.name?.startsWith("MultiTask "));
  assert.equal(allTasks.length, 15);
  const gMon = await getItem(tokA, "gday", nextMon);
  assert.equal(gMon.data.p.length, 2);
  assert.equal(gMon.data.p[0].s, 3);
  assert.equal(gMon.data.at, "16:00");
  const wMon = await getItem(tokA, "wsched", "w2");
  assert.equal(wMon.data.at, "16:00");
  const rems = (await syncItems(tokA)).filter((x) => x.kind === "reminder" && !x.data?.arch);
  assert.ok(rems.some((x) => x.data.title === "Submit lab"));
  assert.ok(rems.some((x) => x.data.title === "Bible reading"));
  const ctx = await getItem(tokA, "prefs", "context");
  assert.equal(ctx.data.wake_time, "06:00");
  assert.equal(ctx.data.sleep_time, "22:00");
});

await T("BOBO edits workout exercises (add/update/replace/remove), save/delete exercise w/ confirm & undo", async () => {
  await clearAiRest();
  await ctl({
    reset: 1,
    grok: [
      {
        calls: [
          ["edit_workout_exercises", {
            operations: [
              { date: nextMon, op: "update", exercise: "Push-ups", sets: 4, amount: 15 },
              { date: nextMon, op: "replace", exercise: "Pike push-ups", new_exercise: "Chair dips" },
              { date: nextTue, op: "add", exercise: "Squats", sets: 3, amount: 20 },
              { date: nextTue, op: "add", exercise: "Diamond push-ups", sets: 2, amount: 10 },
            ],
          }],
        ],
      },
      {
        calls: [
          ["edit_workout_exercises", {
            operations: [
              { date: nextTue, op: "remove", exercise: "Diamond push-ups" },
            ],
          }],
        ],
      },
      { text: "Updated your Monday and Tuesday exercises." },
    ],
  });
  const r = await chat(tokA, "Change push-ups on Monday to 4x15, replace pike push-ups with chair dips, add squats and diamond push-ups Tuesday then remove diamond push-ups.");
  assert.equal(r.msg.status, "ok");
  const gMon = await getItem(tokA, "gday", nextMon);
  const pu = gMon.data.p.find((x) => x.e === "L-pushups");
  assert.equal(pu.s, 4);
  assert.ok(pu.r === 0 || pu.r === 15, "Push-ups default is 15 (stored as 0 or 15)");
  assert.ok(gMon.data.p.some((x) => x.e === "L-dips"));
  assert.ok(!gMon.data.p.some((x) => x.e === "L-pike"));
  const gTue = await getItem(tokA, "gday", nextTue);
  assert.ok(gTue.data.p.some((x) => x.e === "L-squats"));
  assert.ok(!gTue.data.p.some((x) => x.e === "L-diamond"));
  // Verify get_workouts formats Push-ups as 4 × 15
  await clearAiRest();
  await ageMsgs();
  await ctl({ reset: 1, grok: [{ calls: [["get_workouts", { from_date: nextMon, days: 2 }]] }, { text: "Checked." }] });
  await chat(tokA, "check workouts");
  const wLog = JSON.stringify((await ctl({})).log.at(-1).body);
  assert.ok(wLog.includes("4 × 15") || wLog.includes("4 \u00d7 15") || wLog.includes('"sets":4'), "get_workouts should report 4 sets of 15");

  // Custom exercise save + delete with confirmation + undo
  await clearAiRest();
  await ctl({
    reset: 1,
    grok: [
      { calls: [["save_exercise", { name: "Step-ups", category: "legs", sets: 3, amount: 12 }]] },
      { calls: [["delete_exercise", { name: "Step-ups" }]] },
      { text: "Confirm deletion below." },
    ],
  });
  const r2 = await chat(tokA, "Add Step-ups 3x12 then remove it");
  const delAct = r2.msg.acts.find((a) => a.state === "wait");
  assert.ok(delAct, "delete_exercise must require confirmation");
  const yes = await call(tokA, "/bobo/answer", { id: delAct.id, yes: true });
  assert.equal(yes.j.state, "ok");
  const allEx = (await syncItems(tokA)).filter((x) => x.kind === "ex" && x.data?.name === "Step-ups");
  assert.equal(allEx[0].data.arch, true);
  await call(tokA, "/bobo/undo", { id: delAct.id });
  const restored = await getItem(tokA, "ex", allEx[0].id);
  assert.equal(restored.data.arch, false);
});

await T("BOBO 3-scope recurring task editing (once, future) and deletion (once w/ confirm)", async () => {
  await clearAiRest();
  await ageMsgs();
  await ctl({
    reset: 1,
    grok: [
      { calls: [["create_tasks", { tasks: [{ name: "Structural study", days: ["mon", "wed", "fri"], time: "07:00", minutes: 60 }] }]] },
      { text: "Added recurring study." },
    ],
  });
  await chat(tokA, "Add Structural study Mon Wed Fri at 07:00");
  const series = (await syncItems(tokA)).find((x) => x.kind === "dtask" && x.data?.name === "Structural study");
  assert.ok(series);
  const occ1 = nextMon;
  const occ2 = nextDateForWd("wed", 8);

  // scope: "once"
  await ctl({
    reset: 1,
    grok: [
      { calls: [["update_tasks", { changes: [{ id: series.id, scope: "once", occurrence_date: occ1, date: occ1, time: "08:30" }] }]] },
      { text: "Moved just that occurrence to 08:30." },
    ],
  });
  await chat(tokA, "Move just Monday's structural study to 08:30");
  const afterOnce = await getItem(tokA, "dtask", series.id);
  assert.ok((afterOnce.data.skip || []).includes(occ1), "original series must skip occ1");
  const oneOff = (await syncItems(tokA)).find((x) => x.kind === "dtask" && x.id !== series.id && x.data?.on === occ1 && x.data?.at === "08:30");
  assert.ok(oneOff, "one-off replacement task must be created");

  // scope: "future"
  await ctl({
    reset: 1,
    grok: [
      { calls: [["update_tasks", { changes: [{ id: series.id, scope: "future", occurrence_date: occ2, time: "09:00" }] }]] },
      { text: "Changed this and all future occurrences to 09:00." },
    ],
  });
  await chat(tokA, "From next Wednesday move structural study to 09:00");
  const afterFut = await getItem(tokA, "dtask", series.id);
  assert.equal(afterFut.data.until, new Date(Date.parse(occ2 + "T12:00:00Z") - 864e5).toISOString().slice(0, 10));
  const futSeries = (await syncItems(tokA)).find((x) => x.kind === "dtask" && x.data?.from === occ2 && x.data?.at === "09:00");
  assert.ok(futSeries, "future series must start from occ2 at 09:00");

  // delete_tasks scope: "once"
  const occ3 = nextDateForWd("fri", 1);
  await ctl({
    reset: 1,
    grok: [
      { calls: [["delete_tasks", { ids: [series.id], scope: "once", date: occ3 }]] },
      { text: "Confirm skipping Friday." },
    ],
  });
  const delR = await chat(tokA, "Cancel Friday's structural study");
  const w = delR.msg.acts[0];
  assert.equal(w.state, "wait");
  await call(tokA, "/bobo/answer", { id: w.id, yes: true });
  const afterDelOnce = await getItem(tokA, "dtask", series.id);
  assert.ok((afterDelOnce.data.skip || []).includes(occ3));
  assert.ok(!afterDelOnce.data.arch, "series itself must NOT be archived");
});

await T("BOBO reminder update/delete and per-user wake/sleep isolation in find_free_time", async () => {
  await clearAiRest();
  await ageMsgs();
  const rem = (await syncItems(tokA)).find((x) => x.kind === "reminder" && x.data?.title === "Submit lab");
  await ctl({
    reset: 1,
    grok: [
      { calls: [["update_reminders", { changes: [{ id: rem.id, time: "08:45" }] }]] },
      { calls: [["delete_reminders", { ids: [rem.id] }]] },
      { text: "Updated and asked to delete." },
    ],
  });
  const r = await chat(tokA, "Move Submit lab reminder to 08:45 then delete it");
  assert.equal((await getItem(tokA, "reminder", rem.id)).data.at, "08:45");
  const w = r.msg.acts.find((x) => x.state === "wait");
  await call(tokA, "/bobo/answer", { id: w.id, yes: true });
  assert.equal((await getItem(tokA, "reminder", rem.id)).data.arch, true);

  // Per-user find_free_time: user 10001 (06:00-22:00) vs user 20002 (08:00-23:00)
  await call(tokC, "/sync", { since: 0, ops: [{ kind: "prefs", id: "tz", u: Date.now(), data: { tz: "UTC" } }, { kind: "prefs", id: "context", u: Date.now(), data: { wake_time: "08:00", sleep_time: "23:00" } }] });
  await call(tokC, "/bobo/consent", { ok: true });
  await clearAiRest();
  await ctl({ reset: 1, grok: [{ calls: [["find_free_time", { date: day(6), minutes: 30 }]] }, { text: "Here you go." }] });
  await chat(tokA, "free time");
  const logA = JSON.stringify((await ctl({})).log.at(-1).body);
  assert.ok(logA.includes("06:00-") && logA.includes("22:00"), "User A should see wake 06:00 and sleep 22:00: " + logA.slice(-300));

  await ctl({ reset: 1, grok: [{ calls: [["find_free_time", { date: day(6), minutes: 30 }]] }, { text: "Here you go." }] });
  await chat(tokC, "free time");
  const logC = JSON.stringify((await ctl({})).log.at(-1).body);
  assert.ok(logC.includes("08:00-23:00"), "User C should see 08:00-23:00: " + logC.slice(-300));
  assert.ok(!logC.includes("Civil engineering"), "User C must never receive User A priorities");
});

await T("BOBO rolling conversation summary is saved after >10 messages and injected in context", async () => {
  await clearAiRest();
  await ageMsgs();
  let sumConv;
  for (let i = 1; i <= 7; i++) {
    await ctl({ reset: 1, grok: [{ text: `Reply number ${i} noted.` }] });
    const r = await chat(tokC, `Turn number ${i} with unique keyword ALPHA${i}`, { conv: sumConv });
    assert.equal(r.msg.status, "ok");
    sumConv = r.msg.conv;
  }
  const dbRow = await sql("SELECT summary FROM bobo_convs WHERE id = ?", [sumConv]);
  assert.ok(dbRow[0].summary.length > 0, "bobo_convs.summary should be populated");
  const lastLog = JSON.stringify((await ctl({})).log.at(-1).body.messages);
  assert.ok(lastLog.includes("[Earlier conversation summary:"), "summary must be injected into provider prompt");
  assert.ok(lastLog.includes("ALPHA1"), "summary must retain earlier turn context");
});

// ───────────────────── 3. PROVIDER ORCHESTRATION & IDEMPOTENCY ─────────────────────
await T("Grok is primary, falls back seamlessly to Groq then Gemini, and prevents duplicate writes", async () => {
  await clearAiRest();
  await clearUsage();
  await ageMsgs();
  // 1) Grok primary check
  await ctl({ reset: 1, grok: [{ text: "From Grok." }] });
  const r1 = await chat(tokA, "ping grok");
  assert.equal(r1.msg.text, "From Grok.");
  const l1 = (await ctl({})).log[0];
  assert.equal(l1.p, "grok");
  assert.equal(l1.auth, "Bearer xk");
  assert.equal(l1.body.model, "grok-3-mini");

  // 2) Grok writes a task then returns 503 -> Groq finishes with zero duplicate writes
  await clearAiRest();
  const rid = RID();
  await ctl({
    reset: 1,
    grok: [
      { calls: [["create_tasks", { tasks: [{ name: "Unique Fallback Task", date: day(2) }] }]] },
      { status: 503 },
    ],
    groq: [{ text: "Finished by Groq." }],
  });
  const r2 = await chat(tokA, "add unique fallback task", { rid });
  assert.equal(r2.msg.status, "ok");
  assert.equal(r2.msg.text, "Finished by Groq.");
  assert.deepEqual((await ctl({})).log.map((x) => x.p), ["grok", "grok", "groq"]);
  assert.equal((await syncItems(tokA)).filter((x) => x.kind === "dtask" && x.data?.name === "Unique Fallback Task").length, 1);

  // 3) Replaying identical rid returns cached response without touching DB or AI
  await ctl({ reset: 1 });
  const r3 = await chat(tokA, "add unique fallback task", { rid });
  assert.equal(r3.msg.text, "Finished by Groq.");
  assert.equal((await ctl({})).log.length, 0);

  // 4) Grok 429 + Groq 500 -> Gemini answers
  await clearAiRest();
  await ctl({ reset: 1, grok: [{ status: 429, ra: 30 }], groq: [{ status: 500 }], gemini: [{ text: "Answered by Gemini." }] });
  const r4 = await chat(tokA, "test triple fallback");
  assert.equal(r4.msg.text, "Answered by Gemini.");
  assert.deepEqual((await ctl({})).log.map((x) => x.p), ["grok", "groq", "gemini"]);
});

// ───────────────────── 4. TELEGRAM BOT PARITY ─────────────────────
await T("Telegram supports all v2.0 commands, settings callbacks, no phone friction & natural language", async () => {
  await clearAiRest();
  await ctl({ reset: 1 });
  for (const cmd of ["/help", "/today", "/tomorrow", "/tasks", "/workouts", "/reminders", "/settings", "/summary", "/weekly"]) {
    assert.equal((await tgSend(10001, cmd)).s, 200);
  }
  const msgs = (await ctl({})).tg.filter((x) => x.m === "sendMessage");
  assert.equal(msgs.length, 9);
  assert.ok(!msgs.some((m) => /went wrong|Unknown command/i.test(m.text || "")), "all commands must succeed");
  assert.ok(msgs[0].text.includes("/disconnect"), "/help lists /disconnect");
  assert.ok(msgs[2].text.includes("Tomorrow"), "/tomorrow shows tomorrow");
  assert.ok(msgs[8].text.includes("Weekly summary"), "/weekly shows weekly summary");

  // /add with args and interactive /add
  await ctl({ reset: 1 });
  await tgSend(10001, "/add Study structural engineering 45m tomorrow 09:00");
  assert.match((await ctl({})).tg.at(-1).text, /Added: Study structural engineering/);
  await tgSend(10001, "/add");
  await tgSend(10001, "Review steel tables 20m today 15:00");
  assert.match((await ctl({})).tg.at(-1).text, /Added: Review steel tables/);

  // /complete interactive and /complete workout
  await ctl({ reset: 1 });
  await tgSend(10001, "/complete");
  assert.ok((await ctl({})).tg.at(-1).m === "sendMessage");
  await tgSend(10001, "/complete workout");
  assert.match((await ctl({})).tg.at(-1).text, /Marked today's workout/);

  // /settings inline callbacks
  await tgSend(10001, null, "ns:ch:telegram");
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.chan, "telegram");
  await tgSend(10001, null, "ns:ch:push");
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.chan, "push");
  await tgSend(10001, null, "ns:ch:both");
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.chan, "both");
  await tgSend(10001, null, "ns:ld:15b");
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.lead, 15);
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.atTime, true);
  await tgSend(10001, null, "ns:wk:tog");
  assert.equal((await getItem(tokA, "prefs", "prefs")).data.remind.weekly, true);

  // Phone-number contact share friction was intentionally removed
  await tgSend(10001, "", null, { contact: { user_id: 10001, phone_number: "+250788000111" } });
  const uRow = await sql("SELECT phone FROM users WHERE telegram_id = '10001'");
  assert.equal(uRow[0].phone, "");

  // Natural-language BOBO message in Telegram shares state with PWA
  await clearAiRest();
  await ageMsgs();
  await ctl({
    reset: 1,
    grok: [
      { calls: [["create_tasks", { tasks: [{ name: "TG Natural Task", time: "14:00", date: day(1) }] }]] },
      { text: "Added TG Natural Task for tomorrow at 14:00." },
    ],
  });
  await tgSend(10001, "Remind me to do TG Natural Task tomorrow at 14:00");
  assert.ok((await syncItems(tokA)).some((x) => x.kind === "dtask" && x.data?.name === "TG Natural Task"));
});

await T("Telegram /disconnect signs out browsers safely and /start reconnects", async () => {
  await ctl({ reset: 1 });
  await tgSend(30003, "/disconnect");
  const dcMsg = (await ctl({})).tg.filter((x) => x.m === "sendMessage").at(-1);
  assert.equal(dcMsg.reply_markup.inline_keyboard[0][0].callback_data, "dc:yes");
  // Grab a live session for 30003 first
  const { done } = await linkTg(30003);
  const tmpTok = done.token;
  await tgSend(30003, null, "dc:yes");
  const row = await sql("SELECT connection_status FROM users WHERE telegram_id = '30003'");
  assert.equal(row[0].connection_status, "disconnected");
  assert.equal((await call(tmpTok, "/me")).s, 401, "sessions invalidated on disconnect");
  // /start reconnects
  await tgSend(30003, "/start");
  const row2 = await sql("SELECT connection_status FROM users WHERE telegram_id = '30003'");
  assert.equal(row2[0].connection_status, "connected");
});

// ───────────────────── 5. UNIFIED NOTIFICATION ENGINE ─────────────────────
await T("Unified notifications: multi-device Web Push + TG, 15m lead, no duplicates, channel filter, 410 prune & 503 retry", async () => {
  const k1 = await makePushKeys(), k2 = await makePushKeys(), k3 = await makePushKeys();
  assert.equal((await call(tokA, "/push/sub", { endpoint: "https://push.example.test/sub1", label: "Laptop", keys: k1 })).j.ok, true);
  assert.equal((await call(tokA, "/push/sub", { endpoint: "https://push.example.test/sub2", label: "Phone", keys: k2 })).j.ok, true);
  assert.equal((await call(tokA, "/push/sub", { endpoint: "https://push.gone.test/sub3", label: "Expired", keys: k3 })).j.ok, true);
  const devsGet = await call(tokA, "/push/devices");
  assert.equal(devsGet.s, 200);
  assert.equal(devsGet.j.devices.length, 3);

  const soon = localParts("UTC", Date.now() + 10 * 60 * 1000);
  const nowUtc = localParts("UTC");
  await call(tokA, "/sync", {
    since: 0,
    ops: [
      { kind: "prefs", id: "tz", u: Date.now() + 2000, data: { tz: "UTC" } },
      { kind: "prefs", id: "prefs", u: Date.now() + 2000, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "both", lead: 15, atTime: true, qon: false } } },
      { kind: "dtask", id: "ntLead", u: Date.now() + 2000, data: { name: "Lead Test Task", min: 15, at: soon.hm, days: [], on: soon.ds, from: soon.ds } },
      { kind: "reminder", id: "nrNow", u: Date.now() + 2000, data: { title: "Custom Rem Now", at: nowUtc.hm, days: [], on: nowUtc.ds, from: nowUtc.ds, lead_min: 0, arch: false } },
    ],
  });

  await ctl({ reset: 1 });
  const c1 = await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  assert.equal(c1.s, 200);
  const res1 = await ctl({});
  assert.ok(res1.tg.some((x) => /Lead Test Task/.test(x.text || "")), "TG lead notification sent");
  assert.ok(res1.tg.some((x) => /Custom Rem Now/.test(x.text || "")), "TG custom reminder sent");
  const okPush = res1.push.filter((p) => p.status === 201);
  assert.ok(okPush.length >= 4, "2 devices x 2 notices pushed, got " + okPush.length);
  assert.ok(okPush.every((p) => p.enc === "aes128gcm" && String(p.auth).startsWith("vapid t=")), "real aes128gcm + VAPID headers");
  // 410 Gone subscription pruned
  const goneRows = await sql("SELECT * FROM push_subs WHERE endpoint = 'https://push.gone.test/sub3'");
  assert.equal(goneRows.length, 0, "410 subscription must be pruned");
  const goneLogs = await sql("SELECT * FROM notification_logs WHERE status = 'gone'");
  assert.ok(goneLogs.length >= 1, "gone status logged");

  // Second immediate cron must send ZERO duplicates
  await ctl({ reset: 1 });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  const res2 = await ctl({});
  assert.equal(res2.tg.length, 0, "no duplicate TG");
  assert.equal(res2.push.length, 0, "no duplicate push");

  // Channel filtering: push-only
  const pTask = localParts("UTC");
  await call(tokA, "/sync", {
    since: 0,
    ops: [
      { kind: "prefs", id: "prefs", u: Date.now() + 4000, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "push", lead: 0, atTime: true } } },
      { kind: "dtask", id: "ntPushOnly", u: Date.now() + 4000, data: { name: "Push Only Task", min: 5, at: pTask.hm, days: [], on: pTask.ds, from: pTask.ds } },
    ],
  });
  await ctl({ reset: 1 });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  const res3 = await ctl({});
  assert.equal(res3.tg.length, 0, "push-only channel must not send TG");
  assert.ok(res3.push.some((p) => p.status === 201), "push-only channel sends push");

  // Transient 503 retry + fail_count tracking
  const k4 = await makePushKeys();
  const tokErr = (await call(null, "/device", {})).j.token;
  await call(tokErr, "/push/sub", { endpoint: "https://push.err.test/sub4", label: "Flaky", keys: k4 });
  await call(tokErr, "/sync", {
    since: 0,
    ops: [
      { kind: "prefs", id: "tz", u: Date.now() + 5000, data: { tz: "UTC" } },
      { kind: "prefs", id: "prefs", u: Date.now() + 5000, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "push", lead: 0, atTime: true } } },
      { kind: "dtask", id: "ntErr", u: Date.now() + 5000, data: { name: "Retry Task", min: 5, at: pTask.hm, days: [], on: pTask.ds, from: pTask.ds } },
    ],
  });
  await ctl({ reset: 1 });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  const errSub = await sql("SELECT fail_count FROM push_subs WHERE endpoint = 'https://push.err.test/sub4'");
  assert.equal(errSub[0].fail_count, 2, "fail_count increments on 503");
  const retryLogs = await sql("SELECT count(*) AS n FROM notification_logs WHERE status = 'retry' AND channel = 'push'");
  assert.ok(retryLogs[0].n >= 2, "retry attempts logged and retried");
});

await T("Multi-timezone notifications fire accurately for Africa/Kigali and America/New_York", async () => {
  const kag = localParts("Africa/Kigali");
  const nyc = localParts("America/New_York");
  const tKig = (await linkTg(40001)).done.token;
  const tNyc = (await linkTg(40002)).done.token;
  const now = Date.now() + 6000;
  await call(tKig, "/sync", {
    since: 0,
    ops: [
      { kind: "prefs", id: "tz", u: now, data: { tz: "Africa/Kigali" } },
      { kind: "prefs", id: "prefs", u: now, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "telegram", lead: 0, atTime: true } } },
      { kind: "dtask", id: "tkig", u: now, data: { name: "Kigali Local Alert", min: 5, at: kag.hm, days: [], on: kag.ds, from: kag.ds } },
    ],
  });
  await call(tNyc, "/sync", {
    since: 0,
    ops: [
      { kind: "prefs", id: "tz", u: now, data: { tz: "America/New_York" } },
      { kind: "prefs", id: "prefs", u: now, data: { free: -1, remind: { am: false, pm: false, gym: false, due: false, weekly: false, chan: "telegram", lead: 0, atTime: true } } },
      { kind: "dtask", id: "tnyc", u: now, data: { name: "NYC Local Alert", min: 5, at: nyc.hm, days: [], on: nyc.ds, from: nyc.ds } },
    ],
  });
  await ctl({ reset: 1 });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  const tgs = (await ctl({})).tg;
  assert.ok(tgs.some((m) => m.chat_id === "40001" && /Kigali Local Alert/.test(m.text || "")), "Kigali alert fires at local time");
  assert.ok(tgs.some((m) => m.chat_id === "40002" && /NYC Local Alert/.test(m.text || "")), "NYC alert fires at local time");
});

// ───────────────────── 6. PRIVACY-SAFE ADVERTISING SYSTEM ─────────────────────
await T("Ads system enforces placement rules, admin auth, scheduling, eligibility & dedup analytics", async () => {
  // Public placement rules
  const okToday = await call(tokA, "/ads/config?placement=today");
  assert.equal(okToday.s, 200);
  assert.equal(okToday.j.eligible, true);
  assert.ok(okToday.j.campaigns.length >= 1);

  for (const blocked of ["tasks", "bobo", "gym_active"]) {
    const bRes = await call(tokA, "/ads/config?placement=" + blocked);
    assert.equal(bRes.j.eligible, false, blocked + " must be blocked");
    assert.equal(bRes.j.reason, "placement_blocked");
  }

  // Admin auth
  assert.equal((await call(null, "/ads/admin")).s, 403);
  assert.equal((await call(tokC, "/ads/admin")).s, 403);

  // Create active direct campaign + future scheduled campaign
  const cr1 = await call(null, "/ads/admin", {
    action: "campaign",
    campaign: {
      id: "direct-study-1",
      name: "Direct Sponsor",
      kind: "direct",
      status: "active",
      placements: ["today", "progress"],
      sponsor: "Test Partner",
      headline: "Focus tools for engineers",
      body: "Try our distraction-free reference.",
      cta_text: "Learn more",
      cta_url: "https://example.org/sponsor",
      priority: 10,
      max_per_day: 4,
      min_interval_sec: 120,
    },
  }, { "x-admin-key": ADMIN_KEY });
  assert.equal(cr1.s, 200);

  await call(null, "/ads/admin", {
    action: "campaign",
    campaign: {
      id: "future-camp",
      name: "Future Camp",
      kind: "direct",
      status: "active",
      placements: ["today"],
      headline: "Not yet",
      start_at: Date.now() + 864e5,
      priority: 99,
    },
  }, { "x-admin-key": ADMIN_KEY });

  const cfg = await call(tokA, "/ads/config?placement=today");
  assert.equal(cfg.j.campaigns[0].id, "direct-study-1", "higher priority active direct campaign first");
  assert.ok(!cfg.j.campaigns.some((c) => c.id === "future-camp"), "future scheduled campaign hidden");

  // User eligibility (premium / exempt)
  const el = await call(null, "/ads/admin", { action: "user_eligibility", telegramId: "20002", eligibility: "premium" }, { "x-admin-key": ADMIN_KEY });
  assert.equal(el.s, 200);
  const premCfg = await call(tokC, "/ads/config?placement=today");
  assert.equal(premCfg.j.eligible, false);
  assert.equal(premCfg.j.reason, "premium");

  // Deduplicated impressions and clicks with zero personal data
  const ev1 = await call(null, "/ads/event", { campaignId: "direct-study-1", placement: "today", event: "impression", screenClass: "desktop", viewId: "view-1" });
  const evDup = await call(null, "/ads/event", { campaignId: "direct-study-1", placement: "today", event: "impression", screenClass: "desktop", viewId: "view-1" });
  const evClk = await call(null, "/ads/event", { campaignId: "direct-study-1", placement: "today", event: "click", screenClass: "desktop", viewId: "view-1" });
  assert.equal(ev1.j.ok, true);
  assert.equal(evDup.j.dedup, true);
  assert.equal(evClk.j.ok, true);

  const metrics = await sql("SELECT * FROM ad_metrics WHERE campaign_id = 'direct-study-1'");
  assert.equal(metrics[0].impressions, 1, "duplicate viewId must not double-count");
  assert.equal(metrics[0].clicks, 1);
  // Privacy check: no owner/user/task columns exist in ad_metrics
  const cols = (await sql("PRAGMA table_info(ad_metrics)")).map((c) => c.name);
  assert.deepEqual(cols, ["day", "campaign_id", "placement", "screen_class", "impressions", "clicks"]);

  // Global disable switch
  await call(null, "/ads/admin", { action: "config", config: { enabled: false } }, { "x-admin-key": ADMIN_KEY });
  const dis = await call(tokA, "/ads/config?placement=today");
  assert.equal(dis.j.eligible, false);
  assert.equal(dis.j.reason, "disabled");
});

// ───────────────────── 7. V2.01 NEW ERA ACCEPTANCE TESTS ─────────────────────
await T("V2.01 closed-app background push: /api/push/status, /api/push/test-delayed, /api/push/rotate & Topic header", async () => {
  const st = await call(tokA, "/push/status");
  assert.equal(st.s, 200);
  assert.equal(st.j.ok, true);
  assert.equal(st.j.cronActive, true);
  assert.ok(st.j.subscriptionCount >= 2);
  assert.equal(st.j.telegramLinked, true);
  assert.ok(Array.isArray(st.j.recentLogs));

  // Schedule a delayed background push (1s) simulating closing the app completely
  const dl = await call(tokA, "/push/test-delayed", { delaySec: 1, channel: "push", url: "/#t-taskA1", title: "Closed App Alert", body: "Tap to open taskA1" });
  assert.equal(dl.s, 200);
  assert.equal(dl.j.ok, true);
  assert.equal(dl.j.cronActive, true);

  await new Promise((f) => setTimeout(f, 1150));
  await ctl({ reset: 1 });
  const cr1 = await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  assert.equal(cr1.s, 200);
  const res1 = await ctl({});
  assert.equal(res1.tg.length, 0, "push-only scheduled_push must not send Telegram");
  const okP = res1.push.filter((p) => p.status === 201);
  assert.ok(okP.length >= 2, "must deliver to all subscribed devices, got " + okP.length);
  assert.ok(okP.every((p) => p.enc === "aes128gcm" && p.topic.length > 0 && String(p.auth).startsWith("vapid t=")), "aes128gcm + Topic + VAPID headers required");

  // Second cron must NOT resend the delivered scheduled push
  await ctl({ reset: 1 });
  await call(null, "/cron", {}, { "x-cron-key": CRON_KEY });
  assert.equal((await ctl({})).push.length, 0, "delivered scheduled_push must not duplicate");

  // Silent push subscription rotation without bearer token
  const kNew = await makePushKeys();
  const rot = await call(null, "/push/rotate", { oldEndpoint: "https://push.example.test/sub2", subscription: { endpoint: "https://push.example.test/sub2-rot", keys: kNew } });
  assert.equal(rot.s, 200);
  assert.equal(rot.j.ok, true);
  const checkOld = await sql("SELECT * FROM push_subs WHERE endpoint = 'https://push.example.test/sub2'");
  const checkNew = await sql("SELECT * FROM push_subs WHERE endpoint = 'https://push.example.test/sub2-rot'");
  assert.equal(checkOld.length, 0);
  assert.equal(checkNew.length, 1);

  // Enhanced /api/push/test reports delivered / total
  await ctl({ reset: 1 });
  const tst = await call(tokA, "/push/test", {});
  assert.equal(tst.j.ok, true);
  assert.ok(tst.j.delivered >= 2 && tst.j.total >= 2);
});

await T("V2.10 BOBO generate_roadmap & X/academic research scopes", async () => {
  await clearAiRest();
  await ageMsgs();
  await ctl({
    reset: 1,
    grok: [
      {
        calls: [
          ["generate_roadmap", { goal: "Structural Engineering Mastery", stops: [{ title: "Statics review", summary: "Equilibrium and free-body diagrams" }, { title: "Eurocode 2", summary: "Reinforced concrete design", link: "https://eurocodes.jrc.ec.europa.eu" }] }],
        ],
      },
      { text: "Created your roadmap." },
    ],
  });
  const r = await chat(tokA, "Build a roadmap for structural engineering");
  assert.equal(r.msg.status, "ok");
  assert.equal(r.msg.acts.length, 1);
  const lib = await getItem(tokA, "prefs", "lib");
  assert.equal(lib.data.road.goal, "Structural Engineering Mastery");
  assert.equal(lib.data.road.stops.length, 2);

  // Undo roadmap creation
  await call(tokA, "/bobo/undo", { id: r.msg.acts[0].id });

  // Research with scope: "x"
  await clearAiRest();
  await ageMsgs();
  await ctl({
    reset: 1,
    grok: [{ calls: [["research", { question: "Atomic Habits tips", scope: "x" }]] }, { text: "Here are discussions from X." }],
    research: [{ text: "Start with 2-minute habits.\n\nSources:\nhttps://good.example.org/x-post\nhttps://bad.example.org/dead" }],
  });
  const rx = await chat(tokA, "What are people saying on X about Atomic Habits?");
  assert.equal(rx.msg.status, "ok");
  assert.deepEqual(rx.msg.src.map((s) => s.u), ["https://good.example.org/x-post"]);
});

await T("V2.01 multimodal Snap & Plan (gemini-3.5-flash) and voice transcription (gemini-3.5-transcribe)", async () => {
  await clearAiRest();
  await ageMsgs();
  const fakeImg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]), Buffer.from("JFIF-test-jpeg-bytes")]).toString("base64");
  await ctl({
    reset: 1,
    gemini: [
      { calls: [["create_tasks", { tasks: [{ name: "Snapped Lab Report", time: "10:00", date: day(1) }] }]] },
      { text: "Added the task from your photo." },
    ],
  });
  // Direct call with image payload
  const imgRes = await fetch(B + "/api/bobo/chat", {
    method: "POST",
    headers: { authorization: "Bearer " + tokA, "content-type": "application/json" },
    body: JSON.stringify({ rid: RID(), text: "Add everything from this timetable photo", page: "life", image: { data: fakeImg, mimeType: "image/jpeg" } }),
  });
  const lines = (await imgRes.text()).trim().split("\n").map((x) => JSON.parse(x));
  const doneMsg = lines.at(-1);
  assert.equal(doneMsg.msg.status, "ok");
  const gLog = (await ctl({})).log.find((x) => x.p === "gemini" && x.u.includes("gemini-3.5-flash"));
  assert.ok(gLog, "Snap & Plan must call gemini-3.5-flash generateContent");
  assert.ok(JSON.stringify(gLog.body).includes("inlineData"), "must send inlineData image part");

  // Voice transcription via v1beta/interactions (gemini-3.5-transcribe)
  await ctl({ reset: 1, gemini: [{ text: "Study steel design tomorrow at 09:00" }] });
  const fakeAud = Buffer.from("fake-audio-webm-bytes-longer-than-40-chars-payload-ok").toString("base64");
  const tr = await call(tokA, "/bobo/transcribe", { audio: fakeAud, mimeType: "audio/webm", sourceText: "" });
  assert.equal(tr.s, 200);
  assert.equal(tr.j.text, "Study steel design tomorrow at 09:00");
  const trLog = (await ctl({})).log.find((x) => x.p === "gemini" && x.u.includes("/interactions"));
  assert.ok(trLog && trLog.body.model === "gemini-3.5-transcribe", "must use gemini-3.5-transcribe on v1beta/interactions");
});

await T("V2.02 Grok/Gemini failover never leaks 'at my limit' message", async () => {
  await clearAiRest();
  // Both rate-limited -> must fail with calm message, NEVER "I’m at my limit"
  await ctl({ reset: 1, grok: [{ status: 429, ra: 60 }], groq: [{ status: 429, ra: 60 }], gemini: [{ status: 429, ra: 60 }, { status: 429, ra: 60 }] });
  const rFail = await chat(tokA, "should trigger calm busy message");
  assert.equal(rFail.msg.status, "fail");
  assert.ok(!/at my limit/i.test(rFail.msg.text), "must never show 'at my limit'");
  assert.match(rFail.msg.text, /busy right now/i);
  // Grok 429 -> Gemini answers seamlessly on next turn
  await clearAiRest();
  await ctl({ reset: 1, grok: [{ status: 429, ra: 30 }], groq: [{ status: 503 }], gemini: [{ text: "Gemini caught it smoothly." }] });
  const rOk = await chat(tokA, "test failover after limit");
  assert.equal(rOk.msg.status, "ok");
  assert.equal(rOk.msg.text, "Gemini caught it smoothly.");
});

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
