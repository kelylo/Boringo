# Boringo V1.001 — Complete API, Binding & Secret Setup Guide

This guide documents **every binding, environment variable, and secret actually read by the Boringo V1.001 codebase** (`_worker.js`, `source/bobo.server.js`, and `timer-worker/boringo-timer-worker.js`), with **exact names**, **where to create each key**, **value formats**, and **how to verify everything works**.

- **Current live URL:** `https://boringo.kelylo.workers.dev`
- **Private Admin Console:** `https://boringo.kelylo.workers.dev/kelylo/`
- **App version:** `V1.001`

> **Important V1.001 Policy — Paid AI is Locked Off:**
> In `V1.001`, `PAID_AI_ENABLED = !1` in `source/bobo.server.js` and `allowPaidAi: !1` in `_worker.js`. Even if you add `PAID_GEMINI_API_KEY` or `PAID_GROK_API_KEY` in Cloudflare, **no paid AI API calls are triggered in V1.001**. Only the free-tier / base AI keys run.

> **Security Rule:** Never paste secrets or API keys into frontend files (`assets/*.js`, `index.html`, `admin.html`, `sw.js`), public chats, or GitHub commits. All secrets belong **only** in Cloudflare → **Settings → Variables and Secrets** (stored as **Secret / Encrypted**).

---

## 1. Quick-Start: What You Actually Need

You do **not** need to set up every variable at once. Follow these three buckets:

1. **Minimum to launch today (Core App + Google Login + Admin + BOBO)**
   - `DB` *(D1 Database Binding — required)*
   - `APP_URL` *(Text Variable — `https://boringo.kelylo.workers.dev`)*
   - `GOOGLE_CLIENT_ID` *(Text Variable — enables Google Sign-In & `/kelylo/` Admin access)*
   - At least **one** AI key: `GROQ_API_KEY` **or** `GEMINI_API_KEY` *(Encrypted Secret)*
2. **Recommended for the complete V1.001 experience (all \$0 free tier)**
   - `CRON_SECRET` *(Encrypted Secret — set the **same** value on both `boringo` and `boringo-timer`)*
   - `boringo-timer` Worker deployed with Cron Trigger `* * * * *` *(powers closed-app Web Push notifications)*
   - Second AI key (`GEMINI_API_KEY` + `GROQ_API_KEY`, or `GROK_API_KEY`) for automatic fallback if one hits a rate limit
3. **Optional / Later (only if needed — do NOT enable yet)**
   - `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRO_PRICE_ID`, `PADDLE_PREMIUM_PRICE_ID` *(Paddle Billing — optional until launching paid plans)*
   - `BOOKS` *(R2 Bucket Binding — NOT needed for 100-page ebooks; D1 already stores up to **25 MB/book** for free with no card required)*
   - `ADMIN_ROUTE`, `ADMIN_EMAILS`, `ADMIN_SECRET`
   - `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` *(auto-generated in D1 if left blank)*
   - `GOOGLE_SITE_VERIFICATION`

---

## 2. Exact Names Reference Table

Copy these names **character-for-character** (case-sensitive!).

### A. Core Cloudflare Bindings & App URL

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Notes & Code Default |
|---|---|---|---|---|---|
| `DB` | **D1 Database Binding** | `boringo` main app | **Required** | Select your D1 database | Stores users, sync data, tasks, motivators, **ebooks (up to 25 MB/book free)**, reviews, purchases, audit log, BOBO |
| `BOOKS` | **R2 Bucket Binding** | `boringo` main app | **Not needed** *(optional >25 MB only)* | — | Skip this for 100-page ebooks — D1 stores them automatically with no card required |
| `APP_URL` | **Text Variable** | `boringo` main app **and** `boringo-timer` | **Recommended** | `https://boringo.kelylo.workers.dev` | No trailing slash! Update when you connect a custom domain |

### B. Authentication & Private Admin Console (`/kelylo/`)

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Notes & Code Default |
|---|---|---|---|---|---|
| `GOOGLE_CLIENT_ID` | **Text Variable** | `boringo` main app | **Required for Google Login & Admin** | `1234567890-abc...apps.googleusercontent.com` | Public OAuth Web Client ID (safe to expose via `/api/health`) |
| `ADMIN_ROUTE` | **Text Variable** | `boringo` main app | Optional | `kelylo` | Serves `/<ADMIN_ROUTE>/`. Allowed chars: `[a-z0-9_-]{3,40}`. Default: `kelylo` |
| `ADMIN_EMAILS` | **Secret** or **Text** | `boringo` main app | Optional | `friend@gmail.com,team@domain.com` | Comma-separated extra Google-verified admin emails (in addition to `niyonsabakevin@gmail.com` and in-panel `admin_users`) |
| `ADMIN_SECRET` | **Secret (Encrypted)** | `boringo` main app | Optional | Long random string (32+ chars) | Backup `x-admin-key` header for automated scripts/tests only; never used in browser UI |

### C. BOBO AI Providers (Free Tier Active in V1.001)

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Default Model / Code Default |
|---|---|---|---|---|---|
| `GROQ_API_KEY` | **Secret (Encrypted)** | `boringo` main app | Optional (1+ AI key needed) | `gsk_...` | Default model: `openai/gpt-oss-120b` |
| `GEMINI_API_KEY` | **Secret (Encrypted)** | `boringo` main app | Optional (1+ AI key needed) | `AIza...` | Default model: `gemini-3.5-flash-lite` (also used for Snap & Plan / vision / transcription) |
| `GROK_API_KEY` | **Secret (Encrypted)** | `boringo` main app | Optional | `xai-...` | Alias: `XAI_API_KEY`. Default model: `grok-3-mini` |
| `XAI_API_KEY` | **Secret (Encrypted)** | `boringo` main app | Optional | `xai-...` | Alternate name for `GROK_API_KEY` — set **one**, not both |

#### Optional BOBO Tuning & Routing Variables (`Text Variable`, all have safe defaults)

| Exact Name | Allowed Values / Format | Default | Purpose |
|---|---|---|---|
| `AI_PRIMARY` | `groq` \| `gemini` \| `grok` | `auto` | Preferred first provider before automatic fallback |
| `AI_ROUTING` | `smart` \| `primary` \| `rotate` | `smart` | Provider selection strategy across configured keys |
| `RESEARCH_PRIMARY` | `groq` \| `gemini` \| `grok` | auto | Preferred provider for web-research requests |
| `GROQ_MODEL` | Model ID string | `openai/gpt-oss-120b` | Override Groq model |
| `GEMINI_MODEL` | Model ID string | `gemini-3.5-flash-lite` | Override Gemini text model |
| `GROK_MODEL` | Model ID string | `grok-3-mini` | Override xAI Grok model |
| `GEMINI_VISION_MODEL` | Model ID string | auto | Override Gemini model for Snap & Plan image analysis |
| `GEMINI_TRANSCRIBE_MODEL` | Model ID string | auto | Override Gemini model for voice transcription |
| `GEMINI_TIMEOUT_MS` | Milliseconds | built-in default | Timeout per Gemini request |
| `GROQ_DAILY` | Integer | built-in default | Soft daily cap before preferring another provider |
| `GEMINI_DAILY` | Integer | built-in default | Soft daily cap before preferring another provider |
| `GROK_DAILY` | Integer | built-in default | Soft daily cap before preferring another provider |
| `BOBO_FREE_DAILY` | Integer | `10` | Daily cloud BOBO message limit for **Free** users (offline local BOBO is unlimited) |
| `BOBO_PRO_DAILY` | Integer | `40` | Daily cloud BOBO message limit for **Pro** users |
| `BOBO_PREMIUM_DAILY` | Integer | `120` | Daily cloud BOBO message limit for **Premium** users |
| `BOBO_DAILY` | Integer | falls back to tier limits | Legacy global daily cap override |
| `BOBO_MAX_WRITES` | Integer | built-in default | Max database tool actions per single BOBO turn |

### D. Closed-App Push Notifications & Timer Worker

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Notes & Code Default |
|---|---|---|---|---|---|
| `CRON_SECRET` | **Secret (Encrypted)** | `boringo` main app **and** `boringo-timer` | **Recommended** | Long random string (32+ chars) | Must match **identically** on both Workers! Sent in `x-cron-key` header |
| `VAPID_PUBLIC_KEY` | **Text** or **Secret** | `boringo` main app | Optional | Base64url P-256 public key | Auto-generated & saved in D1 `settings` if omitted |
| `VAPID_PRIVATE_KEY` | **Secret (Encrypted)** | `boringo` main app | Optional | Base64url P-256 private key | Auto-generated & saved in D1 `settings` if omitted |
| `VAPID_SUBJECT` | **Text Variable** | `boringo` main app | Optional | `mailto:niyonsabakevin15@gmail.com` | Contact URI for Web Push providers |

### E. Paddle Billing & Library Book Checkout (`https://www.paddle.com`) *(Optional / Future)*

> **Why Paddle?** Paddle acts as your **Merchant of Record** — it handles global payments, VAT/GST/sales tax, invoices, and chargebacks automatically for digital products and subscriptions.

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Notes |
|---|---|---|---|---|---|
| `PADDLE_API_KEY` | **Secret (Encrypted)** | `boringo` main app | Only when enabling payments | `pdl_sdbx_apikey_...` or `pdl_live_apikey_...` | Enables `/api/billing/checkout` & `/api/library/:id/checkout` |
| `PADDLE_WEBHOOK_SECRET` | **Secret (Encrypted)** | `boringo` main app | Only when enabling payments | `pdl_ntfset_...` | Verifies `Paddle-Signature` (`ts=...;h1=...` HMAC-SHA256) on `POST /api/billing/webhook` |
| `PADDLE_PRO_PRICE_ID` | **Text Variable** | `boringo` main app | Only for Pro subscriptions | `pri_01...` | Recurring Price ID for **Pro** plan |
| `PADDLE_PREMIUM_PRICE_ID` | **Text Variable** | `boringo` main app | Only for Premium subscriptions | `pri_01...` | Recurring Price ID for **Premium** plan |
| `PADDLE_ENV` | **Text Variable** | `boringo` main app | Optional | `sandbox` or `production` | Auto-detects `sandbox` if `PADDLE_API_KEY` starts with `pdl_sdbx_`; otherwise uses `production` |

### F. Advertising & SEO Verification

| Exact Name | Cloudflare Type | Where to Add | Required? | Format / Value Example | Notes |
|---|---|---|---|---|---|
| **Google AdSense** | Hardcoded in `index.html`, `assets/store.js`, `ads.txt` | — | Already active | `ca-pub-2018487631294775` / slot `2524053416` | Shown **only** to `free` users; auto-hidden for `pro` & `premium` |
| `GOOGLE_SITE_VERIFICATION` | **Text Variable** | `boringo` main app | Optional | Token from Google Search Console | Injects `<meta name="google-site-verification" ...>` server-side |

### G. Disabled / Legacy Variables in V1.001 *(Do NOT configure yet)*

| Exact Name | Status in V1.001 | Reason |
|---|---|---|
| `PAID_GEMINI_API_KEY` | **Ignored** | Hard-locked off (`PAID_AI_ENABLED = !1`) |
| `PAID_GROK_API_KEY` | **Ignored** | Hard-locked off (`PAID_AI_ENABLED = !1`) |
| `PAID_GEMINI_MODEL` | **Ignored** | Hard-locked off (`PAID_AI_ENABLED = !1`) |
| `PRO_GEMINI_MODEL` | **Ignored** | Hard-locked off (`PAID_AI_ENABLED = !1`) |
| `PAID_GROK_MODEL` | **Ignored** | Hard-locked off (`PAID_AI_ENABLED = !1`) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_ALLOWED_IDS` | **Legacy** | Telegram bot removed from Boringo UI in V1.001 |

---

## 3. Step-by-Step Guide: How to Create Each API & Binding

### Step 1 — Cloudflare D1 Database (`DB`)
1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Storage & Databases → D1 SQL Database**.
2. Click **Create** → name it e.g. `boringo-db` → click **Create**.
3. Open your **Boringo** Worker/Pages project → **Settings → Bindings → Add → D1 Database**.
   - **Variable name:** `DB` *(exact uppercase)*
   - **D1 database:** select `boringo-db`
4. Save and redeploy. Boringo creates all tables automatically on the first request (`Mt()`, `ensureAdminTables()`, `ensureLibraryTables()`).

### Step 2 — Ebook Storage *(Already Included — Skip R2!)*
You **do not** need Cloudflare R2 (`BOOKS`) or a payment card for ebooks under 25 MB (a typical 100-page PDF or EPUB is **0.5–5 MB**).

- Boringo automatically stores uploaded ebooks inside your free **Cloudflare D1 (`DB`)** database in `360 KB` chunks (up to **25 MB/book**).
- Inside `/kelylo/` → **Library CMS**, you should see `Storage: Cloudflare D1 · Max 25.0 MB/book` — that is the expected free setup.
- You can also choose **HTTPS URL** in Library CMS to link a file hosted elsewhere for free.
- *(Only if you ever upload single files over 25 MB in the future would you optionally bind an R2 bucket named `BOOKS`.)*

### Step 3 — Application URL (`APP_URL`)
1. Add a **Text Variable** named `APP_URL`:
   - **Value:** `https://boringo.kelylo.workers.dev` *(no trailing slash)*
2. When you buy a custom domain later, update `APP_URL` to `https://yourdomain.com` on **both** `boringo` and `boringo-timer`.

### Step 4 — Google Identity Sign-In (`GOOGLE_CLIENT_ID`)
This enables one-tap Google Sign-In for users **and** secures your private `/kelylo/` Admin Console.

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project (e.g., `Boringo`).
3. Go to **Google Auth Platform** (or **APIs & Services → OAuth consent screen**):
   - **User Type:** External
   - **App name:** `Boringo`
   - **Support email:** your email (e.g. `niyonsabakevin@gmail.com`)
   - **Privacy Policy link:** `https://boringo.kelylo.workers.dev/privacy.html`
   - **Terms of Service link:** `https://boringo.kelylo.workers.dev/terms.html`
   - Save and publish (move from Testing → In Production when ready so any Google user can sign in).
4. Go to **Clients** (or **Credentials → Create Credentials → OAuth client ID**):
   - **Application type:** `Web application`
   - **Name:** `Boringo Web`
   - **Authorized JavaScript origins:**
     - `https://boringo.kelylo.workers.dev`
     - *(Add your future custom domain here later too)*
   - **Authorized redirect URIs:** Leave empty (Boringo uses Google Identity Services ID tokens, not redirect OAuth).
5. Copy the generated **Client ID** (`...apps.googleusercontent.com`).
6. Add it to Cloudflare on the `boringo` project as a **Text Variable**:
   - **Name:** `GOOGLE_CLIENT_ID`
   - **Value:** `your-client-id.apps.googleusercontent.com`
7. **Admin note:** `niyonsabakevin@gmail.com` is already authorized as the initial owner administrator in code. Once signed in with Google at `https://boringo.kelylo.workers.dev/kelylo/`, you can add/remove additional admin emails directly inside **Settings & System → Authorized Administrators** (or via `ADMIN_EMAILS`).

### Step 5 — BOBO Free-Tier AI Keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `GROK_API_KEY`)
Adding **two** free providers (recommended: Groq + Gemini) gives BOBO automatic failover if one provider times out or hits a rate limit.

- **Groq (`GROQ_API_KEY`) — Fast free tier**
  1. Go to [Groq Console](https://console.groq.com/keys).
  2. Sign in → click **Create API Key** → name it `boringo-prod`.
  3. Copy the key (starts with `gsk_`).
  4. In Cloudflare, add as **Secret (Encrypted)** named `GROQ_API_KEY`.

- **Google Gemini (`GEMINI_API_KEY`) — Free tier + Vision/Voice**
  1. Go to [Google AI Studio](https://aistudio.google.com/apikey).
  2. Sign in → click **Create API key**.
  3. Copy the key (starts with `AIza`).
  4. In Cloudflare, add as **Secret (Encrypted)** named `GEMINI_API_KEY`.

- **xAI Grok (`GROK_API_KEY`) — Optional third fallback**
  1. Go to [xAI Console](https://console.x.ai/) → **API Keys → Create API Key**.
  2. Copy the key (starts with `xai-`).
  3. In Cloudflare, add as **Secret (Encrypted)** named `GROK_API_KEY`.

> **Tip:** Do **not** set `PAID_GEMINI_API_KEY` or `PAID_GROK_API_KEY` yet — they are intentionally ignored in V1.001 until you decide to launch paid AI in a future version.

### Step 6 — Closed-App Push Notifications (`CRON_SECRET` + `boringo-timer`)
`timer-worker/boringo-timer-worker.js` wakes Boringo's reminder engine **every minute** so Web Push notifications arrive even when the app is closed.

1. Generate a strong random secret (e.g. 32–48 random characters — letters, digits, hyphens).
2. Add **Encrypted Secret** `CRON_SECRET` on the **`boringo` main app**.
3. Open (or create) the **`boringo-timer`** Worker in Cloudflare:
   - Paste/deploy the code from `timer-worker/boringo-timer-worker.js`.
   - Go to **Settings → Variables and Secrets**:
     - Add **Text Variable** `APP_URL1` = `https://boringo.kelylo.workers.dev` *(also supports `APP_URL` and defaults directly to `https://boringo.kelylo.workers.dev`)*
     - Add **Encrypted Secret** `CRON_SECRET` = *(exact same value you used on `boringo`)*
   - Go to **Settings → Trigger Events → Add Cron Trigger**:
     - **Schedule:** `* * * * *` *(runs every minute)*
4. **Optional VAPID keys:** You do **not** need to generate `VAPID_PUBLIC_KEY` or `VAPID_PRIVATE_KEY` — Boringo auto-generates and stores a valid EC P-256 keypair in D1 `settings` on first push setup. Only set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` (`mailto:you@domain.com`) if you want to pin your own keys across fresh databases.
   - *iOS Safari note:* External Web Push on iPhone/iPad requires installing Boringo via **Share → Add to Home Screen** (iOS 16.4+).

### Step 7 — Paddle Billing Payments & Paid Library Books *(Optional — when ready to sell)*
Until these keys are added, Boringo honestly shows *"not configured yet — no charge was made and no purchase was recorded"* with zero fake purchases.

**How Library book pricing works automatically with Paddle:**
- Book price **`$0.00`**: Free for **Free**, **Pro**, and **Premium** users.
- Book price **`> $0.00`**:
  - **Free** users pay **full price** (`100%`).
  - **Pro** users automatically get **50% off** (`Math.round(price_cents * 0.5)`).
  - **Premium** users get the book **free** (`$0`, immediate read & download).
- Boringo creates **non-catalog inline Paddle transactions** for priced ebooks (`POST /transactions` with `tax_category: "ebooks"`), so you do **not** need to create a separate Paddle Price ID for every single book you upload in `/kelylo/`!

**Setup steps when ready:**
1. **Account & Website Verification URLs:**
   - Create an account at [Paddle](https://www.paddle.com/) (and use **Sandbox** at [sandbox-vendors.paddle.com](https://sandbox-vendors.paddle.com/) to test before going live).
   - In **Account settings → Website approval** *(or **Checkout → Website approval** / the onboarding **"Tell us about your website"** prompt)*, submit these exact 5 URLs:
     - **Web domain:** `https://boringo.kelylo.workers.dev`
     - **Pricing page:** `https://boringo.kelylo.workers.dev/pricing.html`
     - **Terms of service:** `https://boringo.kelylo.workers.dev/terms.html`
     - **Privacy policy:** `https://boringo.kelylo.workers.dev/privacy.html`
     - **Refund policy:** `https://boringo.kelylo.workers.dev/refund.html`
   - *(Update all 5 URLs later when you attach a custom domain.)*
2. **Create your API Key (`PADDLE_API_KEY`):**
   - Go to **Account settings → Authentication → API keys → New API key** *(shown as **Developer tools → Authentication** in older Paddle layouts)*.
   - Grant permissions: **Transaction** (Write), **Product** (Read), **Price** (Read), **Customer** (Read/Write).
   - Copy the key (`pdl_sdbx_apikey_...` for Sandbox, or `pdl_live_apikey_...` for Live).
   - In Cloudflare (`boringo`), save it as **Secret (Encrypted)** named **`PADDLE_API_KEY`**.
3. **Create your 2 Subscription Products & Prices (`PADDLE_PRO_PRICE_ID`, `PADDLE_PREMIUM_PRICE_ID`):**
   - Go to **Catalog → Products → New product**.
   - Create **Boringo Pro** → add a recurring **Price** (`$4.99/mo` or `$39/yr`) → copy its Price ID (`pri_...`) → save in Cloudflare as **Text Variable** **`PADDLE_PRO_PRICE_ID`**.
   - Create **Boringo Premium** → add a recurring **Price** (`$9.99/mo` or `$79/yr`) → copy its Price ID (`pri_...`) → save in Cloudflare as **Text Variable** **`PADDLE_PREMIUM_PRICE_ID`**.
4. **Set your Default Payment Link (required by Paddle Checkout):**
   - Go to **Checkout → Checkout settings → Default payment link** *(or **Account settings → Checkout settings** if grouped under Account settings)*.
   - Enter your approved domain: `https://boringo.kelylo.workers.dev` *(update when you buy a custom domain)*.
5. **Create your Webhook Notification Destination (`PADDLE_WEBHOOK_SECRET`):**
   *Why?* This is how Paddle tells Boringo *"a payment just succeeded"* or *"a user cancelled"* so Pro, Premium, and purchased ebooks unlock automatically.
   - In Paddle, go to **Events → Notifications → New destination** *(shown as **Developer tools → Notifications** in older Paddle layouts, or search **Notifications** in Paddle's sidebar)*.
   - Fill in these exact fields:
     - **Description:** `Boringo Billing`
     - **Notification type:** `Webhook`
     - **URL:** `https://boringo.kelylo.workers.dev/api/billing/webhook`
   - Scroll to **Events** and tick **only these 5 boxes**:
     - Under **Transactions:** `transaction.completed`
     - Under **Subscriptions:** `subscription.activated`, `subscription.updated`, `subscription.paused`, `subscription.canceled`
   - Click **Save destination**.
   - **How to get the Secret key (`pdl_ntfset_...`):**
     1. Back on the **Notifications** list, click the three-dot menu (**`⋮`**) on your new `Boringo Billing` row.
     2. Click **Edit destination** (or **View**).
     3. Reveal and copy the **Secret key** — it starts with **`pdl_ntfset_`**.
   - In Cloudflare → **`boringo`** Worker → **Settings → Variables and Secrets → Add**:
     - **Type:** `Secret` *(encrypted — do NOT choose Text)*
     - **Name:** `PADDLE_WEBHOOK_SECRET`
     - **Value:** paste your `pdl_ntfset_...` key
     - Click **Save and Deploy**.
6. **Sandbox vs. Live (`PADDLE_ENV` — you can skip this!):**
   - You **do not** need to create `PADDLE_ENV`. Boringo detects it automatically from your `PADDLE_API_KEY`:
     - Key starts with **`pdl_sdbx_`** → automatically uses **Sandbox** (test mode, no real money).
     - Key starts with **`pdl_live_`** → automatically uses **Live** (real payments).
   - *(Only add a Text Variable named `PADDLE_ENV` set to `sandbox` or `production` if you ever want to override that automatic detection.)*

### Step 8 — Google Search Console Verification *(Optional)*
1. Go to [Google Search Console](https://search.google.com/search-console) → add property `https://boringo.kelylo.workers.dev`.
2. Choose **HTML tag** verification and copy only the `content="..."` token.
3. Add **Text Variable** `GOOGLE_SITE_VERIFICATION` = that token in Cloudflare.

---

## 4. Where to Enter Variables in Cloudflare Dashboard

> **Why Workers needs `wrangler.jsonc`:** This repository now includes [wrangler.jsonc](../wrangler.jsonc) (`"main": "./_worker.js"`, `"binding": "ASSETS"`, `"keep_vars": true`) and [.assetsignore](../.assetsignore). Without `wrangler.jsonc`, Cloudflare Workers treats the repo as **static assets only** and disables **Runtime variables and secrets**, **Bindings**, and **Observability** in the dashboard.
>
> **Important for D1 (`DB`):** Because `wrangler.jsonc` is the source of truth on Cloudflare Workers, after you add `DB` (D1) in the dashboard, copy the generated `d1_databases` JSON snippet from Cloudflare into `wrangler.jsonc` (replace the commented example) so future Git deployments keep `DB` attached. Encrypted secrets are always preserved automatically, and `keep_vars: true` preserves plaintext dashboard variables. *(You can skip `BOOKS` / R2 completely.)*

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages**.
2. Click your project (**`boringo`** or **`boringo-timer`**).
3. Click **Settings → Variables and Secrets** (for text vars & secrets) or **Settings → Bindings** (for `DB` D1).
4. Click **Add**:
   - Choose **Text** for non-secret config (`APP_URL`, `GOOGLE_CLIENT_ID`, `ADMIN_ROUTE`, model overrides, Price IDs, `GOOGLE_SITE_VERIFICATION`).
   - Choose **Secret** (encrypted) for every API key and secret (`GROQ_API_KEY`, `GEMINI_API_KEY`, `GROK_API_KEY`, `CRON_SECRET`, `ADMIN_SECRET`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `VAPID_PRIVATE_KEY`).
5. Click **Save and Deploy** — new values take effect after deployment completes.

---

## 5. Verification Checklist & Troubleshooting

### Quick Live Checks
| Check | How to Run | Expected Result |
|---|---|---|
| Health & DB | Open `https://boringo.kelylo.workers.dev/api/health` | `ok: true`, `version: "1.001"`, `paidAiEnabled: false`, non-empty `googleClientId` |
| Admin & API Matrix | Sign in with Google at `/kelylo/` → **Settings & System** | Shows live **Ready / Off** status for D1, R2, Google Sign-In, Cron, VAPID, Groq, Gemini, Grok, Paddle (never prints secret values) |
| BOBO AI Monitor | In `/kelylo/` → **BOBO & API Monitor** | Active free providers show green **Active**; Paid AI shows **Disabled (V1.001)** |
| Timer Worker | Open your `boringo-timer` Worker URL in a browser | Returns JSON `{ "ok": true, "status": 200, "target": "https://boringo.kelylo.workers.dev/api/cron" }` |

### Common Issues & Fixes
| Symptom | Likely Cause | Fix |
|---|---|---|
| `"The database is not linked"` (`503`) | Missing D1 binding named `DB` | Bind your D1 database as exact uppercase **`DB`** and redeploy |
| Google Sign-In button won't appear | `GOOGLE_CLIENT_ID` missing or origin mismatch | Add `https://boringo.kelylo.workers.dev` under **Authorized JavaScript origins** in Google Cloud Console |
| `/kelylo/` says *Access denied* (`403`) | Not signed in with an authorized Google email | Sign in using `niyonsabakevin@gmail.com` or an email listed in `ADMIN_EMAILS` / `admin_users` |
| Closed-app push notifications don't arrive | `boringo-timer` still running old code or mismatched `CRON_SECRET` | Redeploy updated `timer-worker/boringo-timer-worker.js`, confirm `APP_URL1` = `https://boringo.kelylo.workers.dev` (or default), matching `CRON_SECRET` on **both** Workers, and cron trigger `* * * * *` |
| Library CMS shows `Max 25.0 MB/book` | Normal free D1 storage mode | No action needed! Easily holds 100-page ebooks (typically 0.5–5 MB) with zero R2 cost or card required |
| BOBO only gives offline replies | No AI key set, or invalid key format | Confirm `GROQ_API_KEY` (`gsk_...`) or `GEMINI_API_KEY` (`AIza...`) is saved as a Secret and redeploy |
| Book/Plan checkout says *"not configured yet"* | Paddle secrets not added | Normal & honest until Step 7 (`PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRO_PRICE_ID`, `PADDLE_PREMIUM_PRICE_ID`) is completed |

---

## 6. How to Add a New API Safely (Developer Checklist)

1. Store credentials **only** as Cloudflare encrypted Secrets — never in `assets/*.js`, HTML, `sw.js`, or git.
2. Call external APIs strictly from `_worker.js` or `source/bobo.server.js` using an `AbortController` timeout and clean user-facing error messages (never forward raw provider error bodies).
3. Add rate limiting with `boThrottle(env, req, bucket, maxPerWindow)`.
4. Expose only a boolean readiness flag in `/api/admin/system` — never the secret string.
5. Document the new variable in this file, run `node source/build.mjs`, and verify with `node source/tests/run-all.mjs source/tests/v3-test.mjs`.
