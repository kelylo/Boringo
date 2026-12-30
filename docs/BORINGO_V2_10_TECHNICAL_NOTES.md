# Boringo V2.10 — Developer Technical Notes

> **Internal developer document.** None of the technical details below are exposed inside the user-facing Boringo interface.

---

## 1. What Changed in V2.10

Boringo V2.10 refocuses the product on **core accountability, Atomic Habits, and frictionless 1-click ticking** — removing unnecessary modules while keeping the entire Cloudflare backend, authentication priority, notifications, SEO, and BOBO AI agent intact.

### Removed Modules & Presets
- **Meals** and **Library** removed from the frontend (`assets/meals.js`, `assets/library.js` deleted), navigation (`shell.js`), ads placements (`store.js`), Telegram menu (`/meals` removed), BOBO toolset (`set_meal`, `save_to_library`, `find_in_library`, `remove_from_library`, `curate_library`, `meals_not_marked`, `BO_LIB`, `WebEtu`), and `APP_ROUTES` in `_worker.js`. Requests to `/meals`, `/meals.html`, `/library`, `/library.html`, `/reserve`, `/reserve.html` now return **real HTTP `404`**.
- **Preset motivator names & motivator groups** completely removed (`NEW_CIRCLE` is now `{ id: "circle", people: [] }` in both `store.js` and `_worker.js`). No personal names (`Mom`, `Dad`, `Friends`, `Future me`, `Niyokindi`, `Myself`) or groups are auto-created for new users.

### Core Model Changes
- **Individual Motivators (Flat List):** Users add, rename, and delete motivators one at a time down to `0` (`{ id: "circle", people: [{ id, name, what }] }`).
- **0-Motivator `_self` Sentinel:** Tasks and Gym workouts tick in **1 click** even when `circle.people` is empty by storing ticks against the internal `_self` key (`t-id|_self`, `_self|ex-id`). When a user later adds their first motivator, historical `_self` ticks remain preserved in progress, streaks, and `boStats()` (`workout_days` / `tasks_completed`).
- **1-Click Ergonomics:** Today's Next card primary button (`Done`) AND Plan tab rows (`.dpi` when `people.length <= 1`) tick directly in 1 click without opening a modal. Tasks & Gym use frosted-glass `.tick-btn` controls.

### Acid Lime + Pitch Obsidian Liquid Glass Visual Identity
- **Palette:** Electric Acid Lime `#D6FF00`, Pitch Obsidian `#0A0B0A`, Crisp Mist `#F4F6F0`, Deep Olive `#3B5800` (WCAG AAA accent text/links on light backgrounds). Strictly `#0A0B0A` ink on `#D6FF00` buttons/toggles/active pills in all themes (`light`, `dark`, `auto`).
- **Iconography:** Regenerated `icons/boringo.svg`, `icons/mark.svg`, 6 `icons/mood/*.svg`, 6 frosted consistency-stage tiles `icons/stage/{calm,happy,fire,legend,worried,sad}.svg`, `favicon.ico`, `favicon-32.png`, `icon-{192,512}.png`, `maskable-{192,512}.png`, `apple-180.png`, `badge-96.png`, 12 `icons/splash/*.png`, and `icons/og-image.png` (`1200×630`). All cache-busted with `?v=210`.
- **Gym 3D Anatomical Body Map:** Integrated Kevin's obsidian Front (`icons/body-front.jpg`, `832×1248`) and Back (`icons/body-back.jpg`, `832×1248`) renders inside `gym.js` with **zero colors painted on the images** (`fill: transparent !important; stroke: transparent !important; filter: none !important`), seamless vertical gradient fade, calibrated muscle hit zones, Acid Lime callout pins/glass pills (`.blab.on`), and offline precaching in `sw.js`.
- **Security Hardening (Anti-Malware, Anti-Phishing, Anti-Scam, Anti-XSS):**
  - Strict CSP, `X-Frame-Options: DENY`, `X-Permitted-Cross-Domain-Policies: none`, HSTS (`includeSubDomains; preload`), locked-down `Permissions-Policy`, `Cache-Control: no-store` on `/api/*`, and RFC 9116 `.well-known/security.txt`.
  - `isSafeUrl()` enforced across BOBO Markdown links, `generate_roadmap` links, AdSense/direct `cta_url`, and remote avatars (HTTPS only; blocks credentials, raw IPs, Punycode/IDN homographs, executable extensions, and URL shorteners).
  - Magic-byte verification (`JPEG`/`PNG`/`WebP`) on avatars and Snap & Plan images, executable/HTML signature blocking on audio uploads, recursive `stripProto()` against prototype pollution, 5 MB backup cap, cross-origin CSRF `403` guard on state-changing `/api/*` endpoints, and anti-scam/anti-prompt-injection rules inside `boSystem()`.
  - *Honest platform boundary:* Boringo hardens all web, API, link, and upload surfaces; it cannot scan files outside the browser or replace OS-level antivirus software on a user's device.
- **Cross-Device & Cross-Browser Same-ID Parity:** Signing in with the same Google, Email, or linked Telegram account on any device/browser resolves to the exact same canonical `owner` ID. `xAdopt()` resets `since=0`, clears stale `bc1` timestamps (`pat:0, xat:0, xm:0`) & `bc_bobo_local`, and awaits `J()`/`Ve()`/`De()` before finishing login. Profile sync (`Ee`) now includes `theme` and `size`, `J()` mirrors `svc.avatar` & canonical identity into `bc_user`, concurrent same-day ticks merge atomically per field, and `xSignOut()` clears all local user keys (`bc1`, `bc2`, `bc_bobo_local`, `bc_visit`, `bc_place`, `bc_regions`, `bc_pending_link`).
- **Smooth Auto-Downloading PWA Updates (Zero Hard Refresh):** `_headers` sets `no-cache, no-store, must-revalidate` on `/`, `/index.html`, `/sw.js`, and `/manifest.webmanifest`. `sw.js` fetches updated shell assets with `{ cache: "no-store" }`, accepts `SKIP_WAITING`, cleans old caches atomically, and broadcasts `{ type: "sw-updated" }`. `shell.js` checks for updates automatically (load, online, focus/visibility, every 5 min) and applies the already-downloaded update seamlessly on the next navigation tap or return to app — never interrupting typing or dropping unsynced `bc2.outbox` changes.
- **Invisible Infrastructure & Silent Sync:** Removed `Synced`/`Offline`/`Guest` header pills (`store.js` `Fa()`) and manual `Refresh` sync button (`settings.js`). Added silent exponential backoff retry (`2s → 5s → 15s → 30s → 60s`), `focus`/`pageshow` auto-sync, and `controllerchange` reload deferral while `bc2.outbox` contains unsynchronized changes.
- **Offline BOBO (`bobo.panel.js`):** Executes local task creation, 1-click completion ticks, motivator addition, schedule viewing, and streak/progress checks offline (persisting thread in `bc_bobo_local` and queueing mutations in `bc2.outbox` for silent background sync). Uses varied, calm conversational offline replies for external research/photos/voice without exposing internal errors.
- **Navigation:** Mobile-only floating Liquid Glass bottom nav (`5` items: `Today`, `Tasks`, `Gym`, `Progress`, `Settings`). Desktop (`>= 860px`) hides `.tab` and `#mb` hamburger button, showing the permanent `6`-item sidebar (`Today`, `Tasks`, `Gym`, `Progress`, `Roadmap`, `Settings`).

---

## 2. Cloudflare Pages Deployment

- **Flat upload folder:** `C:\Users\niyon\.gemini\antigravity\scratch\boringo-upload`
- **Direct-upload ZIP:** `C:\Users\niyon\.gemini\antigravity\scratch\boringo-upload.zip`
- Upload directly to Cloudflare Pages project serving `https://boringo.pages.dev` (no outer wrapper folder, no build step required).
- Keep the existing Cloudflare `timer-worker.js` cron worker active to invoke `POST https://boringo.pages.dev/api/cron` every minute with header `x-cron-key: <CRON_SECRET>` so closed-app Web Push and Telegram reminders fire reliably.

---

## 3. Required Cloudflare Pages Bindings & Secrets

Configure these under **Settings → Environment variables / Bindings** in Cloudflare Pages:

| Name | Type | Purpose |
|---|---|---|
| `DB` | D1 Database binding | Canonical persistence for users, items, push subs, BOBO history, and ads |
| `APP_URL` | Text | `https://boringo.pages.dev` |
| `GOOGLE_CLIENT_ID` | Text | Google One Tap / OAuth Web Client ID (JS origin must include `https://boringo.pages.dev`) |
| `GEMINI_API_KEY` | Secret | Gemini primary/fallback AI, Snap & Plan (`gemini-3.5-flash`), and voice (`gemini-3.5-transcribe`) |
| `GROK_API_KEY` | Secret | Grok AI provider (`grok-3-mini`) with automatic Gemini/Groq failover |
| `GROQ_API_KEY` | Secret | Optional third AI failover provider |
| `TELEGRAM_BOT_TOKEN` | Secret | Optional `@boringo1bot` token |
| `TELEGRAM_WEBHOOK_SECRET` | Secret | Webhook secret (automatically sanitized to `[A-Za-z0-9_-]{1,256}`) |
| `VAPID_PUBLIC_KEY` | Secret/Text | Web Push VAPID public key (if manually pinned) |
| `VAPID_PRIVATE_KEY` | Secret | Web Push VAPID private key (if manually pinned) |
| `VAPID_SUBJECT` | Text | e.g. `mailto:niyonsabakevin15@gmail.com` |
| `CRON_SECRET` | Secret | Shared secret checked by `/api/cron` |
| `ADMIN_SECRET` | Secret | Protects `/api/ads/admin` |
| `GOOGLE_SITE_VERIFICATION` | Text (optional) | If set, `_worker.js` automatically injects `<meta name="google-site-verification" ...>` into `/` |

> Never put Supabase, Firebase, or client-side API keys into the frontend bundle.

---

## 4. D1 Backward Compatibility (Non-Destructive)

- Existing D1 tables (including legacy `reservations` rows from Meals and legacy `prefs.lib` items) are **NOT dropped or deleted**. Older users lose zero historical records.
- Legacy `circle` rows containing old `groups` or `g` properties continue to load safely through `Me()` and flatten gracefully on save without wiping user-created motivators or historical completion records.
- Schema keeps Google-first identity priority (`google > email > telegram > guest`): linking Telegram to a Google account always keeps Google canonical and safely merges any Telegram-side records into the canonical `u_` owner.

---

## 5. Telegram Bot (`@boringo1bot`) Command Menu Refresh

- Telegram command cache bumped **`v11` → `v12`** (`40` header-grouped commands; `/meals` removed, all other recovered `v1.14` + V2 commands preserved under 6 divider headers: `/bobo_ai`, `/daily_tasks`, `/fitness`, `/goals`, `/alerts`, `/account`).
- After deploying, visit **`https://boringo.pages.dev/api/health?refresh=1`** once in a browser to force immediate re-registration of the webhook, `setMyCommands`, and `setChatMenuButton({ type: "commands" })`.

---

## 6. Dynamic Icon Platform Reality (Honest OS Limits)

- **Inside the app:** The streak/stage badge updates live based on consistency (`calm` → `happy` → `fire` → `legend`, plus `worried`/`sad` recovery states).
- **Browser tab favicon:** `shell.js` dynamically updates `<link rel="icon" type="image/svg+xml">` live to `/icons/stage/<mood>.svg?v=210`.
- **Installed PWA home-screen icon (iOS / Android / Desktop):** Due to mobile OS sandboxing, installed PWA home-screen icons are static per `manifest.webmanifest` install and cannot dynamically swap from JavaScript. Users receive the new V2.10 Acid Lime + Pitch Obsidian icon upon installing fresh or when their browser refreshes the manifest.

---

## 7. Google Search Console & Post-Deploy Checklist

1. Upload `boringo-upload.zip` (or `boringo-upload`) to Cloudflare Pages.
2. Open `https://boringo.pages.dev/api/health?refresh=1` and verify:
   - `"ok": true`
   - `"version": "2.10"`
   - `"commandsRegistered": 40` (when `TELEGRAM_BOT_TOKEN` is configured)
3. Verify removed routes return real HTTP 404: `/meals`, `/library`, `/reserve.html`, `/library.html`.
4. Verify public pages return HTTP 200 without `noindex`: `/`, `/about.html`, `/brand.html`, `/privacy.html`, `/terms.html`.
5. Verify private app routes & API return `X-Robots-Tag: noindex, nofollow`: `/tasks`, `/gym`, `/settings`, `/progress`, `/api/health`.
6. In **Google Search Console** & **Bing Webmaster Tools**:
   - Verify `https://boringo.pages.dev` (HTML meta via `GOOGLE_SITE_VERIFICATION` env var or DNS TXT record).
   - Submit `https://boringo.pages.dev/sitemap.xml`.
   - Request indexing of `/` and `/about.html`.
7. Test on a physical phone:
   - Fresh visitor sees the 3-step Acid Lime + Obsidian onboarding with zero permission prompts.
   - 1-click ticking works immediately on Today and Tasks with 0 motivators.
   - Adding a motivator individually works cleanly with zero groups.
   - Existing Google / Telegram accounts sign in smoothly and retain data.
   - Hard-refresh once to confirm the new `boringo-2.10-*` service worker takes over.
