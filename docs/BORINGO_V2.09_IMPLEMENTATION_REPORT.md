# Boringo v2.09 — Implementation & Verification Report

**Date:** 2026-12-29  
**Version:** `2.09` (asset hash `94B560`, `41` offline service-worker shell files)  
**Target domain:** `https://boringo.pages.dev`  
**Architecture note:** Boringo runs strictly on **Cloudflare Pages + `_worker.js` + D1 (`DB`) + `timer-worker.js`** — it does **not** use Supabase or Firebase. All ownership checks, sessions, and canonical account mappings are enforced server-side in D1 using authenticated bearer session tokens.  
**Direct-upload ZIP:** `C:\Users\niyon\.gemini\antigravity\scratch\boringo-upload.zip` (`71` flat files, `8,555,078` bytes / `8.16 MB`, `testzip=None`, `legacy=0`, `seo=6/6`)

---

## 1. Root Causes Identified

1. **Telegram linking could override a Google account (`boringo-upload/_worker.js` → `zt()`):**  
   When a Google- or Email-signed-in user connected Telegram and that Telegram bot row already had *any* record in `items` or `bobo_convs` (even `prefs/bobo`), the guard `if (dev && !tgHasData && tgUser)` evaluated to `false`. `zt()` left `canonicalOwner = n` (the Telegram-only row), replacing the Google account session instead of attaching Telegram to the registered Google account.
2. **Google was not enforced as primary identity (`_worker.js` → `authGoogle()` & `Ut()`):**  
   Linking Google onto a Telegram-only account left `auth_provider = 'telegram'` instead of promoting `'google'`. `/api/me` (`Ut()`) and `/api/sync` (`svc`) returned `u.auth_provider` verbatim instead of computing priority `google > email > telegram > guest`.
3. **Incomplete `/api/pair` response (`_worker.js` → `en()`):**  
   Pairing via a 6-digit Telegram code returned only `{ token }` without `owner`, `hasServerData`, or `user`, leaving `localStorage.bc_user` stale/empty on the client.
4. **BOBO breaking or desyncing after Telegram authentication (`assets/store.js`, `source/bobo.panel.js`, `source/bobo.server.js`):**  
   - `xAdopt()` never cleared `localStorage.bc_bobo`, never notified `bobo-panel.js` when the active account changed, and skipped resetting `y.items`/`y.since = 0` when switching accounts after onboarding (`hasRealLocal && meta.hasServerData`), causing stale cross-account cache bleed and conversation 404s.
   - `bobo-panel.js` relied only on local `item("prefs", "bobo")?.ok` instead of reconciling server `ready.ok` from `GET /api/bobo`, and `[data-ok]` only queued a local `put()` + `sync()` instead of posting directly to `POST /api/bobo/consent` — causing `403 { code: "consent" }` on Telegram-authenticated sessions.
   - `boApi()` throttled using `hasTgOwner()` instead of a provider-independent `isSignedInOwner()`.
5. **Non-contextual permission prompts (`assets/onboarding.js`, `source/bobo.panel.js`, `assets/store.js`, `assets/today.js`):**  
   - Onboarding Step 3 presented an `App notifications` enable button during onboarding.
   - Microphone (`getUserMedia`) and Notifications (`Notification.requestPermission`) fired without a subtle in-app pre-prompt explanation or contextual denied-state recovery card.
   - While testing v2.09 in headless Chrome, our E2E tests also caught two real bugs in the new `xPermSheet()` helper: (1) calling `Va(...)` (ad-zone helper) instead of `oe(...)` (sheet modal helper), and (2) an HTML `<dialog>` queued `close`-event race when chaining the pre-prompt directly into the denied recovery card (fixed with `_permSeq` generation tracking + deferred `close` listener registration). Both fixes were re-verified visually and programmatically.
6. **Technical SEO & Indexability (`_worker.js` `Bn.fetch`, `robots.txt`, `index.html`, `about.html`, `privacy.html`, `terms.html`, `assets/shell.js`):**  
   - Private app routes (`/tasks`, `/gym`, `/settings`, `/progress`, etc.) served HTTP 200 `/index.html` without `X-Robots-Tag: noindex, nofollow`.
   - Unknown paths returned HTTP 200 soft-404s instead of real HTTP 404s.
   - `robots.txt` did not disallow private dashboard routes.
   - `index.html` had only a minimal 3-line `#seo-fallback` block; `privacy.html` and `terms.html` lacked `<meta name="description">`, `<meta name="robots">`, and `<link rel="canonical">`.
   - There was no built-in support for `GOOGLE_SITE_VERIFICATION` meta tag injection.

---

## 2. Authentication & Account-Linking Changes

- **`boringo-upload/_worker.js`:**
  - Added **`isSignedInOwner(e, o)`** (true when `google_sub`, `password_hash`, or active `telegram_id` is present).
  - Added **`mergeOwnerInto(e, fromOwner, toOwner)`**: safely merges non-colliding `items` (merging `gday`/`tday` maps, keeping `toOwner` authoritative on conflicts, preserving unique `dtask`/`ex`/`reminder` entries with `_tg` suffixes, and preserving `prefs/bobo` consent if `toOwner` lacks it), moves `bobo_convs`, `bobo_msgs`, `bobo_actions`, `push_subs`, `sessions`, `reminders_sent`, `notices_sent`, `scheduled_pushes`, `notification_logs`, `reservations`, and `runs` to `toOwner`, and removes `fromOwner`.
  - Updated **`en()` (`/api/pair`)** to return `{ ok: true, token, owner, hasServerData, user }` matching `/api/link/status` and `/api/auth/google`.
- **`boringo-upload/assets/store.js`:**
  - Updated **`xAdopt(token, meta)`** to import anonymous guest records *before* wiping local cache, clear `localStorage.bc_bobo` on account switch, reset `y.items`/`y.outbox`/`y.since = 0` when switching accounts or pulling existing server data, and dispatch `bobo:auth-change`.
  - Updated **`xSignOut()`** to dispatch `bobo:auth-change`.

*Security guarantee:* Boringo never merges accounts automatically based on matching unverified Telegram usernames, display names, or email addresses. Merging only occurs after explicit cryptographic `link_requests` confirmation from an authenticated session, and rejects linking if the Telegram account already belongs to a *different* Google-backed account.

---

## 3. How Telegram-Only Authentication Now Works With BOBO

1. Whether a user connects via Telegram deep-link (`/api/link/start` → `/api/link/status`) or 6-digit code (`/api/pair`), the backend returns the full canonical `owner`, `token`, `hasServerData`, and `user` object (`primaryProvider: "telegram"`).
2. `source/bobo.server.js` authenticates purely against canonical `owner` (`o`) and checks `isSignedInOwner(e, o)` instead of `hasTgOwner(e, o)`.
3. `source/bobo.panel.js`:
   - Resets `conv`, `msgs`, `title`, `list`, `ready`, `loaded`, and `localStorage.bc_bobo` whenever `bobo:auth-change` fires.
   - Reconciles `consent()` with server `ready.ok` from `GET /api/bobo` in both directions.
   - Calls `POST /api/bobo/consent` directly on D1 when the user clicks **Start using BOBO** (no longer waiting solely on async sync).
   - Auto-syncs consent once and retries if a stream ever encounters `code: "consent"` while local consent is already enabled.

---

## 4. How Google & Telegram Priority Is Implemented

- **Backend canonical priority (`Ut()` `/api/me` and `/api/sync` `svc`):**
  - Priority order: **`google` → `email` → `telegram` → `guest`**.
  - Returns explicit `authProvider`, `primaryProvider`, and `secondaryProviders` (e.g., `primaryProvider: "google"`, `secondaryProviders: ["telegram"]` when both are connected).
- **Google connected + Telegram connected (`zt()`):**
  - `dev.owner` (the Google/Email account) ALWAYS remains canonical — even when the Telegram row already had prior tasks or BOBO conversations. Telegram-side data is safely merged into `dev.owner` via `mergeOwnerInto()`.
  - Telegram remains attached as a secondary integration for bot commands and notifications.
- **Telegram-only user links Google (`authGoogle()`):**
  - Promotes `auth_provider = 'google'` in place on the same canonical `owner`, keeping all Telegram tasks, BOBO chats, and Telegram bot linking intact as secondary.
- **Telegram disconnected:**
  - Keeps Google/Email sessions, data, and BOBO active (`keptSession: true`) and switches `prefs.remind.chan` from `"telegram"` to `"both"` so Web Push keeps working.
- **Google unavailable or not connected:**
  - Telegram-only authentication remains fully functional for Boringo sync and BOBO execution.
- **Settings UI (`assets/settings.js`):**
  - Clearly renders **`Google · Primary`** and **`Telegram · Secondary`** badges when both are connected.

---

## 5. Contextual Permission Behaviour Changes

- **No new Permissions section in Settings.**
- **Removed onboarding notification prompt:** Deleted the `App notifications` enable card from Step 3 of `assets/onboarding.js`.
- **Gated Today reminder card (`assets/today.js`):** Shown only once the user actually has at least one task/item and has not dismissed or denied notifications.
- **Added `xAskPerm(kind)` in `assets/store.js` (exported to `bobo-panel.js`, `settings.js`, `today.js`):**
  - Checks `window.isSecureContext` first.
  - **Microphone (`"mic"`):** Queries `navigator.permissions.query({ name: "microphone" })` safely (guarded with `try/catch`). Opens a subtle pre-prompt (*"Allow microphone for voice input?"*) on first use before calling `getUserMedia` / `SpeechRecognition`. Remembers `"Not now"` in `sessionStorage` so it never nags. When blocked/denied (`NotAllowedError` / `PermissionDeniedError`), shows a plain-language recovery sheet explaining how to allow Microphone in browser site settings while keeping typing and every other feature working.
  - **Notifications (`"notif"`):** Explains iOS Home Screen requirement when unsupported; opens a subtle pre-prompt (*"Allow reminders on this device?"*) before `Notification.requestPermission()`; remembers `"Not now"` cleanly; shows plain-language browser recovery guidance if blocked while noting Boringo and optional Telegram alerts continue working.
  - **Location:** Boringo does **not** use or request geolocation anywhere (`Permissions-Policy: geolocation=()` enforced in `_headers`).

---

## 6. SEO Improvements & Files Modified

| File | Improvement |
|---|---|
| `boringo-upload/_worker.js` | Added `X-Robots-Tag: noindex, nofollow` to `/api/*`, private `APP_ROUTES` (`/tasks`, `/gym`, `/meals`, `/progress`, `/roadmap`, `/library`, `/settings`, `/life`, `/reps`, `/reserve`), and `/offline.html`. Returned real **HTTP 404** HTML (instead of soft-404 HTTP 200) for unknown non-asset paths. Added optional `GOOGLE_SITE_VERIFICATION` `<meta>` tag injection on `/`, `/index.html`, and `/about.html`. |
| `boringo-upload/assets/shell.js` | Dynamically updates `<meta name="robots">` to `noindex, nofollow` on private app routes and `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1` on `/`. |
| `boringo-upload/robots.txt` | Explicitly `Disallow`s `/api/`, `/offline.html`, and all private dashboard routes while keeping public pages (`/`, `/about.html`, `/brand.html`, `/privacy.html`, `/terms.html`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`) open to Google, Bing, Apple, DuckDuckGo, OpenAI, Perplexity, and Claude search crawlers. |
| `boringo-upload/index.html` | Expanded `#seo-fallback` into structured semantic HTML covering what Boringo is, who it's for, problems solved, how BOBO works, and how to get started (removed synchronously by `shell.js` before Svelte mounts). Bumped `?v=209`. |
| `boringo-upload/about.html` | Added factual sections: *Who Boringo is designed for*, *Problems it solves*, *How BOBO works*, and *How to get started* alongside the existing feature grid and 8 FAQs. Bumped `?v=209`. |
| `boringo-upload/privacy.html` & `terms.html` | Added `<meta name="description">`, `<meta name="robots" content="index, follow">`, and `<link rel="canonical">` + `?v=209` icon href in `<head>` **only** — legal body prose preserved verbatim. |
| `boringo-upload/llms.txt` & `llms-full.txt` | Updated accurately for v2.09 (41 header-grouped Telegram commands, Google-first identity with Telegram fallback, provider-independent BOBO, contextual permissions). |
| `boringo-upload/sitemap.xml` | Verified to contain only the 5 canonical public URLs (`/`, `/about.html`, `/brand.html`, `/privacy.html`, `/terms.html`) and zero private dashboard routes. |
| Version bump (`2.09`) | Updated consistently in `source/build.mjs`, `_worker.js`, `assets/settings.js` (including diagnostics fix `2.03` → `2.09`), `brand.html`, `manifest.webmanifest`, `offline.html`, `source/gen-icons.mjs`, `source/tests/release-test.mjs`, and `source/tests/upgrade-test.mjs`. |

---

## 7. Tests Performed & Actual Results

### Automated Suites
- `source/build.mjs`: **`Boringo 2.09, assets 94B560, 41 files in the offline shell`** (exit 0)
- `source/tests/verify-bundle.mjs`: **`Syntax OK on 18 JS files` · `ES exports, HTML assets, SEO/JSON-LD & SW check: ALL OK swFiles= 41`** (exit 0)
- `source/tests/v209-test.mjs`: **7 passed, 0 failed** (exit 0)
- `source/tests/release-test.mjs`: **13 passed, 0 failed** (exit 0)
- `source/tests/bobo-agent-test.mjs`: **8 passed, 0 failed** (exit 0)
- `source/tests/upgrade-test.mjs` (`AI_PRIMARY=grok`): **24 passed, 0 failed** (exit 0)
- `scratch/verify_v209_cdp.mjs` (Node native WebSocket + headless Chrome on `390×844` & `1280×800`): **`BROWSER E2E V2.09 ALL OK`** (exit 0, verified `"Type instead"` closes `#sheet` cleanly and inspected `v209-mic-denied-390.png` & `v209-settings-1280.png`)

*(Note: `v209-test`, `release-test`, `bobo-agent-test`, and `upgrade-test` ran on `20A92A` immediately before the client-only `xPermSheet()` fixes in `assets/store.js`, which changed zero backend code; `build.mjs`, `verify-bundle.mjs`, and `verify_v209_cdp.mjs` all ran directly on `94B560`.)*

### Mandatory Test Matrix

| Test | Result | Evidence |
|---|---|---|
| Google authentication only | **PASS** | `v209-test.mjs` (`primaryProvider: "google"`, D1 sync + BOBO create/update ok) |
| Telegram authentication only | **PASS** | `v209-test.mjs` (deep-link AND `/api/pair` return full `owner`/`user`, BOBO create & read ok) |
| Google and Telegram connected | **PASS** | `v209-test.mjs` (Google stays primary even when TG row already had data; both accounts' tasks preserved) + Chrome E2E (`Google · Primary`, `Telegram · Secondary`) |
| Telegram disconnected | **PASS** | `v209-test.mjs` & `release-test.mjs` (`keptSession: true`, Google data & BOBO remain active, `chan` resets to `"both"`) |
| Google unavailable | **PASS** | Telegram-only flow (`v209-test.mjs` + `upgrade-test.mjs`) operates independently without `GOOGLE_CLIENT_ID` |
| Switch authentication provider | **PASS** | `v209-test.mjs` (TG-only linking Google promotes Google to primary & preserves pre-Google task) + `xAdopt` cache reset & `bobo:auth-change` |
| Bobo reads user data | **PASS** | `v209-test.mjs` (`find_tasks`) + `bobo-agent-test.mjs` (8/8) |
| Bobo creates a task | **PASS** | `v209-test.mjs` (`create_tasks` saved under canonical `owner` for both Google & Telegram-only) |
| Bobo updates a task | **PASS** | `v209-test.mjs` (`update_tasks` updated `min` to `45` on canonical `owner`) |
| Microphone permission denied | **PASS** | `verify_v209_cdp.mjs` (contextual pre-prompt → `NotAllowedError` → recovery sheet `"Microphone is blocked"`, textarea stays enabled) |
| Notifications denied | **PASS** | `verify_v209_cdp.mjs` (Settings → Notifications renders cleanly with denied state; app remains functional) |
| Location unavailable | **PASS** | Zero geolocation code in app; `_headers` enforces `geolocation=()`; Chrome E2E confirmed `window.__geoCalls === 0` |
| Public landing page | **PASS** | `v209-test.mjs` (HTTP 200, indexable, rich `#seo-fallback` HTML, valid JSON-LD, `GSV` meta injected when configured) |
| Private dashboard | **PASS** | `v209-test.mjs` (`/tasks`, `/gym`, `/settings`, `/progress` return `X-Robots-Tag: noindex, nofollow`) + `shell.js` dynamic robots meta |
| Sitemap and robots.txt | **PASS** | `v209-test.mjs` (`robots.txt` disallows private routes, `sitemap.xml` lists only canonical public URLs, unknown route returns real HTTP 404) |

---

## 8. Remaining Limitations & External Manual Steps

Code cannot authenticate into your external Google or Bing accounts, so indexing is **not** claimed complete until you perform these steps after uploading `boringo-upload.zip`:

1. **Upload [boringo-upload.zip](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload.zip)** to Cloudflare Pages (`https://boringo.pages.dev`).
2. **Verify bot & version:** Open `https://boringo.pages.dev/api/health?refresh=1` and confirm `"version": "2.09"` and `"commandsRegistered": 41`.
3. **Google Search Console verification:**
   - Open Google Search Console → **Add property** → **URL prefix** → `https://boringo.pages.dev/`.
   - Choose **HTML tag** verification and copy only the `content="..."` value.
   - Add a Cloudflare Pages environment variable named **`GOOGLE_SITE_VERIFICATION`** (Text) with that value, then redeploy — `_worker.js` automatically injects `<meta name="google-site-verification" content="...">` on `/`, `/index.html`, and `/about.html`. (Alternatively, verify via Cloudflare DNS TXT record if you later attach a custom domain.)
   - Submit **`https://boringo.pages.dev/sitemap.xml`** under **Sitemaps**.
   - Use **URL Inspection** → **Request Indexing** on `https://boringo.pages.dev/` and `https://boringo.pages.dev/about.html`.
4. **Bing Webmaster Tools (critical for ChatGPT Search):** Sign into Bing Webmaster Tools, click **Import from Google Search Console**, and confirm `sitemap.xml` is listed.
5. **Known platform constraints (unchanged):**
   - iOS/iPadOS Web Push requires adding Boringo to the Home Screen first.
   - Scheduled closed-app reminders require `timer-worker.js` calling `/api/cron` every minute with matching `CRON_SECRET`.
   - `llms.txt` is an optional clean directory map for AI assistants, not a guaranteed ranking factor; real AI visibility depends on indexed public HTML (`/` and `/about.html`), Search Console/Bing indexing, and consistent off-site mentions.

---

## 9. Database Migrations

**None required.** Existing D1 schema (`0010_v202.sql` and prior migrations) already contains `google_sub`, `email`, `email_verified`, `password_hash`, `auth_provider`, `avatar_url`, `telegram_id` (unique index), `telegram_username`, `telegram_first_name`, `telegram_last_name`, `connection_status`, and all BOBO tables.

---

## 10. Confirmation of Data & Feature Preservation

- All existing user records, tasks, workouts, exercises, schedules, reminders, roadmaps, library items, BOBO histories, and profile photos remain intact.
- All 27 uploaded `icons.zip` files, the V2.08 Mineral Teal + Onyx Liquid Glass theme, all **41 header-grouped Telegram commands**, Google AdSense integration (`ca-pub-2018487631294775` / slot `2524053416`), and your verbatim `privacy.html` / `terms.html` body prose are preserved untouched.
