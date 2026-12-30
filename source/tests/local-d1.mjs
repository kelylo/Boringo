// Zero-dependency local Cloudflare Worker + SQLite D1 harness using Node 24 built-in node:sqlite.
// Usage: node source/tests/local-d1.mjs <.-dir> [port=8790] [mockPort=8799]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const root = path.resolve(process.argv[2] || ".");
const port = Number(process.argv[3] || 8790);
const mockPort = process.argv[4] ? Number(process.argv[4]) : 0;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

const sqlDb = new DatabaseSync(process.env.SQLITE_FILE || ":memory:");
sqlDb.exec("PRAGMA foreign_keys = OFF; PRAGMA journal_mode = WAL;");

function normParams(params) {
  return params.map((v) => {
    if (v === undefined) return null;
    if (typeof v === "boolean") return v ? 1 : 0;
    return v;
  });
}

function isQuerySql(sql) {
  const s = sql.trim().replace(/^--.*$/gm, "").trim();
  return /^(SELECT|PRAGMA|WITH)\b/i.test(s) || /\bRETURNING\b/i.test(s);
}

let queryCount = 0;

function makeStatement(sql, params = []) {
  return {
    __sql: sql,
    __params: params,
    bind(...args) {
      return makeStatement(sql, normParams(args));
    },
    async first(col) {
      queryCount++;
      const stmt = sqlDb.prepare(sql);
      const row = isQuerySql(sql) ? stmt.get(...params) : undefined;
      if (row === undefined || row === null) return null;
      return col ? (row[col] ?? null) : { ...row };
    },
    async all() {
      queryCount++;
      const stmt = sqlDb.prepare(sql);
      if (!isQuerySql(sql)) {
        const res = stmt.run(...params);
        return { results: [], success: true, meta: { changes: Number(res.changes || 0), last_row_id: Number(res.lastInsertRowid || 0) } };
      }
      const rows = stmt.all(...params).map((r) => ({ ...r }));
      return { results: rows, success: true, meta: { changes: 0 } };
    },
    async run() {
      queryCount++;
      const stmt = sqlDb.prepare(sql);
      if (isQuerySql(sql)) {
        const rows = stmt.all(...params).map((r) => ({ ...r }));
        return { results: rows, success: true, meta: { changes: rows.length } };
      }
      const res = stmt.run(...params);
      return { results: [], success: true, meta: { changes: Number(res.changes || 0), last_row_id: Number(res.lastInsertRowid || 0) } };
    },
  };
}

const DB = {
  prepare(sql) {
    return makeStatement(sql);
  },
  async batch(stmts) {
    const out = [];
    sqlDb.exec("BEGIN IMMEDIATE");
    try {
      for (const s of stmts) {
        queryCount++;
        const st = sqlDb.prepare(s.__sql);
        if (isQuerySql(s.__sql)) {
          const rows = st.all(...s.__params).map((r) => ({ ...r }));
          out.push({ results: rows, success: true, meta: { changes: rows.length } });
        } else {
          const res = st.run(...s.__params);
          out.push({ results: [], success: true, meta: { changes: Number(res.changes || 0), last_row_id: Number(res.lastInsertRowid || 0) } });
        }
      }
      sqlDb.exec("COMMIT");
    } catch (err) {
      try { sqlDb.exec("ROLLBACK"); } catch {}
      throw err;
    }
    return out;
  },
  async exec(sql) {
    sqlDb.exec(sql);
    return { count: 1, duration: 0 };
  },
};

const ASSETS = {
  async fetch(req) {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p.endsWith("/")) p += "index.html";
    let f = path.join(root, p);
    if (!fs.existsSync(f) && fs.existsSync(f + ".html")) f += ".html";
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory() || p.startsWith("/_")) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(fs.readFileSync(f), {
      headers: { "content-type": MIME[path.extname(f)] || "application/octet-stream" },
    });
  },
};

const realFetch = globalThis.fetch.bind(globalThis);
if (mockPort) {
  globalThis.fetch = async (input, init = {}) => {
    const urlStr = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (urlStr.startsWith(`http://127.0.0.1:${mockPort}`) || urlStr.startsWith(`http://localhost:${mockPort}`)) {
      return realFetch(input, init);
    }
    if (urlStr.startsWith(`http://127.0.0.1:${port}`) || urlStr.startsWith(`http://localhost:${port}`)) {
      return realFetch(input, init);
    }
    const headersObj = new Headers(init.headers || (typeof input === "object" && input?.headers) || {});
    let rawBody = "";
    const isBinary = init.body instanceof Uint8Array || init.body instanceof ArrayBuffer || ArrayBuffer.isView(init.body);
    if (init.body !== undefined && init.body !== null) {
      if (isBinary) {
        const u8 = init.body instanceof ArrayBuffer ? new Uint8Array(init.body) : new Uint8Array(init.body.buffer, init.body.byteOffset, init.body.byteLength);
        rawBody = Buffer.from(u8).toString("base64");
      } else {
        rawBody = String(init.body);
      }
    }
    if (urlStr.includes("127.0.0.1:8793")) return realFetch(urlStr);
    const r = await realFetch(`http://127.0.0.1:${mockPort}/x`, {
      method: "POST",
      headers: {
        "x-url": urlStr,
        "x-method": String(init.method || "GET").toUpperCase(),
        "x-auth": headersObj.get("authorization") || headersObj.get("x-goog-api-key") || "",
        "x-content-encoding": headersObj.get("content-encoding") || "",
        "x-topic": headersObj.get("topic") || "",
        "x-binary": isBinary ? "1" : "0",
        "content-type": headersObj.get("content-type") || "text/plain",
      },
      body: rawBody,
    });
    const text = await r.text();
    const resHeaders = { "content-type": "application/json" };
    if (r.headers.get("retry-after")) resHeaders["retry-after"] = r.headers.get("retry-after");
    return new Response(text, { status: r.status, headers: resHeaders });
  };
}

const workerPath = path.join(root, "_worker.js");
const mod = await import(pathToFileURL(workerPath).href + "?t=" + Date.now());
const worker = mod.default;

const bindEnv = JSON.parse(process.env.BIND || "{}");
const env = { DB, ASSETS, ...bindEnv };

let lastCount = 0;

const server = http.createServer(async (req, res) => {
  try {
    const urlStr = `http://127.0.0.1:${port}${req.url || "/"}`;
    const pathname = new URL(urlStr).pathname;
    if (pathname === "/__count") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end(String(lastCount));
      return;
    }
    if (pathname === "/__sql" && req.method === "POST") {
      let b = "";
      for await (const chunk of req) b += chunk;
      const { sql, params = [], exec = false } = JSON.parse(b || "{}");
      if (exec) {
        sqlDb.exec(sql);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
      const st = sqlDb.prepare(sql);
      const out = isQuerySql(sql) ? st.all(...normParams(params)) : st.run(...normParams(params));
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(out, (_, v) => (typeof v === "bigint" ? Number(v) : v)));
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyBuf = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v === undefined) continue;
      if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
      else headers.set(k, v);
    }
    const fetchReq = new Request(urlStr, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : bodyBuf,
    });
    const bg = [];
    const ctx = {
      waitUntil(p) {
        bg.push(Promise.resolve(p).catch((e) => console.error("waitUntil error", e)));
      },
      passThroughOnException() {},
    };
    const before = queryCount;
    const resp = await worker.fetch(fetchReq, env, ctx);
    if (pathname === "/api/bobo/chat") {
      // Wait for stream to complete cleanly
      const outHeaders = {};
      resp.headers.forEach((v, k) => { outHeaders[k] = v; });
      res.writeHead(resp.status, outHeaders);
      if (resp.body) {
        const reader = resp.body.getReader();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          res.write(value);
        }
      }
      await Promise.allSettled(bg);
      lastCount = queryCount - before;
      res.end();
      return;
    }
    const arr = await resp.arrayBuffer();
    await Promise.allSettled(bg);
    lastCount = queryCount - before;
    const outHeaders = {};
    resp.headers.forEach((v, k) => { outHeaders[k] = v; });
    res.writeHead(resp.status, outHeaders);
    res.end(Buffer.from(arr));
  } catch (err) {
    console.error("harness error", err);
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err?.message || err) }));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log("ready", port);
});
