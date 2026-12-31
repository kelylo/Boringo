// Boringo Timer Worker (boringo-timer)
// Wakes Boringo's reminder & background notification engine every minute.
// Cron Trigger required in Cloudflare: * * * * *
//
// No secrets or variables are required — defaults are preconfigured for https://boringo.kelylo.workers.dev.
// (If you set APP_URL1, APP_URL, or CRON_SECRET in Cloudflare Variables & Secrets, those override the defaults.)

const DEFAULT_APP_URL = "https://boringo.kelylo.workers.dev";
const DEFAULT_CRON_KEY = "brg-cron-2026-9f4e7c1a8b3d5e2f";

async function pingCron(env) {
  const appUrl = String(env?.APP_URL1 || env?.APP_URL || DEFAULT_APP_URL).replace(/\/+$/, "");
  const cronKey = String(env?.CRON_SECRET || DEFAULT_CRON_KEY);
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
      console.error(`Boringo cron attempt ${attempt} answered`, res.status, bodyText.slice(0, 200));
      if (res.status < 500) {
        return { ok: false, status: lastStatus, target, attempt, boringo: bodyText.slice(0, 200) };
      }
    } catch (err) {
      console.error(`Boringo cron attempt ${attempt} error`, err);
      bodyText = String(err?.message || err);
    }
    if (attempt === 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  return { ok: false, status: lastStatus || 0, target, attempt: 2, boringo: bodyText.slice(0, 200) };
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
