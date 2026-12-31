// Boringo V1.001 — Private Administrator Console (/kelylo/)
// Strictly backend-authorized via verified Google Identity or server ADMIN_SECRET.
const root = document.getElementById("adm-root");
const CHUNK_BYTES = 360 * 1024;
const TOK_KEYS = ["bc_tok", "bc_rtok"];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmtDate = (ms) => { if (!ms) return "—"; try { return new Date(Number(ms)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch { return "—"; } };
const fmtTime = (ms) => { if (!ms) return "—"; try { return new Date(Number(ms)).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { return "—"; } };
const fmtBytes = (n) => { const b = Number(n || 0); if (!b) return "0 B"; if (b < 1024) return b + " B"; if (b < 1048576) return (b / 1024).toFixed(0) + " KB"; return (b / 1048576).toFixed(1) + " MB"; };
const fmtMoney = (cents, cur = "USD") => { const v = Number(cents || 0); if (!v) return "Free"; try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(v / 100); } catch { return `$${(v / 100).toFixed(2)}`; } };
const getTok = () => { for (const k of TOK_KEYS) { try { const v = localStorage.getItem(k); if (v) return v; } catch {} } return ""; };
const setTok = (t) => { try { t ? localStorage.setItem("bc_rtok", t) : TOK_KEYS.forEach((k) => localStorage.removeItem(k)); } catch {} };

const ICONS = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  library: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
  users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>',
  billing: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  bobo: '<path d="M12 3v3M5 8h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2z"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/>',
  system: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 010 4h-.09c-.66 0-1.25.4-1.51 1z"/>',
};

const NAV = [
  ["overview", "Overview"],
  ["library", "Library CMS"],
  ["users", "Users"],
  ["billing", "Subscriptions & Purchases"],
  ["bobo", "BOBO & API Monitor"],
  ["system", "Settings & System"],
];

let state = {
  section: "overview",
  session: null,
  health: null,
  overview: null,
  books: [],
  storage: "d1",
  maxBytes: 26214400,
  libQ: "",
  libStatus: "all",
  libAccess: "all",
  users: [],
  userQ: "",
  userTier: "all",
  billing: null,
  bobo: null,
  system: null,
  msg: "",
  err: "",
};

function toast(text) {
  document.querySelector(".adm-toast")?.remove();
  const el = document.createElement("div");
  el.className = "adm-toast";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

async function api(path, opts = {}) {
  const tok = getTok();
  const res = await fetch(path, {
    method: opts.method || "GET",
    cache: "no-store",
    headers: { ...(tok ? { authorization: "Bearer " + tok } : {}), ...(opts.headers || {}) },
    body: opts.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function bytesToBase64(u8) {
  let bin = "";
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(bin);
}

function resizeCover(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Could not read cover image."));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 420, sc = img.width > maxW ? maxW / img.width : 1;
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.width * sc));
        cv.height = Math.max(1, Math.round(img.height * sc));
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        const out = cv.toDataURL("image/jpeg", 0.82);
        if (out.length > 265000) return reject(new Error("Cover is too large after resize — use a simpler image."));
        resolve(out);
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function renderGate(mode, detail = "") {
  const gCid = state.health?.googleClientId || "";
  if (mode === "denied") {
    root.innerHTML = `<main class="adm-gate"><div class="adm-gate-card">
      <div class="adm-gate-brand"><img src="/icons/icon-192.png" alt=""><b>Boringo</b><span>Restricted</span></div>
      <h1>Access denied</h1>
      <p>Your signed-in account is not authorized to access the Boringo administrator console.</p>
      ${detail ? `<div class="adm-notice bad">${esc(detail)}</div>` : ""}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
        <button class="btn" id="adm-signout">Sign out</button>
        <a class="btn pri" href="/">Return to Boringo</a>
      </div>
    </div></main>`;
    document.getElementById("adm-signout").onclick = async () => {
      try { await api("/api/logout", { method: "POST" }); } catch {}
      setTok("");
      location.reload();
    };
    return;
  }
  root.innerHTML = `<main class="adm-gate"><div class="adm-gate-card">
    <div class="adm-gate-brand"><img src="/icons/icon-192.png" alt=""><b>Boringo Console</b><span>V1.001</span></div>
    <h1>Administrator sign-in</h1>
    <p>Sign in with an authorized Google administrator account. Access is verified on the server for every request.</p>
    ${detail ? `<div class="adm-notice bad">${esc(detail)}</div>` : ""}
    ${gCid ? `<div class="adm-gsi-slot" id="adm-gsi"></div>` : `<div class="adm-notice warn">Google Sign-In is not configured yet (<code>GOOGLE_CLIENT_ID</code> missing in Cloudflare environment secrets).</div>`}
    <a class="lnk" href="/" style="align-self:flex-start;margin-top:4px">&larr; Back to Boringo</a>
  </div></main>`;
  if (gCid) initGoogleBtn(gCid);
}

function initGoogleBtn(clientId, tries = 0) {
  if (!window.google?.accounts?.id) {
    if (tries < 25) return setTimeout(() => initGoogleBtn(clientId, tries + 1), 200);
    const slot = document.getElementById("adm-gsi");
    if (slot) slot.innerHTML = `<div class="adm-notice warn">Google Identity script could not load right now. Refresh and try again.</div>`;
    return;
  }
  window.google.accounts.id.initialize({
    client_id: clientId,
    callback: async (resp) => {
      try {
        const res = await api("/api/auth/google", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ credential: resp.credential, mode: "signin" }),
        });
        if (res.token) setTok(res.token);
        await boot();
      } catch (err) {
        renderGate("signin", err.message || "Google sign-in failed.");
      }
    },
  });
  const slot = document.getElementById("adm-gsi");
  if (slot) window.google.accounts.id.renderButton(slot, { theme: "filled_black", size: "large", shape: "pill", width: 320 });
}

async function loadSection(sec) {
  state.section = sec;
  state.err = "";
  renderShell();
  try {
    if (sec === "overview") state.overview = await api("/api/admin/overview");
    if (sec === "library") {
      const d = await api("/api/admin/library");
      state.books = d.books || [];
      state.storage = d.storage || "d1";
      state.maxBytes = Number(d.maxBytes || 26214400);
    }
    if (sec === "users") {
      const d = await api(`/api/admin/users?q=${encodeURIComponent(state.userQ)}&tier=${encodeURIComponent(state.userTier)}`);
      state.users = d.users || [];
    }
    if (sec === "billing") state.billing = await api("/api/admin/billing");
    if (sec === "bobo") state.bobo = await api("/api/admin/bobo");
    if (sec === "system") state.system = await api("/api/admin/system");
  } catch (err) {
    if (err.status === 403) return renderGate("denied", "Administrator permissions required.");
    state.err = err.message || "Could not load section.";
  }
  renderShell();
}

function sectionBody() {
  const s = state.section;
  if (state.err) return `<div class="adm-notice bad">${esc(state.err)}</div>`;

  if (s === "overview") {
    const o = state.overview;
    if (!o) return `<div class="adm-empty">Loading overview…</div>`;
    return `
      <div class="adm-kpis">
        <div class="adm-kpi"><small>Registered users</small><b>${o.users.total}</b><span>${o.users.active7d} active (7d) · ${o.users.active30d} (30d)</span></div>
        <div class="adm-kpi"><small>Subscribers</small><b>${o.users.subscribers}</b><span>Active Pro &amp; Premium</span></div>
        <div class="adm-kpi"><small>Published books</small><b>${o.library.published}</b><span>${o.library.draft} draft · ${o.library.archived} archived</span></div>
        <div class="adm-kpi"><small>Library engagement</small><b>${o.library.downloads}</b><span>Downloads · ${o.library.reviews} reviews</span></div>
        <div class="adm-kpi"><small>Paid book orders</small><b>${o.billing.paidPurchases}</b><span>${o.billing.paidPurchases ? fmtMoney(o.billing.paidRevenueCents) : "No paid orders yet"}</span></div>
        <div class="adm-kpi"><small>BOBO requests (7d)</small><b>${o.bobo.requests7d}</b><span>Paid AI: Disabled in V1.001</span></div>
      </div>
      <div class="adm-grid2">
        <section class="adm-panel">
          <div class="adm-panel-h"><h2>System &amp; AI posture</h2><span class="pill ok">V${esc(o.version)}</span></div>
          <div class="adm-notice ${o.bobo.ready ? "ok" : "warn"}">BOBO free-tier providers: Groq <b>${o.bobo.providers.groq ? "On" : "Off"}</b> · Gemini <b>${o.bobo.providers.gemini ? "On" : "Off"}</b> · Grok <b>${o.bobo.providers.grok ? "On" : "Off"}</b>. Paid AI is locked off for V1.001.</div>
          <div class="adm-notice ${o.billing.paddleConfigured ? "ok" : "warn"}">Paddle Billing: <b>${o.billing.paddleConfigured ? "Configured" : "Not configured yet (honest unavailable state active)"}</b> · Pending orders: ${o.billing.pendingPurchases} · Failed: ${o.billing.failedPurchases}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri sm" data-go="library">Open Library CMS</button><button class="btn sm" data-go="users">Inspect Users</button><button class="btn sm" data-go="system">System Health</button></div>
        </section>
        <section class="adm-panel">
          <div class="adm-panel-h"><h2>Recent admin activity</h2></div>
          ${o.audit.length ? `<div class="adm-audit">${o.audit.map((a) => `<div class="adm-audit-row"><div><b>${esc(a.action)}</b><small>${esc(a.actorEmail)}${a.detail ? " · " + esc(a.detail) : ""}</small></div><time>${fmtTime(a.createdAt)}</time></div>`).join("")}</div>` : `<div class="adm-empty">No administrative actions recorded yet.</div>`}
        </section>
      </div>`;
  }

  if (s === "library") {
    const q = state.libQ.trim().toLowerCase();
    const list = state.books.filter((b) => {
      if (state.libStatus !== "all" && b.status !== state.libStatus) return false;
      if (state.libAccess !== "all" && b.accessMode !== state.libAccess) return false;
      if (q && !(b.title + " " + b.author + " " + b.category).toLowerCase().includes(q)) return false;
      return true;
    });
    return `
      <section class="adm-panel">
        <div class="adm-panel-h">
          <div><h2>Library CMS</h2><small style="color:var(--mu)">Storage: <b>${state.storage === "r2" ? "Cloudflare R2" : "Cloudflare D1"}</b> · Max ${fmtBytes(state.maxBytes)}/book · ${state.books.length} total</small></div>
          <button class="btn pri" data-book-new="1">+ Add book</button>
        </div>
        <div class="adm-toolbar">
          <input class="in" id="lib-q" type="search" placeholder="Search title, author, category" value="${esc(state.libQ)}">
          <select class="in" id="lib-st"><option value="all">All statuses</option><option value="published"${state.libStatus === "published" ? " selected" : ""}>Published</option><option value="draft"${state.libStatus === "draft" ? " selected" : ""}>Draft</option><option value="archived"${state.libStatus === "archived" ? " selected" : ""}>Archived</option></select>
          <select class="in" id="lib-ac"><option value="all">All access modes</option><option value="free"${state.libAccess === "free" ? " selected" : ""}>Free</option><option value="purchase"${state.libAccess === "purchase" ? " selected" : ""}>Individual purchase</option><option value="subscription"${state.libAccess === "subscription" ? " selected" : ""}>Subscription</option><option value="both"${state.libAccess === "both" ? " selected" : ""}>Purchase or Plan</option></select>
        </div>
        ${list.length ? `<div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>Book</th><th>Status</th><th>Access / Price</th><th>Rating</th><th>Downloads</th><th>Actions</th></tr></thead>
          <tbody>${list.map((b) => `<tr>
            <td><div class="adm-cell-book">${b.coverData ? `<img class="adm-thumb" src="${esc(b.coverData)}" alt="">` : `<div class="adm-thumb">PDF</div>`}<div class="adm-cell-main"><b>${esc(b.title)}${b.featured ? ' <span class="pill ac" style="margin-left:4px">Featured</span>' : ""}</b><small>${esc(b.author || "No author")} · ${esc(b.category)} · ${fmtBytes(b.fileSize)}</small></div></div></td>
            <td><span class="pill ${b.status === "published" ? "ok" : b.status === "draft" ? "warn" : ""}">${esc(b.status)}</span></td>
            <td><b>${b.priceCents > 0 ? fmtMoney(b.priceCents, b.currency) : "Free"}</b><div style="font-size:11px;color:var(--mu)">${b.priceCents > 0 ? `Pro ${fmtMoney(Math.round(b.priceCents * 0.5), b.currency)} (50% off) · Premium Free` : "Free for all plans"}</div></td>
            <td>${b.reviewCount ? `★ ${b.avgRating} (${b.reviewCount})` : `<span style="color:var(--mu)">No reviews</span>`}</td>
            <td>${b.downloads}</td>
            <td><div class="adm-acts">
              <button class="btn sm" data-bk-edit="${esc(b.id)}">Edit</button>
              <button class="btn sm" data-bk-rev="${esc(b.id)}">Reviews</button>
              <button class="btn sm" data-bk-stat="${esc(b.id)}" data-st="${b.status === "published" ? "archived" : "published"}">${b.status === "published" ? "Archive" : "Publish"}</button>
              <button class="btn sm danger" data-bk-del="${esc(b.id)}">Delete</button>
            </div></td>
          </tr>`).join("")}</tbody>
        </table></div>` : `<div class="adm-empty">No books match your filters. Click <b>+ Add book</b> to publish your first title.</div>`}
      </section>`;
  }

  if (s === "users") {
    return `
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>Users</h2><small style="color:var(--mu)">${state.users.length} loaded · Sensitive credentials &amp; tokens are never exposed</small></div>
        <div class="adm-toolbar">
          <input class="in" id="usr-q" type="search" placeholder="Search name, email, or user ID" value="${esc(state.userQ)}">
          <select class="in" id="usr-t"><option value="all">All tiers</option><option value="free"${state.userTier === "free" ? " selected" : ""}>Free</option><option value="pro"${state.userTier === "pro" ? " selected" : ""}>Pro</option><option value="premium"${state.userTier === "premium" ? " selected" : ""}>Premium</option><option value="disabled"${state.userTier === "disabled" ? " selected" : ""}>Suspended</option></select>
          <button class="btn sm" data-usr-search="1">Apply</button>
        </div>
        ${state.users.length ? `<div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>User</th><th>Provider</th><th>Tier</th><th>Books owned</th><th>Last active</th><th>Actions</th></tr></thead>
          <tbody>${state.users.map((u) => `<tr>
            <td><div class="adm-cell-main"><b>${esc(u.name || "Unnamed")}${u.isAdmin ? ' <span class="pill ac" style="margin-left:4px">Admin</span>' : ""}${u.disabled ? ' <span class="pill bad" style="margin-left:4px">Suspended</span>' : ""}</b><small>${esc(u.email || u.owner)}</small></div></td>
            <td><span class="pill">${esc(u.authProvider)}</span></td>
            <td><span class="pill ${u.tier === "free" ? "" : "ok"}">${esc(u.tier)}</span></td>
            <td>${u.entitlements.length}</td>
            <td>${fmtDate(u.lastActiveAt || u.createdAt)}</td>
            <td><div class="adm-acts">
              <button class="btn sm" data-usr-ed="${esc(u.owner)}">Manage</button>
              <button class="btn sm ${u.disabled ? "" : "danger"}" data-usr-susp="${esc(u.owner)}" data-dis="${u.disabled ? 0 : 1}">${u.disabled ? "Restore" : "Suspend"}</button>
            </div></td>
          </tr>`).join("")}</tbody>
        </table></div>` : `<div class="adm-empty">No matching users found.</div>`}
      </section>`;
  }

  if (s === "billing") {
    const b = state.billing;
    if (!b) return `<div class="adm-empty">Loading billing data…</div>`;
    return `
      <div class="adm-notice ${b.paddleConfigured ? "ok" : "warn"}">Paddle Billing (${esc(b.paddleEnv || "production")}): API Key <b>${b.paddleConfigured ? "Set" : "Missing"}</b> · Webhook <b>${b.webhookConfigured ? "Set" : "Missing"}</b> · Pro Price <b>${b.proPriceConfigured ? "Set" : "Missing"}</b> · Premium Price <b>${b.premiumPriceConfigured ? "Set" : "Missing"}</b>. No simulated payments or fabricated revenue are shown.</div>
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>Active Pro &amp; Premium Subscribers</h2><small style="color:var(--mu)">${b.subscriptions.length} record(s)</small></div>
        ${b.subscriptions.length ? `<div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>User</th><th>Tier</th><th>Status</th><th>Expires</th><th>Billing ref</th></tr></thead>
          <tbody>${b.subscriptions.map((u) => `<tr><td><div class="adm-cell-main"><b>${esc(u.name || "Unnamed")}</b><small>${esc(u.email || u.owner)}</small></div></td><td><span class="pill ok">${esc(u.tier)}</span></td><td>${u.active ? '<span class="pill ok">Active</span>' : '<span class="pill warn">Expired</span>'}</td><td>${u.tierUntil ? fmtDate(u.tierUntil) : "No expiry"}</td><td><code>${esc(u.billingId || "—")}</code></td></tr>`).join("")}</tbody>
        </table></div>` : `<div class="adm-empty">No paid subscribers yet.</div>`}
      </section>
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>Book Purchases &amp; Entitlements</h2><small style="color:var(--mu)">${b.purchases.length} record(s)</small></div>
        ${b.purchases.length ? `<div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>User</th><th>Book</th><th>Amount</th><th>Status</th><th>Provider</th><th>Date</th></tr></thead>
          <tbody>${b.purchases.map((p) => `<tr><td><div class="adm-cell-main"><b>${esc(p.userName || "Reader")}</b><small>${esc(p.userEmail || p.owner)}</small></div></td><td>${esc(p.bookTitle)}</td><td>${fmtMoney(p.amountCents, p.currency)}</td><td><span class="pill ${p.status === "paid" || p.status === "admin_grant" ? "ok" : p.status === "failed" ? "bad" : "warn"}">${esc(p.status)}</span></td><td>${esc(p.provider)}</td><td>${fmtDate(p.createdAt)}</td></tr>`).join("")}</tbody>
        </table></div>` : `<div class="adm-empty">No book purchase records yet.</div>`}
      </section>`;
  }

  if (s === "bobo") {
    const bo = state.bobo;
    if (!bo) return `<div class="adm-empty">Loading BOBO monitor…</div>`;
    return `
      <div class="adm-notice warn"><b>Paid AI is disabled in Boringo V1.001.</b> Only configured free-tier AI providers are used. No paid AI calls are ever triggered.</div>
      <div class="adm-kpis">
        <div class="adm-kpi"><small>Conversations</small><b>${bo.totals.conversations}</b><span>Stored in D1</span></div>
        <div class="adm-kpi"><small>Messages</small><b>${bo.totals.messages}</b><span>All-time</span></div>
        <div class="adm-kpi"><small>Tool actions</small><b>${bo.totals.actions}</b><span>Executed &amp; audited</span></div>
        <div class="adm-kpi"><small>Routing</small><b>${esc(bo.routing)}</b><span>Primary: ${esc(bo.primary)}</span></div>
      </div>
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>AI Providers</h2></div>
        <div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>Provider</th><th>Status</th><th>Model</th><th>Recent errors</th></tr></thead>
          <tbody>${bo.providers.map((p) => `<tr><td><b>${esc(p.label)}</b></td><td>${p.paid ? '<span class="pill warn">Disabled (V1.001)</span>' : p.configured ? '<span class="pill ok">Active</span>' : '<span class="pill">Not configured</span>'}</td><td><code>${esc(p.model)}</code></td><td>${p.errors}</td></tr>`).join("")}</tbody>
        </table></div>
      </section>
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>14-Day Usage</h2></div>
        ${bo.usage14d.length ? `<div class="adm-table-wrap"><table class="adm-tbl">
          <thead><tr><th>Day</th><th>User msgs</th><th>Provider calls</th><th>Input tokens</th><th>Output tokens</th></tr></thead>
          <tbody>${bo.usage14d.map((u) => `<tr><td>${esc(u.day)}</td><td>${u.userMsgs}</td><td>${u.providerCalls}</td><td>${u.tin.toLocaleString()}</td><td>${u.tout.toLocaleString()}</td></tr>`).join("")}</tbody>
        </table></div>` : `<div class="adm-empty">No BOBO usage recorded in the last 14 days.</div>`}
      </section>`;
  }

  if (s === "system") {
    const sy = state.system;
    if (!sy) return `<div class="adm-empty">Loading system status…</div>`;
    const rows = [
      ["Cloudflare D1 Database", sy.integrations.d1, "Required"],
      ["Cloudflare R2 (BOOKS)", sy.integrations.r2Books, "Optional (D1 chunked fallback active)"],
      ["Google Identity Sign-In", sy.integrations.googleSignIn, "Required for Google Auth & Admin"],
      ["ADMIN_SECRET", sy.integrations.adminSecret, "Optional backup key"],
      ["CRON_SECRET", sy.integrations.cronSecret, "Required for scheduled push"],
      ["Web Push (VAPID)", sy.integrations.vapidPush, "Required for closed-app alerts"],
      ["Groq Free AI", sy.integrations.groqAi, "Optional free provider"],
      ["Gemini Free AI", sy.integrations.geminiAi, "Optional free provider"],
      ["Grok Base AI", sy.integrations.grokAi, "Optional provider"],
      ["Paid AI", false, "Intentionally disabled in V1.001"],
      ["Paddle Billing & Webhook", sy.integrations.paddle, "Optional (commerce)"],
    ];
    return `
      <div class="adm-grid2">
        <section class="adm-panel">
          <div class="adm-panel-h"><h2>System &amp; API Health</h2><span class="pill ok">V${esc(sy.version)} · ${esc(sy.build)}</span></div>
          <div class="adm-table-wrap"><table class="adm-tbl" style="min-width:0">
            <thead><tr><th>Integration</th><th>Status</th><th>Notes</th></tr></thead>
            <tbody>${rows.map(([n, ok, note]) => `<tr><td><b>${esc(n)}</b></td><td><span class="pill ${ok ? "ok" : ""}">${ok ? "Ready" : "Off"}</span></td><td style="color:var(--mu);font-size:12px">${esc(note)}</td></tr>`).join("")}</tbody>
          </table></div>
          <small style="color:var(--mu)">See <code>docs/API_CONFIGURATION.md</code> in the repository for complete setup instructions. Never paste API keys into frontend code.</small>
        </section>
        <section class="adm-panel">
          <div class="adm-panel-h"><h2>Authorized Administrators</h2></div>
          <form id="adm-add-form" style="display:flex;gap:8px"><input class="in" id="adm-new-em" type="email" required placeholder="admin@example.com"><button class="btn pri sm" type="submit">Authorize</button></form>
          <div class="adm-audit">
            ${sy.admins.map((a) => `<div class="adm-audit-row"><div><b>${esc(a.email)}</b><small>${esc(a.role)} · added by ${esc(a.addedBy)}</small></div>${a.protected ? '<span class="pill ac">Owner</span>' : `<button class="lnk bad" data-adm-rm="${esc(a.email)}">Remove</button>`}</div>`).join("")}
            ${sy.envAdmins.map((em) => `<div class="adm-audit-row"><div><b>${esc(em)}</b><small>From <code>ADMIN_EMAILS</code> env variable</small></div><span class="pill">Env</span></div>`).join("")}
          </div>
        </section>
      </div>
      <section class="adm-panel">
        <div class="adm-panel-h"><h2>Administrative Audit Log</h2><small style="color:var(--mu)">Latest ${sy.audit.length} actions</small></div>
        ${sy.audit.length ? `<div class="adm-audit">${sy.audit.map((a) => `<div class="adm-audit-row"><div><b>${esc(a.action)}</b><small>${esc(a.actorEmail)} → ${esc(a.targetType)} ${esc(a.targetId)}${a.detail ? " · " + esc(a.detail) : ""}</small></div><time>${fmtTime(a.createdAt)}</time></div>`).join("")}</div>` : `<div class="adm-empty">No audit entries yet.</div>`}
      </section>`;
  }
  return "";
}

function renderShell() {
  const title = (NAV.find((n) => n[0] === state.section) || NAV[0])[1];
  root.innerHTML = `<div class="adm-shell">
    <div class="adm-scrim" id="adm-scrim" hidden></div>
    <aside class="adm-side">
      <div class="adm-side-head">
        <div class="adm-logo"><img src="/icons/icon-192.png" alt=""><div><b>Boringo</b><small>Admin · V1.001</small></div></div>
      </div>
      <nav class="adm-nav" aria-label="Admin sections">
        ${NAV.map(([id, lbl]) => `<button type="button" data-go="${id}" class="${state.section === id ? "on" : ""}"><svg viewBox="0 0 24 24">${ICONS[id]}</svg><span>${lbl}</span></button>`).join("")}
      </nav>
      <div class="adm-side-foot">
        <div class="adm-actor"><b>${esc(state.session?.email || "")}</b><small>${esc(state.session?.role || "admin")}</small></div>
        <div style="display:flex;gap:8px"><a class="btn sm" href="/" style="flex:1">Open App</a><button class="btn sm" id="adm-out" style="flex:1">Sign out</button></div>
      </div>
    </aside>
    <div class="adm-main">
      <header class="adm-top">
        <div class="adm-top-l">
          <button type="button" class="adm-menu-btn" id="adm-menu" aria-label="Toggle menu"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
          <h1>${esc(title)}</h1>
        </div>
        <div class="adm-top-r">
          <button type="button" class="btn sm" id="adm-refresh">Refresh</button>
        </div>
      </header>
      <main class="adm-body">${sectionBody()}</main>
    </div>
  </div>`;
  wireShell();
}

function wireShell() {
  const closeNav = () => { document.body.classList.remove("adm-open"); const sc = document.getElementById("adm-scrim"); if (sc) sc.hidden = true; };
  const menu = document.getElementById("adm-menu");
  if (menu) menu.onclick = () => { const open = document.body.classList.toggle("adm-open"); const sc = document.getElementById("adm-scrim"); if (sc) sc.hidden = !open; };
  document.getElementById("adm-scrim")?.addEventListener("click", closeNav);
  document.getElementById("adm-refresh")?.addEventListener("click", () => loadSection(state.section));
  document.getElementById("adm-out")?.addEventListener("click", async () => { try { await api("/api/logout", { method: "POST" }); } catch {} setTok(""); location.reload(); });
  root.querySelectorAll("[data-go]").forEach((btn) => btn.onclick = () => { closeNav(); loadSection(btn.dataset.go); });

  const libQ = document.getElementById("lib-q");
  if (libQ) libQ.oninput = () => { state.libQ = libQ.value; renderShell(); const n = document.getElementById("lib-q"); n?.focus(); n?.setSelectionRange(n.value.length, n.value.length); };
  document.getElementById("lib-st")?.addEventListener("change", (e) => { state.libStatus = e.target.value; renderShell(); });
  document.getElementById("lib-ac")?.addEventListener("change", (e) => { state.libAccess = e.target.value; renderShell(); });
  root.querySelector("[data-book-new]")?.addEventListener("click", () => openBookModal(null));
  root.querySelectorAll("[data-bk-edit]").forEach((b) => b.onclick = () => openBookModal(state.books.find((x) => x.id === b.dataset.bkEdit)));
  root.querySelectorAll("[data-bk-rev]").forEach((b) => b.onclick = () => openReviewsModal(b.dataset.bkRev));
  root.querySelectorAll("[data-bk-stat]").forEach((b) => b.onclick = async () => {
    try { await api("/api/admin/library/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.dataset.bkStat, status: b.dataset.st }) }); toast("Book status updated"); await loadSection("library"); }
    catch (err) { toast(err.message); }
  });
  root.querySelectorAll("[data-bk-del]").forEach((b) => b.onclick = async () => {
    const bk = state.books.find((x) => x.id === b.dataset.bkDel);
    if (!bk || !confirm(`Permanently delete "${bk.title}"? This removes the file, chunks, and reviews.`)) return;
    try { await api(`/api/admin/library/${encodeURIComponent(bk.id)}`, { method: "DELETE" }); toast("Book deleted"); await loadSection("library"); }
    catch (err) { toast(err.message); }
  });

  document.querySelector("[data-usr-search]")?.addEventListener("click", () => { state.userQ = document.getElementById("usr-q")?.value || ""; state.userTier = document.getElementById("usr-t")?.value || "all"; loadSection("users"); });
  document.getElementById("usr-t")?.addEventListener("change", (e) => { state.userTier = e.target.value; state.userQ = document.getElementById("usr-q")?.value || ""; loadSection("users"); });
  root.querySelectorAll("[data-usr-ed]").forEach((b) => b.onclick = () => openUserModal(state.users.find((x) => x.owner === b.dataset.usrEd)));
  root.querySelectorAll("[data-usr-susp]").forEach((b) => b.onclick = async () => {
    const dis = b.dataset.dis === "1";
    if (!confirm(dis ? "Suspend this account and revoke its active sessions?" : "Restore access for this account?")) return;
    try { await api("/api/admin/users/update", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner: b.dataset.usrSusp, disabled: dis }) }); toast(dis ? "Account suspended" : "Account restored"); await loadSection("users"); }
    catch (err) { toast(err.message); }
  });

  document.getElementById("adm-add-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = document.getElementById("adm-new-em")?.value.trim();
    if (!em) return;
    try { await api("/api/admin/admins", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: em }) }); toast("Administrator authorized"); await loadSection("system"); }
    catch (err) { toast(err.message); }
  });
  root.querySelectorAll("[data-adm-rm]").forEach((b) => b.onclick = async () => {
    if (!confirm(`Remove administrator access for ${b.dataset.admRm}?`)) return;
    try { await api(`/api/admin/admins/${encodeURIComponent(b.dataset.admRm)}`, { method: "DELETE" }); toast("Administrator removed"); await loadSection("system"); }
    catch (err) { toast(err.message); }
  });
}

function makeModal(title, html) {
  document.getElementById("adm-dlg")?.remove();
  const dlg = document.createElement("dialog");
  dlg.id = "adm-dlg";
  dlg.className = "adm-modal";
  dlg.innerHTML = `<div class="adm-modal-h"><h3>${esc(title)}</h3><button type="button" class="btn sm" data-x>Close</button></div><div class="adm-modal-body">${html}</div>`;
  dlg.onclick = (e) => { if (e.target === dlg || e.target.closest("[data-x]")) { dlg.close(); dlg.remove(); } };
  document.body.appendChild(dlg);
  dlg.showModal();
  return dlg;
}

function openBookModal(book) {
  let coverData = book?.coverData || "";
  let fileObj = null;
  let srcMode = book?.storageKind === "url" ? "url" : "file";
  const tiers = book ? book.allowedTiers : ["free", "pro", "premium"];
  const dlg = makeModal(book ? "Edit book" : "Add new book", `
    <form id="bk-form" style="display:flex;flex-direction:column;gap:8px">
      <div id="bk-err" class="adm-notice bad" hidden></div>
      <div class="adm-row2">
        <div><label class="lbl">Title *</label><input class="in" id="bf-title" required maxlength="120" value="${esc(book?.title || "")}"></div>
        <div><label class="lbl">Author</label><input class="in" id="bf-author" maxlength="80" value="${esc(book?.author || "")}"></div>
      </div>
      <div class="adm-row2">
        <div><label class="lbl">Category</label><input class="in" id="bf-cat" list="bf-cats" maxlength="60" value="${esc(book?.category || "Habits and Consistency")}"><datalist id="bf-cats"><option value="Psychology and Human Behaviour"><option value="Habits and Consistency"><option value="Productivity and Execution"><option value="Business and Entrepreneurship"><option value="Personal Development"></datalist></div>
        <div><label class="lbl">Status</label><select class="in" id="bf-st"><option value="published"${(book?.status || "published") === "published" ? " selected" : ""}>Published</option><option value="draft"${book?.status === "draft" ? " selected" : ""}>Draft</option><option value="archived"${book?.status === "archived" ? " selected" : ""}>Archived</option></select></div>
      </div>
      <label class="lbl">Description</label>
      <textarea class="in" id="bf-desc" maxlength="1200">${esc(book?.description || "")}</textarea>
      <label class="lbl">What the reader will learn (one per line)</label>
      <textarea class="in" id="bf-take" placeholder="Build reliable daily routines&#10;Recover calmly after missed days">${esc((book?.takeaways || []).join("\n"))}</textarea>
      <label class="lbl">Preview / sample excerpt (optional)</label>
      <textarea class="in" id="bf-prev" maxlength="6000">${esc(book?.previewText || "")}</textarea>
      <div class="adm-row2">
        <div><label class="lbl">Access mode</label><select class="in" id="bf-mode"><option value="free"${(book?.accessMode || "free") === "free" ? " selected" : ""}>Free</option><option value="purchase"${book?.accessMode === "purchase" ? " selected" : ""}>Individual purchase</option><option value="subscription"${book?.accessMode === "subscription" ? " selected" : ""}>Subscription only</option><option value="both"${book?.accessMode === "both" ? " selected" : ""}>Subscription or purchase</option></select></div>
        <div><label class="lbl">Price (USD)</label><input class="in" id="bf-price" type="number" min="0" step="0.01" value="${book?.priceCents ? (book.priceCents / 100).toFixed(2) : "0.00"}"></div>
      </div>
      <small style="color:var(--mu);margin-top:-2px">$0.00 = Free for everyone · Any price &gt; $0.00 = Normal price for Free, 50% off for Pro, Free for Premium.</small>
      <div class="adm-row2">
        <div><label class="lbl">Page count (optional)</label><input class="in" id="bf-pages" type="number" min="0" value="${Number(book?.pageCount || 0)}"></div>
        <div style="display:flex;align-items:flex-end;padding-bottom:6px"><label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-weight:700"><input type="checkbox" id="bf-feat"${book?.featured ? " checked" : ""} style="accent-color:#A8CF00;width:16px;height:16px"> Feature on Library home</label></div>
      </div>
      <label class="lbl">Allowed subscription tiers (for Free / Subscription / Both)</label>
      <div class="adm-checks">
        ${["free", "pro", "premium"].map((t) => `<label><input type="checkbox" data-bt="${t}"${tiers.includes(t) ? " checked" : ""}>${t.toUpperCase()}</label>`).join("")}
      </div>
      <label class="lbl">Book file source</label>
      <div style="display:flex;gap:8px"><button type="button" class="btn sm${srcMode === "file" ? " pri" : ""}" id="bf-sf">Upload file</button><button type="button" class="btn sm${srcMode === "url" ? " pri" : ""}" id="bf-su">HTTPS URL</button></div>
      <div id="bf-file-box"${srcMode === "file" ? "" : " hidden"}><input class="in" type="file" id="bf-file" accept=".pdf,.epub,.mobi,.txt,.md,.zip"><small style="color:var(--mu)">${book?.fileName ? `Current: ${esc(book.fileName)} (${fmtBytes(book.fileSize)}) — choose a new file only to replace it.` : "Supported: .pdf, .epub, .mobi, .txt, .md, .zip"}</small></div>
      <div id="bf-url-box"${srcMode === "url" ? "" : " hidden"}><input class="in" type="url" id="bf-url" placeholder="https://..." value="${esc(book?.externalUrl || "")}"></div>
      <label class="lbl">Cover image (optional)</label>
      <input class="in" type="file" id="bf-cov" accept="image/jpeg,image/png,image/webp">
      <div id="bf-cov-p">${coverData ? `<img class="adm-cov-prev" src="${esc(coverData)}" alt="">` : ""}</div>
      <div id="bk-prog" hidden><small id="bk-ptxt" style="color:var(--mu)"></small><div class="adm-prog"><i id="bk-pbar" style="width:0%"></i></div></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px"><button type="button" class="btn" data-x>Cancel</button><button type="submit" class="btn pri" id="bf-save">${book ? "Save changes" : "Create book"}</button></div>
    </form>`);
  const errEl = dlg.querySelector("#bk-err");
  const showErr = (m) => { errEl.textContent = m; errEl.hidden = !m; };
  dlg.querySelector("#bf-sf").onclick = () => { srcMode = "file"; dlg.querySelector("#bf-file-box").hidden = false; dlg.querySelector("#bf-url-box").hidden = true; dlg.querySelector("#bf-sf").classList.add("pri"); dlg.querySelector("#bf-su").classList.remove("pri"); };
  dlg.querySelector("#bf-su").onclick = () => { srcMode = "url"; dlg.querySelector("#bf-file-box").hidden = true; dlg.querySelector("#bf-url-box").hidden = false; dlg.querySelector("#bf-su").classList.add("pri"); dlg.querySelector("#bf-sf").classList.remove("pri"); };
  dlg.querySelector("#bf-file").onchange = (e) => { fileObj = e.target.files?.[0] || null; };
  dlg.querySelector("#bf-price").oninput = (e) => {
    const val = Number(e.target.value || 0);
    const ms = dlg.querySelector("#bf-mode");
    if (!ms) return;
    if (val > 0 && ms.value === "free") ms.value = "purchase";
    else if (val <= 0 && ms.value === "purchase") ms.value = "free";
  };
  dlg.querySelector("#bf-cov").onchange = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { coverData = await resizeCover(f); dlg.querySelector("#bf-cov-p").innerHTML = `<img class="adm-cov-prev" src="${esc(coverData)}" alt="">`; showErr(""); }
    catch (err) { showErr(err.message); }
  };
  dlg.querySelector("#bk-form").onsubmit = async (e) => {
    e.preventDefault();
    showErr("");
    if (srcMode === "file" && !book && !fileObj) return showErr("Select a book file to upload.");
    const saveBtn = dlg.querySelector("#bf-save");
    saveBtn.disabled = true;
    const prog = dlg.querySelector("#bk-prog"), ptxt = dlg.querySelector("#bk-ptxt"), pbar = dlg.querySelector("#bk-pbar");
    try {
      const payload = {
        ...(book ? { id: book.id } : {}),
        title: dlg.querySelector("#bf-title").value.trim(),
        author: dlg.querySelector("#bf-author").value.trim(),
        category: dlg.querySelector("#bf-cat").value.trim() || "General",
        status: dlg.querySelector("#bf-st").value,
        description: dlg.querySelector("#bf-desc").value.trim(),
        takeaways: dlg.querySelector("#bf-take").value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
        previewText: dlg.querySelector("#bf-prev").value.trim(),
        accessMode: dlg.querySelector("#bf-mode").value,
        priceCents: Math.round(Math.max(0, Number(dlg.querySelector("#bf-price").value || 0)) * 100),
        pageCount: Math.max(0, Math.floor(Number(dlg.querySelector("#bf-pages").value || 0))),
        featured: dlg.querySelector("#bf-feat").checked,
        allowedTiers: [...dlg.querySelectorAll("[data-bt]:checked")].map((c) => c.dataset.bt),
        coverData,
        storageKind: srcMode === "url" ? "url" : (state.storage === "r2" ? "r2" : "d1"),
        ...(srcMode === "url" ? { externalUrl: dlg.querySelector("#bf-url").value.trim(), fileName: (dlg.querySelector("#bf-title").value.trim().replace(/[^\w\- ]+/g, "") || "ebook") + ".pdf" } : {}),
        ...(fileObj ? { fileName: fileObj.name, fileSize: fileObj.size, resetChunks: !!book } : {}),
      };
      const saved = await api("/api/admin/library/book", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const bookId = saved.book.id;
      if (srcMode === "file" && fileObj) {
        prog.hidden = false;
        if (state.storage === "r2") {
          ptxt.textContent = "Uploading to Cloudflare R2…"; pbar.style.width = "50%";
          await api(`/api/admin/library/file/${encodeURIComponent(bookId)}`, { method: "PUT", headers: { "content-type": saved.book.mimeType || "application/octet-stream" }, body: await fileObj.arrayBuffer() });
        } else {
          const total = Math.ceil(fileObj.size / CHUNK_BYTES);
          for (let i = 0; i < total; i++) {
            const slice = fileObj.slice(i * CHUNK_BYTES, (i + 1) * CHUNK_BYTES);
            const b64 = bytesToBase64(new Uint8Array(await slice.arrayBuffer()));
            ptxt.textContent = `Uploading chunk ${i + 1}/${total}…`;
            pbar.style.width = `${Math.round(((i + 0.5) / total) * 100)}%`;
            await api("/api/admin/library/chunk", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bookId, idx: i, data: b64 }) });
          }
        }
      }
      dlg.close(); dlg.remove();
      toast(book ? "Book updated" : "Book created");
      await loadSection("library");
    } catch (err) {
      saveBtn.disabled = false;
      showErr(err.message);
    }
  };
}

async function openReviewsModal(bookId) {
  const bk = state.books.find((x) => x.id === bookId);
  try {
    const d = await api(`/api/admin/library/${encodeURIComponent(bookId)}/reviews`);
    const revs = d.reviews || [];
    const dlg = makeModal(`Reviews · ${bk?.title || ""}`, revs.length ? `<div class="adm-audit">${revs.map((r) => `<div class="adm-audit-row"><div><b>★ ${r.rating} · ${esc(r.authorName)}${r.verifiedPurchase ? ' <span class="pill ok">Verified</span>' : ""}</b><small>${esc(r.body || "No written review")}</small></div><button class="lnk bad" data-rmr="${esc(r.id)}">Delete</button></div>`).join("")}</div>` : `<div class="adm-empty">No reader reviews yet for this book.</div>`);
    dlg.querySelectorAll("[data-rmr]").forEach((btn) => btn.onclick = async () => {
      if (!confirm("Delete this reader review?")) return;
      await api(`/api/admin/library/reviews/${encodeURIComponent(btn.dataset.rmr)}`, { method: "DELETE" });
      toast("Review deleted");
      openReviewsModal(bookId);
      loadSection("library");
    });
  } catch (err) { toast(err.message); }
}

async function openUserModal(user) {
  if (!user) return;
  let allBooks = state.books;
  if (!allBooks.length) {
    try { allBooks = (await api("/api/admin/library")).books || []; } catch {}
  }
  const dlg = makeModal(`Manage User · ${user.name || user.email || user.owner}`, `
    <div class="adm-notice">ID: <code>${esc(user.owner)}</code> · Email: ${esc(user.email || "—")} · Provider: <b>${esc(user.authProvider)}</b></div>
    <form id="u-form" style="display:flex;flex-direction:column;gap:8px">
      <div class="adm-row2">
        <div><label class="lbl">Subscription Tier</label><select class="in" id="uf-tier"><option value="free"${user.tier === "free" ? " selected" : ""}>Free</option><option value="pro"${user.tier === "pro" ? " selected" : ""}>Pro</option><option value="premium"${user.tier === "premium" ? " selected" : ""}>Premium</option></select></div>
        <div><label class="lbl">Duration days (0 = no expiry)</label><input class="in" id="uf-days" type="number" min="0" value="30"></div>
      </div>
      <button type="submit" class="btn pri sm" style="align-self:flex-start">Update tier</button>
    </form>
    <hr style="border:0;border-top:1px solid var(--ln);width:100%">
    <label class="lbl">Grant book entitlement (admin_grant)</label>
    <div style="display:flex;gap:8px">
      <select class="in" id="uf-bk"><option value="">Select a book…</option>${allBooks.map((b) => `<option value="${esc(b.id)}">${esc(b.title)}</option>`).join("")}</select>
      <button type="button" class="btn sm" id="uf-grant">Grant</button>
    </div>
    <label class="lbl">Current book entitlements</label>
    ${user.entitlements.length ? `<div class="adm-audit">${user.entitlements.map((e) => `<div class="adm-audit-row"><div><b>${esc(e.title)}</b><small>${esc(e.status)}</small></div><button class="lnk bad" data-revbk="${esc(e.bookId)}">Revoke</button></div>`).join("")}</div>` : `<div class="adm-empty" style="padding:12px">No individual book entitlements.</div>`}
  `);
  dlg.querySelector("#u-form").onsubmit = async (e) => {
    e.preventDefault();
    try { await api("/api/admin/users/update", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner: user.owner, tier: dlg.querySelector("#uf-tier").value, days: Number(dlg.querySelector("#uf-days").value || 0) }) }); toast("Tier updated"); dlg.close(); dlg.remove(); await loadSection("users"); }
    catch (err) { toast(err.message); }
  };
  dlg.querySelector("#uf-grant").onclick = async () => {
    const bid = dlg.querySelector("#uf-bk").value;
    if (!bid) return;
    try { await api("/api/admin/users/update", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner: user.owner, grantBookId: bid }) }); toast("Book access granted"); dlg.close(); dlg.remove(); await loadSection("users"); }
    catch (err) { toast(err.message); }
  };
  dlg.querySelectorAll("[data-revbk]").forEach((btn) => btn.onclick = async () => {
    if (!confirm("Revoke access to this book?")) return;
    try { await api("/api/admin/users/update", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ owner: user.owner, revokeBookId: btn.dataset.revbk }) }); toast("Entitlement revoked"); dlg.close(); dlg.remove(); await loadSection("users"); }
    catch (err) { toast(err.message); }
  });
}

async function boot() {
  try { state.health = await api("/api/health"); } catch {}
  try {
    state.session = await api("/api/admin/session");
    await loadSection("overview");
  } catch (err) {
    if (getTok() && err.status === 403) renderGate("denied", "Only authorized Google administrator emails can enter.");
    else renderGate("signin");
  }
}

boot();
