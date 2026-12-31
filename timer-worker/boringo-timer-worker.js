// Boringo Timer Worker (boringo-timer)
// Wakes Boringo's reminder & background notification engine every minute.
// Cron Trigger required in Cloudflare: * * * * *
//
// Reads APP_URL1 and/or APP_URL (unique values); falls back to https://boringo.kelylo.workers.dev.
// If CRON_SECRET is set in Cloudflare Variables & Secrets, it overrides the default.

const DEFAULT_APP_URL = "https://boringo.kelylo.workers.dev";
const DEFAULT_CRON_KEY = "brg-cron-2026-9f4e7c1a8b3d5e2f";

async function pingOne(appUrl, cronKey) {
  const target = appUrl + "/api/cron";
  let lastStatus = 0;
  let bodyText = "";

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(target, {
        method: "POST",
        headers: { "x-cron-key": cronKey },
      });
      lastStatus = res.status;
      bodyText = await res.text().catch(() => "");
      if (res.ok) {
        let boringo = bodyText;
        try { boringo = JSON.parse(bodyText); } catch {}
        return { ok: true, status: lastStatus, target, attempt, boringo };
      }
      console.error(`Boringo cron attempt ${attempt} (${target}) answered`, res.status, bodyText.slice(0, 200));
      if (res.status < 500) {
        return { ok: false, status: lastStatus, target, attempt, boringo: bodyText.slice(0, 200) };
      }
    } catch (err) {
      console.error(`Boringo cron attempt ${attempt} (${target}) error`, err);
      bodyText = String(err?.message || err);
    }
    if (attempt === 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  return { ok: false, status: lastStatus || 0, target, attempt: 2, boringo: bodyText.slice(0, 200) };
}

async function pingCron(env) {
  const cronKey = String(env?.CRON_SECRET || DEFAULT_CRON_KEY);
  const urls = [...new Set(
    [env?.APP_URL1, env?.APP_URL]
      .map((u) => String(u || "").trim().replace(/\/+$/, ""))
      .filter((u) => /^https:\/\//i.test(u))
  )];
  const targets = urls.length ? urls : [DEFAULT_APP_URL];
  const results = await Promise.all(targets.map((u) => pingOne(u, cronKey)));
  return results.length === 1
    ? results[0]
    : { ok: results.every((r) => r.ok), targets: results };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pingCron(env));
  },

  async fetch(request, env) {
    const result = await pingCron(env);
    return new Response(JSON.stringify(result, null, 2), {
      status: result.ok ? 200 : 502,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  },
};
