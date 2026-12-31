# Boringo V1.001 — API & External Services Configuration Guide

This guide documents **every external API, Cloudflare binding, environment variable, and secret actually referenced in the Boringo V1.001 codebase**. No hypothetical or unused APIs are presented as active.

> **V1.001 Policy:** **Paid AI is strictly disabled in code** (`PAID_AI_ENABLED = !1` in `source/bobo.server.js` and `allowPaidAi: !1` in `_worker.js`). Even if `PAID_GEMINI_API_KEY` or `PAID_GROK_API_KEY` is present in Cloudflare, no paid AI API calls are made in V1.001.

---

## 1. Summary Matrix

| Service / Binding | Purpose | Dependent Feature | Cost / Tier | V1.001 Status |
|---|---|---|---|---|
| **Cloudflare D1 (`DB`)** | Primary SQLite database (users, sync, library, reviews, purchases, audit log, BOBO) | Entire app | Free tier available | **Required** |
| **Cloudflare R2 (`BOOKS`)** | Binary ebook file storage (up to 100 MB/book) | Library CMS uploads | Free tier available | Optional (D1 chunked fallback active) |
| **Google Identity Services (`GOOGLE_CLIENT_ID`)** | One-tap Google Sign-In + Admin verification | Auth, Sync, `/kelylo/` Admin | Free | Required for Google Auth & Admin |
| **Web Push / VAPID** | Closed-app push notifications | Reminders | Free (Web Push standard) | Optional (in-app alerts always work) |
| **Groq API (`GROQ_API_KEY`)** | Free-tier BOBO cloud AI (`openai/gpt-oss-120b`) | BOBO assistant | Free tier available | Optional |
| **Google Gemini API (`GEMINI_API_KEY`)** | Free-tier BOBO cloud AI (`gemini-3.5-flash-lite`) & Snap & Plan | BOBO assistant | Free tier available | Optional |
| **xAI Grok API (`GROK_API_KEY` / `XAI_API_KEY`)** | Base BOBO provider (`grok-3-mini`) | BOBO assistant | API key required | Optional |
| **Google AdSense (`ca-pub-2018487631294775`)** | Clearly labelled ads for Free users only | Free-tier monetization | Revenue-generating (no user cost) | Active (Free tier only) |
| **Stripe** | Subscription & individual book checkout + webhook verification | Pro/Premium & paid books | Paid (transaction fees) | Optional / Disabled until keys added |
| **Paid AI (`PAID_GEMINI_API_KEY` / `PAID_GROK_API_KEY`)** | Future paid reasoning models | Future BOBO tiers | Paid | **Disabled in V1.001** |
| **Telegram Bot (`TELEGRAM_BOT_TOKEN`)** | Legacy webhook code still exists in `_worker.js` | Removed from UI | Free | **Legacy / Not exposed in UI** |

---

## 2. Exact Environment Variables & Code Locations

### Core Database & Storage
- **`DB` (Cloudflare D1 Binding)**
  - **Code:** `_worker.js` (`Mt()`, `ensureAdminTables()`, `ensureLibraryTables()`, all `/api/*` routes)
  - **How to configure:** Cloudflare Dashboard → Workers/Pages → your project → **Settings → Bindings → Add D1 database** named `DB`.
  - **How to test:** Visit `https://boringo.kelylo.workers.dev/api/health` → expect `"database": "ok"`.
- **`BOOKS` (Cloudflare R2 Binding — optional)**
  - **Code:** `_worker.js` (`/api/admin/library`, `PUT /api/admin/library/file/:id`, `/api/library/dl/:token`)
  - **How to configure:** Bind an R2 bucket named `BOOKS` in Cloudflare Settings → Bindings. Without `BOOKS`, Boringo automatically stores uploaded ebooks in D1 `library_chunks` (`360 KB` chunks, up to 25 MB/book).
  - **How to test:** Inside `/kelylo/` → **Library CMS**, storage badge displays **Cloudflare R2** instead of **Cloudflare D1**.

### Authentication & Private Admin Console
- **`GOOGLE_CLIENT_ID` (Text / Env var)**
  - **Code:** `_worker.js` (`verifyGoogleIdToken()`, `authGoogle()`, `requireAdmin()`), `assets/admin.js`, `assets/store.js`
  - **Setup:** Create an OAuth 2.0 Web Client in Google Cloud Console → add authorized JavaScript origins: `https://boringo.kelylo.workers.dev` (and your future custom domain).
  - **Test:** `/api/health` returns non-empty `"googleClientId"`.
- **`ADMIN_ROUTE` (Text — optional)**
  - **Code:** `_worker.js` (`getAdminSlug()`)
  - **Default:** `kelylo` (serves `/kelylo/`). Only accepts `[a-z0-9_-]{3,40}`.
- **`ADMIN_EMAILS` (Secret or Text — optional)**
  - **Code:** `_worker.js` (`getAuthorizedAdminEmails()`)
  - **Purpose:** Comma-separated extra Google-verified administrator emails in addition to initial owner `niyonsabakevin@gmail.com` and database rows in `admin_users`.
- **`ADMIN_SECRET` (Secret — optional backup)**
  - **Code:** `_worker.js` (`requireAdmin()`)
  - **Purpose:** Server-to-server `x-admin-key` secret for automated scripts/tests. Never expose in frontend code.

### Scheduled Reminders & Web Push
- **`CRON_SECRET` (Secret)**
  - **Code:** `_worker.js` (`/api/cron`), `timer-worker/boringo-timer-worker.js`
  - **Test:** `POST /api/cron` with wrong `x-cron-key` returns `403`; with valid key returns `200`.
- **`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (Secrets — optional)**
  - **Code:** `_worker.js` (`vapid()`, push sender)
  - **Notes:** Boringo auto-generates VAPID keys in D1 `settings` if omitted, or uses explicit Cloudflare secrets when supplied. Note that iOS Safari requires **Add to Home Screen** (iOS 16.4+) for external Web Push.

### BOBO AI Providers (Free Tier Only in V1.001)
- **Code:** `source/bobo.server.js` (compiled into `_worker.js` by `node source/build.mjs`)
- **Secrets:**
  - `GROQ_API_KEY` — Free tier Groq endpoint (`https://api.groq.com/openai/v1/chat/completions`), default model `openai/gpt-oss-120b` (override with `GROQ_MODEL`).
  - `GEMINI_API_KEY` — Free tier Gemini endpoint (`generativelanguage.googleapis.com/v1beta/models/...`), default model `gemini-3.5-flash-lite` (override with `GEMINI_MODEL`).
  - `GROK_API_KEY` or `XAI_API_KEY` — xAI endpoint (`https://api.x.ai/v1/chat/completions`), default model `grok-3-mini` (override with `GROK_MODEL`).
- **Routing env vars (optional):** `AI_PRIMARY` (`groq|gemini|grok`), `AI_ROUTING` (`smart|primary|rotate`), `BOBO_FREE_DAILY` (`10`), `BOBO_PRO_DAILY` (`40`), `BOBO_PREMIUM_DAILY` (`120`).
- **Disabled in V1.001:** `PAID_GEMINI_API_KEY`, `PAID_GROK_API_KEY`, `PAID_GEMINI_MODEL`, `PRO_GEMINI_MODEL`, `PAID_GROK_MODEL` are ignored while `PAID_AI_ENABLED = !1`.
- **Test:** Open `/kelylo/` → **BOBO & API Monitor** to inspect live configured flags (booleans only, never key values) and 14-day usage.

### Advertising
- **Google AdSense**
  - **Code:** `index.html`, `assets/store.js`, `ads.txt`
  - **Client / Unit:** `ca-pub-2018487631294775`, slot `2524053416`
  - **Gating:** Shown strictly to `free` users on Today & Progress. Automatically suppressed for `pro` and `premium` users.

### Payments (Optional / Unconfigured by Default)
- **Stripe Secrets:**
  - `STRIPE_SECRET_KEY` — Required to enable both Pro/Premium subscription checkout (`/api/billing/checkout`) and individual book checkout (`/api/library/:id/checkout`).
  - `STRIPE_WEBHOOK_SECRET` — Required to cryptographically verify `POST /api/billing/webhook` (`stripe-signature`).
  - `STRIPE_PRO_PRICE_ID`, `STRIPE_PREMIUM_PRICE_ID` — Recurring Price IDs for Pro and Premium subscriptions.
- **When unconfigured:** Both subscription and book checkout endpoints return `{ ok: false, configured: false, message: "..." }` honestly without creating fake purchases or charging users.

### Origin / URL Configuration
- **`APP_URL` (Text — recommended):** Set to `https://boringo.kelylo.workers.dev` (update when custom domain is purchased).

---

## 3. How to Add a New API Safely

1. **Store the secret in Cloudflare only** (Dashboard → Settings → Variables and Secrets → Encrypt). Never put keys in `assets/*.js`, `index.html`, `admin.html`, `sw.js`, or git commits.
2. **Call it strictly from `_worker.js` or `source/bobo.server.js`**, adding a `timeout` (`AbortController`), clean error handling, and never echoing provider error bodies to users.
3. **Add rate limiting** using `boThrottle(env, req, bucket, maxPerWindow)`.
4. **Update `/api/admin/system`** in `_worker.js` to expose a boolean readiness flag only (never the secret value).
5. **Document the new variable here**, run `node source/build.mjs`, and verify with `node source/tests/run-all.mjs source/tests/v3-test.mjs`.
