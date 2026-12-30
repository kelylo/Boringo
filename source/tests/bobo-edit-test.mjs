import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

function makeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = OFF;");
  const norm = (a) => a.map((v) => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : v));
  const prep = (sql) => {
    let args = [];
    const st = {
      bind(...a) { args = norm(a); return st; },
      async first() { return db.prepare(sql).get(...args) ?? null; },
      async all() { return { results: db.prepare(sql).all(...args), success: true }; },
      async run() {
        const r = db.prepare(sql).run(...args);
        return { success: true, meta: { changes: Number(r.changes || 0), last_row_id: Number(r.lastInsertRowid || 0) } };
      },
    };
    return st;
  };
  return { prepare: prep, async batch(sts) { const out = []; for (const s of sts) out.push(await s.run()); return out; }, async exec(q) { db.exec(q); } };
}

const here = path.dirname(fileURLToPath(import.meta.url));
const up = path.resolve(here, "../../.");
const worker = (await import(pathToFileURL(path.join(up, "_worker.js")).href)).default;

// Intercept Gemini calls with deterministic replies echoing last user message
const seenPayloads = [];
const origFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.includes("generativelanguage.googleapis.com")) {
    const body = JSON.parse(init?.body || "{}");
    const lastUser = (body.contents || []).filter((c) => c.role === "user").at(-1)?.parts?.[0]?.text || "";
    seenPayloads.push(body);
    return new Response(JSON.stringify({
      candidates: [{ content: { role: "model", parts: [{ text: `Reply to: ${lastUser}` }] } }],
      usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10 },
    }), { status: 200, headers: { "content-type": "application/json" } });
  }
  return origFetch(url, init);
};

const env = {
  DB: makeD1(),
  GEMINI_API_KEY: "test-gemini-key",
  AI_PRIMARY: "gemini",
};
const ctx = { waitUntil: () => {} };
const call = (p, body, tok) => worker.fetch(new Request("https://boringo.pages.dev" + p, {
  method: body ? "POST" : "GET",
  headers: { "content-type": "application/json", ...(tok ? { authorization: "Bearer " + tok } : {}) },
  ...(body ? { body: JSON.stringify(body) } : {}),
}), env, ctx);

async function chatStream(tok, payload) {
  const res = await call("/api/bobo/chat", payload, tok);
  assert.equal(res.status, 200);
  const txt = await res.text();
  const lines = txt.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const start = lines.find((l) => l.t === "start") || {};
  const end = lines.at(-1) || {};
  return { ...end, conv: end.conv || start.conv, lines };
}

let tok, conv1, conv2, m1Id, m2Id;

try {
  // 1. Register & grant consent
  const reg = await (await call("/api/auth/register", { email: "editor@example.com", password: "password123", name: "EditUser" })).json();
  tok = reg.token;
  await call("/api/bobo/consent", { ok: true }, tok);

  // 2. Create unrelated conversation conv2
  const rOther = await chatStream(tok, { rid: "a000000000000001", text: "Keep this conversation safe" });
  conv2 = rOther.conv;

  // 3. Create 2-turn conversation conv1
  const r1 = await chatStream(tok, { rid: "b000000000000001", text: "Original first question" });
  conv1 = r1.conv;
  await chatStream(tok, { rid: "b000000000000002", conv: conv1, text: "Follow up question" });

  let open1 = await (await call(`/api/bobo/open?id=${conv1}`, null, tok)).json();
  if (!open1.msgs) console.log("DEBUG r1:", JSON.stringify(r1), "open1:", JSON.stringify(open1));
  assert.equal(open1.msgs.length, 4, "conv1 should have 4 messages (2 user + 2 assistant)");
  m1Id = open1.msgs[0].id;
  m2Id = open1.msgs[2].id;
  console.log("ok   Created conv1 (4 msgs) and unrelated conv2");

  // 4. Edit LATEST message (u2) -> replaces old u2 + a2, preserves u1 + a1, zero duplicates
  await chatStream(tok, { rid: "b000000000000003", conv: conv1, text: "Edited second question", editId: m2Id, editRid: "b000000000000002" });
  let open2 = await (await call(`/api/bobo/open?id=${conv1}`, null, tok)).json();
  assert.equal(open2.msgs.length, 4, "editing latest message must keep total at 4 (no duplicates)");
  assert.equal(open2.msgs[0].text, "Original first question");
  assert.equal(open2.msgs[2].text, "Edited second question");
  assert.match(open2.msgs[3].text, /Edited second question/);
  console.log("ok   Editing latest user message regenerates reply with zero duplicates");

  // 5. Edit FIRST message (u1) -> truncates u1+a1+u2+a2, clears stale summary, updates title
  await env.DB.prepare("UPDATE bobo_convs SET summary = 'stale summary' WHERE id = ?").bind(conv1).run();
  await chatStream(tok, { rid: "b000000000000004", conv: conv1, text: "Brand new first message", editId: m1Id, editRid: "b000000000000001" });
  let open3 = await (await call(`/api/bobo/open?id=${conv1}`, null, tok)).json();
  assert.equal(open3.msgs.length, 2, "editing first message must drop dependent later turns");
  assert.equal(open3.msgs[0].text, "Brand new first message");
  assert.match(open3.msgs[1].text, /Brand new first message/);
  assert.equal(open3.title, "Brand new first message", "title should update when editing first message");
  const cRow = await env.DB.prepare("SELECT summary FROM bobo_convs WHERE id = ?").bind(conv1).first();
  assert.equal(cRow.summary, "", "stale rolling summary must be cleared on edit");
  console.log("ok   Editing earlier message truncates dependent turns, updates title & clears summary");

  // 6. Verify unrelated conversation conv2 is completely untouched
  let openOther = await (await call(`/api/bobo/open?id=${conv2}`, null, tok)).json();
  assert.equal(openOther.msgs.length, 2);
  assert.equal(openOther.msgs[0].text, "Keep this conversation safe");
  console.log("ok   Unrelated conversation remains intact");

  console.log("\n4 passed, 0 failed");
} finally {
  globalThis.fetch = origFetch;
}
