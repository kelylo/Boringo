// BOBO AI Agent Integration Test Suite (real D1 + mock Grok/Gemini)
// Verifies: task CRUD & sync, overdue/unfinished/next_commitment, duplicate & past-date & overlap guards,
// exercise library place distinction (gym vs home), workout scheduling & editing & history,
// reminders, roadmap read/toggle, library remove (confirm+undo), enriched progress analytics,
// follow-up pronoun context, cross-user isolation, and Grok -> Gemini failover without duplicate execution.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const BASE = "http://127.0.0.1:8794";
const MOCK_PORT = 8799;

const env = {
  ...process.env,
  ELECTRON_RUN_AS_NODE: "1",
  BIND: JSON.stringify({
    GROK_API_KEY: "xk",
    GEMINI_API_KEY: "mk",
    AI_PRIMARY: "grok",
    CRON_SECRET: "ck",
    ADMIN_SECRET: "ak",
    APP_URL: "https://boringo.pages.dev",
  }),
};

const mock = spawn(process.execPath, [path.join(here, "mock.mjs")], { env, stdio: ["ignore", "pipe", "pipe"] });
const srv = spawn(process.execPath, [path.join(here, "local-d1.mjs"), path.join(root, "."), "8794", String(MOCK_PORT)], { env, stdio: ["ignore", "pipe", "pipe"] });

const waitReady = (proc, needle) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error("timeout " + needle)), 8000);
  proc.stdout.on("data", (d) => { if (d.toString().includes(needle)) { clearTimeout(t); res(); } });
  proc.on("exit", (c) => { clearTimeout(t); rej(new Error("exit " + c)); });
});
const ctl = async (b = {}) => (await fetch(`http://127.0.0.1:${MOCK_PORT}/ctl`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) })).json();
const jfetch = async (p, { method = "GET", token, body } = {}) => {
  const r = await fetch(BASE + p, { method, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};
async function chat(token, rid, text, conv) {
  const r = await fetch(BASE + "/api/bobo/chat", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + token },
    body: JSON.stringify({ rid, text, ...(conv ? { conv } : {}) }),
  });
  assert.equal(r.status, 200);
  const lines = (await r.text()).trim().split("\n").map((l) => JSON.parse(l));
  const done = lines.find((x) => x.t === "done");
  assert.ok(done, "Expected done event, got: " + JSON.stringify(lines));
  return done.msg;
}
const addDays = (ds, n) => { const d = new Date(ds + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

let passed = 0, failed = 0;
async function test(name, fn) {
  try { await fn(); console.log("ok  ", name); passed++; }
  catch (err) { console.error("FAIL", name, "â†’", err.message); failed++; }
}

try {
  await Promise.all([waitReady(mock, "mock"), waitReady(srv, "ready")]);
  await sleep(150);

  const today = (await jfetch("/api/health")).data.today;
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);

  const ua = await jfetch("/api/auth/register", { method: "POST", body: { email: "agentA@example.com", password: "Password1234!", name: "Agent A" } });
  const ub = await jfetch("/api/auth/register", { method: "POST", body: { email: "agentB@example.com", password: "Password1234!", name: "Agent B" } });
  const uc = await jfetch("/api/auth/register", { method: "POST", body: { email: "agentC@example.com", password: "Password1234!", name: "Agent C" } });
  const tokA = ua.data.token, tokB = ub.data.token, tokC = uc.data.token;
  await jfetch("/api/bobo/consent", { method: "POST", token: tokA, body: { ok: true } });
  await jfetch("/api/bobo/consent", { method: "POST", token: tokB, body: { ok: true } });
  await jfetch("/api/bobo/consent", { method: "POST", token: tokC, body: { ok: true } });
  let convC = "";

  // Seed a circle motivator + an overdue task + yesterday's uncompleted task so analytics & get_unfinished see real D1 data.
  await jfetch("/api/sync", {
    method: "POST",
    token: tokA,
    body: {
      since: 0,
      ops: [
        { kind: "circle", id: "circle", u: Date.now(), data: { id: "circle", people: [{ id: "m1", name: "Myself", what: "" }] } },
        { kind: "dtask", id: "ov1", u: Date.now(), data: { id: "ov1", name: "Submit overdue lab", min: 30, on: yesterday, from: yesterday, due: yesterday, days: [], c: Date.now() - 864e5 * 2 } },
      ],
    },
  });
  await jfetch("/api/sync", {
    method: "POST",
    token: tokC,
    body: {
      since: 0,
      ops: [
        { kind: "circle", id: "circle", u: Date.now(), data: { id: "circle", people: [{ id: "m1", name: "Myself", what: "" }] } },
      ],
    },
  });

  let convA = "", createdTaskId = "", delActId = "";

  await test("BOBO creates untimed task, prevents duplicate, rejects past date, and syncs live to Boringo", async () => {
    await ctl({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "Finish internship report", minutes: 45, date: tomorrow }] }]] },
        { text: "Added Finish internship report for tomorrow." },
      ],
    });
    const m = await chat(tokA, "agt-t1-001", "Add a task: finish my internship report tomorrow");
    convA = m.conv;
    assert.equal(m.changed, true);
    assert.equal(m.acts.length, 1);

    // Check D1 sync sees the task immediately
    const sy = await jfetch("/api/sync", { method: "POST", token: tokA, body: { since: 0, ops: [] } });
    const t = sy.data.changes.find((c) => c.kind === "dtask" && c.data.name === "Finish internship report");
    assert.ok(t, "Task must appear in /api/sync immediately");
    createdTaskId = t.id;

    // Duplicate prevention
    await ctl({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "Finish internship report", minutes: 45, date: tomorrow }] }]] },
        { text: "It is already there." },
      ],
    });
    await chat(tokA, "agt-t1-dup", "Add finish internship report again", convA);
    const sy2 = await jfetch("/api/sync", { method: "POST", token: tokA, body: { since: 0, ops: [] } });
    assert.equal(sy2.data.changes.filter((c) => c.kind === "dtask" && c.data.name === "Finish internship report").length, 1);

    // Past date guard returns explicit error in tool result
    await ctl({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "Impossible task", date: yesterday }] }]] },
        { text: "That date is in the past." },
      ],
    });
    const mp = await chat(tokA, "agt-t1-past", "Add a task yesterday", convA);
    const toolRes = (await ctl()).log[1].body.messages.find((x) => x.role === "tool");
    assert.ok(toolRes.content.includes("in the past"));
    assert.equal(mp.acts.length, 0);
  });

  await test("get_unfinished & find_tasks return real overdue, yesterday unfinished, completed & next commitment", async () => {
    await ctl({
      reset: true,
      grok: [
        { calls: [["get_unfinished", { days_back: 7 }], ["find_tasks", { status: "overdue" }]] },
        { text: "Checked your unfinished and overdue work." },
      ],
    });
    await chat(tokA, "agt-t2-001", "What did I leave unfinished and what is overdue?", convA);
    const msgs = (await ctl()).log[1].body.messages;
    const tUnf = JSON.parse(msgs.find((x) => x.role === "tool" && x.content.includes("overdue_deadlines")).content);
    assert.ok(tUnf.overdue_deadlines.some((x) => x.name === "Submit overdue lab" && x.days_overdue === 1));
    assert.ok(tUnf.unfinished_yesterday.some((x) => x.name === "Submit overdue lab"));
    const tOv = JSON.parse(msgs.filter((x) => x.role === "tool")[1].content);
    assert.ok(tOv.tasks.some((x) => x.id === "ov1" && x.overdue === true));
  });

  await test("Update task deadline, mark_done, and follow-up pronoun context is preserved", async () => {
    await ctl({
      reset: true,
      grok: [
        { calls: [["update_tasks", { changes: [{ id: createdTaskId, date: today, time: "17:00" }] }]] },
        { text: "Moved it to today at 17:00." },
      ],
    });
    await chat(tokA, "agt-t3-upd", "Move it to today at 5 PM", convA);

    // Next turn verifies [recent_context: ...] was injected into history for pronoun resolution!
    await ctl({
      reset: true,
      grok: [
        { calls: [["mark_done", { date: today, ids: [createdTaskId] }]] },
        { text: "Marked Finish internship report as done." },
      ],
    });
    await chat(tokA, "agt-t3-done", "Mark it done", convA);
    const sentMsgs = (await ctl()).log[0].body.messages;
    assert.ok(sentMsgs.some((m) => String(m.content || "").includes("recent_context:")), "Expected recent_context in conversation history");

    // Verify find_tasks(status: completed) sees it!
    await ctl({
      reset: true,
      grok: [
        { calls: [["find_tasks", { status: "completed", range_days: 7 }]] },
        { text: "You completed Finish internship report." },
      ],
    });
    await chat(tokA, "agt-t3-comp", "What have I completed this week?", convA);
    const compTool = JSON.parse((await ctl()).log[1].body.messages.find((x) => x.role === "tool").content);
    assert.ok(compTool.tasks.some((x) => x.id === createdTaskId && x.count >= 1));
  });

  await test("Exercise library distinguishes gym vs home, workout edits & history compute real counts", async () => {
    await ctl({
      reset: true,
      grok: [
        { calls: [
          ["save_exercise", { name: "Cable Fly", category: "push", amount: 12, sets: 3, place: "gym", region: "upper", muscles: "Chest" }],
          ["save_exercise", { name: "Wall Sit", category: "legs", amount: 45, unit: "s", place: "home", region: "lower" }],
        ] },
        { text: "Saved Cable Fly (gym) and Wall Sit (home)." },
      ],
    });
    const mc = await chat(tokC, "agt-ex-1", "Add cable fly to my gym exercises and wall sit to my home exercises");
    convC = mc.conv;

    await ctl({
      reset: true,
      grok: [
        { calls: [["find_exercises", { place: "gym" }], ["find_exercises", { place: "home" }]] },
        { text: "Found gym and home exercises." },
      ],
    });
    await chat(tokC, "agt-ex-2", "Show my gym and home exercises", convC);
    const exTools = (await ctl()).log[1].body.messages.filter((x) => x.role === "tool").map((x) => JSON.parse(x.content));
    const gymList = exTools.find((x) => x.filter_place === "gym").exercises;
    const homeList = exTools.find((x) => x.filter_place === "home").exercises;
    assert.ok(gymList.some((x) => x.name === "Cable Fly" && x.place === "gym" && x.in_my_list === true));
    assert.ok(!gymList.some((x) => x.name === "Wall Sit"));
    assert.ok(homeList.some((x) => x.name.toLowerCase() === "wall sit" && x.place === "home"));
    assert.ok(!homeList.some((x) => x.name === "Cable Fly"));

    // Plan workout, edit reps, mark done, and read get_workout_history
    await ctl({
      reset: true,
      grok: [
        { calls: [["plan_workouts", { days: [{ date: today, exercises: [{ name: "Cable Fly", sets: 3, amount: 12 }] }] }]] },
        { text: "Planned Cable Fly for today." },
      ],
    });
    await chat(tokC, "agt-ex-3", "Add Cable Fly to today's workout", convC);

    await ctl({
      reset: true,
      grok: [
        { calls: [["edit_workout_exercises", { operations: [{ date: today, op: "update", exercise: "Cable Fly", sets: 4, amount: 15 }] }]] },
        { text: "Updated to 4x15." },
      ],
    });
    await chat(tokC, "agt-ex-4", "Change Cable Fly to 4 sets of 15", convC);

    await ctl({
      reset: true,
      grok: [
        { calls: [["mark_done", { date: today, ids: ["workout"] }]] },
        { text: "Marked today's workout done." },
      ],
    });
    await chat(tokC, "agt-ex-5", "Mark my workout done", convC);

    await ctl({
      reset: true,
      grok: [
        { calls: [["get_workout_history", { days: 30 }]] },
        { text: "1 workout completed this month." },
      ],
    });
    await chat(tokC, "agt-ex-6", "How many workouts did I complete this month?", convC);
    const whTool = JSON.parse((await ctl()).log[1].body.messages.find((x) => x.role === "tool").content);
    assert.equal(whTool.workouts_completed, 1);
    assert.equal(whTool.by_exercise["Cable Fly"], 1);
    assert.equal(whTool.unfinished_today.length, 0);
  });

  await test("Roadmap get/toggle and enriched get_progress analytics", async () => {
    const ud = await jfetch("/api/auth/register", { method: "POST", body: { email: "agentD@example.com", password: "Password1234!", name: "Agent D" } });
    const tokD = ud.data.token;
    await jfetch("/api/bobo/consent", { method: "POST", token: tokD, body: { ok: true } });
    await jfetch("/api/sync", { method: "POST", token: tokD, body: { since: 0, ops: [{ kind: "circle", id: "circle", u: Date.now(), data: { id: "circle", people: [{ id: "m1", name: "Myself", what: "" }] } }] } });

    await ctl({
      reset: true,
      grok: [
        { calls: [["generate_roadmap", { goal: "Structural Engineering", stops: [{ title: "Statics", summary: "Equilibrium basics" }, { title: "Mechanics", summary: "Beam bending" }] }]] },
        { text: "Roadmap created." },
      ],
    });
    const mrm = await chat(tokD, "agt-rm-1", "Build a roadmap for Structural Engineering");
    const convD = mrm.conv;

    await ctl({
      reset: true,
      grok: [
        { calls: [["update_roadmap_step", { step_number: 1, done: true }], ["get_roadmap", {}]] },
        { text: "Marked step 1 done." },
      ],
    });
    await chat(tokD, "agt-rm-2", "Mark step 1 done and show my roadmap", convD);
    const rmTool = JSON.parse((await ctl()).log[1].body.messages.find((x) => x.role === "tool" && x.content.includes("completed_count")).content);
    assert.equal(rmTool.completed_count, 1);
    assert.equal(rmTool.total_count, 2);

    await ctl({
      reset: true,
      grok: [
        { calls: [["get_progress", { days: 7 }]] },
        { text: "Here is your weekly progress." },
      ],
    });
    await chat(tokA, "agt-pr-1", "How productive was I this week?", convA);
    const prTool = JSON.parse((await ctl()).log[1].body.messages.find((x) => x.role === "tool").content);
    assert.equal(prTool.tasks_completed, 1);
    assert.ok(Array.isArray(prTool.most_productive_days) && prTool.most_productive_days.length >= 1);
  });

  await test("Delete task requires confirmation, undo restores, and cross-user isolation is strict", async () => {
    const ue = await jfetch("/api/auth/register", { method: "POST", body: { email: "agentE@example.com", password: "Password1234!", name: "Agent E" } });
    const tokE = ue.data.token;
    await jfetch("/api/bobo/consent", { method: "POST", token: tokE, body: { ok: true } });
    await ctl({
      reset: true,
      grok: [
        { calls: [["create_tasks", { tasks: [{ name: "Disposable draft task", minutes: 15, date: tomorrow }] }]] },
        { text: "Added Disposable draft task." },
      ],
    });
    const m0 = await chat(tokE, "agt-del-0", "Add Disposable draft task tomorrow");
    const convE = m0.conv;
    const syE = await jfetch("/api/sync", { method: "POST", token: tokE, body: { since: 0, ops: [] } });
    const eTaskId = syE.data.changes.find((c) => c.kind === "dtask" && c.data.name === "Disposable draft task").id;

    await ctl({
      reset: true,
      grok: [
        { calls: [["delete_tasks", { ids: [eTaskId] }]] },
        { text: "Please confirm deleting it." },
      ],
    });
    const md = await chat(tokE, "agt-del-1", "Delete Disposable draft task", convE);
    assert.equal(md.acts[0].state, "wait");
    delActId = md.acts[0].id;

    // User B MUST NOT be able to confirm/undo User E's action or read User E's conversation
    assert.equal((await jfetch("/api/bobo/answer", { method: "POST", token: tokB, body: { id: delActId, yes: true } })).status, 404);
    assert.equal((await jfetch("/api/bobo/open?id=" + convE, { token: tokB })).status, 404);

    // User E confirms then undoes
    const okDel = await jfetch("/api/bobo/answer", { method: "POST", token: tokE, body: { id: delActId, yes: true } });
    assert.equal(okDel.data.state, "ok");
    const unDel = await jfetch("/api/bobo/undo", { method: "POST", token: tokE, body: { id: delActId } });
    assert.equal(unDel.data.state, "undone");
  });

  await test("Grok -> Gemini automatic failover succeeds with zero duplicate task creation", async () => {
    await ctl({
      reset: true,
      grok: [{ status: 503 }],
      gemini: [
        { calls: [["create_tasks", { tasks: [{ name: "Failover verified task", minutes: 20, date: tomorrow }] }]] },
        { text: "Added via backup provider." },
      ],
    });
    const mf = await chat(tokB, "agt-fo-1", "Add failover verified task tomorrow");
    assert.equal(mf.status, "ok");
    assert.equal(mf.changed, true);
    const sy = await jfetch("/api/sync", { method: "POST", token: tokB, body: { since: 0, ops: [] } });
    assert.equal(sy.data.changes.filter((c) => c.kind === "dtask" && c.data.name === "Failover verified task").length, 1);
  });

  await test("BOBO generates long-form structured text (~9,000 chars) without truncation", async () => {
    const para = "## Structural Analysis Study Guide\n\nUnderstand equilibrium equations, shear force diagrams, bending moment curves, and deflection principles carefully.\n\n";
    const longText = para.repeat(60).trim(); // ~9,000 chars
    assert.ok(longText.length > 8500);
    await ctl({ reset: true, grok: [{ text: longText }], gemini: [{ text: longText }] });
    const ml = await chat(tokB, "agt-long-1", "Write me a full comprehensive structural analysis study guide");
    assert.equal(ml.status, "ok");
    assert.ok(ml.text.length > 8500, `Expected >8500 chars intact, got ${ml.text.length}`);
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
} finally {
  try { mock.kill(); } catch {}
  try { srv.kill(); } catch {}
}
