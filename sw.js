// Boringo service worker.
//
// App shell (pages, scripts, styles, fonts, icons): served from the cache first, so every tap on the
// bottom bar opens the next screen in milliseconds, online or offline.
// Updates are atomic: when this file changes (bump V below on every release), the new worker downloads
// the whole shell into a fresh cache, then takes over. Pages never mix old and new files.
// /api: never cached (live, private data; the app keeps its own offline copy and syncs).
const V = "boringo-1.001-FC710C-2596ac"; // Written by the build: changes whenever any file changes.
const FILES = ["./","about.html","assets/app.js","assets/bobo-panel.js","assets/bobo.js","assets/charts.js","assets/dom.js","assets/library.js","assets/onboarding.js","assets/plan.js","assets/progress.js","assets/settings.js","assets/shell.js","assets/store.js","assets/styles.css","assets/today.js","brand.html","favicon.ico","fonts/anton.woff2","fonts/fraunces.woff2","fonts/manrope.woff2","icons/badge-96.png","icons/boringo.svg","icons/favicon-32.png","icons/favicon.svg","icons/icon-192.png","icons/mark.svg","icons/mood/calm.svg","icons/mood/fire.svg","icons/mood/happy.svg","icons/mood/legend.svg","icons/mood/sad.svg","icons/mood/worried.svg","icons/stage/calm.svg","icons/stage/fire.svg","icons/stage/happy.svg","icons/stage/legend.svg","icons/stage/sad.svg","icons/stage/worried.svg","index.html","js/data.js","manifest.webmanifest","offline.html","pricing.html","privacy.html","refund.html","terms.html"];
const BASE = self.registration.scope;
// One cache key per file: "/", "/index" and "/index.html?x=1" all map to /index.html.
const key = u => { u = new URL(u); let p = u.pathname; if (p.endsWith("/")) p += "index.html"; else if (!/\.[a-z0-9]+$/i.test(p)) p += ".html"; return u.origin + p; };
const clean = async r => r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;

// The screens, scripts, styles and fonts are required: if one cannot be downloaded the install fails, the browser
// retries later, and the version already on the phone keeps working. A half-downloaded update never goes live.
const REQUIRED = /^(\.\/|index\.html|assets\/|fonts\/|js\/|icons\/mark)/;
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(V);
  const one = async f => { const u = new URL(f, BASE), r = await fetch(u, { cache: "reload" }); if (!r.ok) throw new Error(f + " " + r.status); await c.put(key(u), await clean(r)); };
  try { await Promise.all(FILES.map(f => REQUIRED.test(f) ? one(f) : one(f).catch(() => {}))); }
  catch (err) { await caches.delete(V); throw err; }
  await self.skipWaiting();
})()));
self.addEventListener("message", e => {
  if (e.data === "SKIP_WAITING" || e.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (e.data === "GET_VERSION" || e.data?.type === "GET_VERSION") {
    try { e.source?.postMessage({ type: "sw-version", v: V }); } catch {}
  }
});
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
  const cs = await self.clients.matchAll({ type: "window" });
  cs.forEach(c => { try { c.postMessage({ type: "sw-updated", v: V }); } catch {} });
})()));

async function fromNetwork(req, url) {
  const r = await fetch(req);
  if (r.ok && !r.redirected && r.type === "basic") { const copy = r.clone(); caches.open(V).then(c => c.put(key(url), copy)).catch(() => {}); }
  return r;
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/s/") || url.pathname.startsWith("/.well-known/") || /^\/(kelylo(\/|$)|admin\.html$)/i.test(url.pathname)) return;
  e.respondWith((async () => {
    // Every screen is the same app: a page visit (/gym, /tasks, life.html…) gets index.html.
    const page = req.mode === "navigate" && !/^\/(privacy|terms|brand|offline|about)(\.html)?$|\.(txt|xml|json)$/i.test(url.pathname);
    if (page) {
      const idxUrl = new URL("index.html", BASE), idxKey = key(idxUrl);
      const cached = await caches.match(idxKey, { ignoreSearch: true });
      if (self.navigator && self.navigator.onLine === false && cached) return cached;
      try {
        const ctl = new AbortController(), tmr = setTimeout(() => ctl.abort(), 1200);
        const net = await fetch(new Request(idxUrl, { cache: "no-cache" }), { signal: ctl.signal });
        clearTimeout(tmr);
        if (net && net.ok && !net.redirected && net.type === "basic") {
          const copy = net.clone();
          caches.open(V).then(c => c.put(idxKey, copy)).catch(() => {});
          return net;
        }
      } catch {}
      if (cached) return cached;
    }
    const curCache = await caches.open(V);
    const hit = await curCache.match(page ? key(new URL("index.html", BASE)) : key(url), { ignoreSearch: true })
      || await caches.match(page ? key(new URL("index.html", BASE)) : key(url), { ignoreSearch: true });
    if (hit) return hit;
    try { return await fromNetwork(req, url); }
    catch {
      if (req.mode === "navigate") return (await caches.match(key(new URL("offline.html", BASE)))) || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
      return new Response("", { status: 504 });
    }
  })());
});

// Phone notifications sent by the server (Web Push): shown even when the app and the screen are off.
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json() || {}; } catch { d = { body: e.data?.text() || "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Boringo", { body: d.body || "", icon: "/icons/icon-192.png?v=217", badge: "/icons/badge-96.png?v=217", tag: d.tag || d.body, renotify: true, vibrate: [60, 40, 60], data: { url: d.url || "./", act: d.act || null, do: d.act ? d.act.k + "|" + d.act.id : null, more: d.more || null }, actions: d.act ? [{ action: "done", title: "Done" }, { action: "later", title: "In 15 min" }] : d.more ? [{ action: "bobo", title: "Replan with BOBO" }] : [] }));
});
// The buttons on a reminder: they work without opening the app. Offline, "Done" opens the app, which saves it and syncs later.
async function quick(n, a) {
  const d = n.data || {};
  if (d.act) try {
    const r = await fetch("/api/act", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d.act, a }) }), j = await r.json();
    if (r.ok) {
      if (a === "done") (await self.clients.matchAll({ type: "window" })).forEach(c => c.postMessage("sync"));
      return self.registration.showNotification("Boringo", { body: j.text, icon: "/icons/icon-192.png?v=217", badge: "/icons/badge-96.png?v=217", tag: n.tag, silent: true });
    }
  } catch {}
  return a === "done" && d.do ? self.clients.openWindow(new URL("./?do=" + encodeURIComponent(d.do), BASE).href) : self.registration.showNotification(n.title, { body: n.body, icon: "/icons/icon-192.png?v=217", badge: "/icons/badge-96.png?v=217", tag: n.tag, silent: true, data: d });
}
// Tapping a notification focuses the open app (or opens it) on the right screen.
self.addEventListener("notificationclick", e => {
  e.notification.close(); if (e.action === "done" || e.action === "later") return e.waitUntil(quick(e.notification, e.action)); let url = new URL((e.action === "bobo" && e.notification.data?.more) || e.notification.data?.url || "./", BASE); if (url.origin !== location.origin) url = new URL("./", BASE); url = url.href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(w => "focus" in w) || cs[0];
    if (!c) return self.clients.openWindow(url);
    try { c.postMessage({ type: "navigate", url }); } catch {}
    return c.focus().then(() => (c.navigate && c.url !== url ? c.navigate(url).catch(() => c) : c));
  }));
});
// The push service can replace a subscription at any time — rotate it silently even when the app is closed.
self.addEventListener("pushsubscriptionchange", e => e.waitUntil((async () => {
  try {
    const oldEp = e.oldSubscription?.endpoint;
    let opts = e.oldSubscription?.options;
    if (!opts?.applicationServerKey) {
      const k = await fetch("/api/push/key").then(r => r.json()).catch(() => null);
      if (k?.key) {
        const b64 = k.key.replace(/-/g, "+").replace(/_/g, "/");
        const raw = atob(b64 + "=".repeat((4 - b64.length % 4) % 4));
        const appKey = Uint8Array.from(raw, ch => ch.charCodeAt(0));
        opts = { userVisibleOnly: true, applicationServerKey: appKey };
      }
    }
    const sub = e.newSubscription || (opts ? await self.registration.pushManager.subscribe(opts) : null);
    if (oldEp && sub) {
      await fetch("/api/push/rotate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ oldEndpoint: oldEp, subscription: sub.toJSON() }) }).catch(() => {});
    }
  } catch {}
  const cs = await self.clients.matchAll({ type: "window" });
  cs.forEach(c => c.postMessage("resubscribe"));
})()));
