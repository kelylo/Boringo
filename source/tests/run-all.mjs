import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const testFile = process.argv[2] || path.join(here, "test.mjs");
const mockFile = process.argv[3] || path.join(here, "mock.mjs");

const bind = process.env.BIND || JSON.stringify({
  GROQ_API_KEY: "gk",
  GEMINI_API_KEY: "mk",
  TELEGRAM_BOT_TOKEN: "bt",
  TELEGRAM_WEBHOOK_SECRET: "h".repeat(20),
  CRON_SECRET: "ck",
  ADMIN_SECRET: "ak",
  APP_URL: "https://compass-cvz.pages.dev",
});

const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1" };

const waitReady = (proc, label, needle) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label} timeout`)), 8000);
    proc.stdout.on("data", (d) => {
      const s = d.toString();
      if (s.includes(needle)) {
        clearTimeout(t);
        resolve();
      }
    });
    proc.stderr.on("data", (d) => process.stderr.write(`[${label}] ` + d));
    proc.on("exit", (code) => {
      clearTimeout(t);
      reject(new Error(`${label} exited early with ${code}`));
    });
  });

const mock = spawn(process.execPath, [mockFile], { env, stdio: ["ignore", "pipe", "pipe"] });
const srv = spawn(process.execPath, [path.join(here, "local-d1.mjs"), root, "8790", "8799"], {
  env: { ...env, BIND: bind },
  stdio: ["ignore", "pipe", "pipe"],
});

try {
  await Promise.all([waitReady(mock, "mock", "mock"), waitReady(srv, "srv", "ready")]);
  await sleep(100);
  const test = spawn(process.execPath, [testFile], { env, stdio: "inherit" });
  const code = await new Promise((r) => test.on("exit", r));
  process.exitCode = code ?? 0;
} finally {
  try { mock.kill(); } catch {}
  try { srv.kill(); } catch {}
}
