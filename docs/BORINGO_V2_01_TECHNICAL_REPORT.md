# Boringo V2.01 — Technical Report & Deployment Guide

> This document is strictly for **you (the owner/maintainer)**. None of these technical details, service names, or deployment instructions appear inside the Boringo user interface.

---

## 1. Background Notifications When the App Is Closed

### The problem
Cloudflare Pages hosts the web app and API (`_worker.js`), but Cloudflare Pages **cannot run scheduled Cron Triggers on its own**. If the separate timer worker isn't deployed and calling `/api/cron`, reminders only fire when a user reopens Boringo.

### Why it matters
Without the background timer ticking every minute, users will miss scheduled task, workout, meal, and custom reminders whenever the browser tab or installed PWA is closed.

### What has already been done
- Added the `scheduled_pushes` table and indexes (`source/migration-0008_v201.sql`, applied automatically and safely on the first Worker request).
- Fixed the close-time sync bug (`since: y.at` → `since: y.since` in `chunk-24RYHY3J`) and shortened the write debounce (`600ms → 200ms`) so edits made right before closing the app reach the server.
- Added the RFC-8030 `Topic` header in `wpSend()`, midnight-wrap quiet-hours handling in `bt()`, `SEND_LIMIT = 60`, atomic drain + 7-day cleanup of `scheduled_pushes`, and `postMessage` deep-link routing on `notificationclick` in `sw.js`.
- Prepared `timer-worker.js` and `timer-worker/wrangler.toml` with `crons = ["* * * * *"]`.
- Removed all technical jargon ("Cron Trigger", "timer-worker.js", "D1", etc.) from the user-facing Settings and Meals screens.

### Exactly what you need to do
1. Open a terminal in `timer-worker/` (inside the project source folder — do **not** upload `timer-worker.js` or `wrangler.toml` into the Cloudflare Pages folder).
2. Confirm `APP_URL` in `timer-worker/wrangler.toml` matches your live Cloudflare Pages URL (currently `https://compass-cvz.pages.dev`).
3. Set the matching secret:
   ```bash
   npx wrangler secret put CRON_SECRET
   ```
   Use the **exact same** `CRON_SECRET` value configured in your Cloudflare Pages project environment variables.
4. Deploy the timer worker:
   ```bash
   npx wrangler deploy
   ```

### How to verify
1. Open Boringo → **Settings → Reminders** and enable notifications on your device.
2. Tap **Test in 30s**, then immediately close the PWA/browser tab completely.
3. Wait ~30–90 seconds (up to one minute boundary for the cron tick).
4. Confirm the notification arrives while Boringo is closed and tapping it opens Boringo.
5. Repeat with a real task scheduled 2–3 minutes in the future.

---

## 2. AI Provider Secrets (BOBO, Photo Planning & Voice Transcription)

### The problem
BOBO requires at least one server-side AI API key configured in Cloudflare Pages secrets. Photo planning (*Snap & Plan*) and voice note transcription specifically rely on Gemini.

### Why it matters
If no AI key is present on the deployed Pages project, users see the friendly message *"BOBO is resting right now — please check back soon"* and chat/voice/image features will remain unavailable.

### What has already been done
- Kept automatic provider fallback between Groq, Grok (xAI), and Google Gemini strictly server-side inside `_worker.js`.
- Fixed the broken Gemini image call (`v1/interactions` + deprecated model) to use the documented `v1beta/models/gemini-3.5-flash:generateContent` endpoint with `inlineData` + `functionDeclarations`.
- Updated voice transcription to `gemini-3.5-transcribe` on `v1beta/interactions` with automatic fallback to `gemini-3.5-flash` `generateContent`.
- Replaced raw server/provider error text in the BOBO UI with friendly user messages.

### Exactly what you need to do
Confirm these secrets are set in **Cloudflare Dashboard → Pages → your project → Settings → Environment variables (Production)**:
- `GEMINI_API_KEY` (required for Snap & Plan photo reading + voice note transcription + Gemini fallback)
- `GROQ_API_KEY` (optional primary/fallback fast chat provider)
- `GROK_API_KEY` (optional fallback chat + X/web research)

*(Never put any API key inside frontend files or commit them to git.)*

### How to verify
1. Open Boringo, tap the floating BOBO companion, and send `"What is on my schedule today?"`.
2. Confirm a natural response and working action receipts.
3. Attach a screenshot/photo of a schedule and confirm BOBO parses it.
4. Record a short voice note and confirm it transcribes cleanly into the composer.

---

## 3. Telegram Bot Integration & Cross-Device Sync

### The problem
Telegram account linking and bot commands require valid Telegram secrets and a registered webhook pointing to your live Cloudflare Pages URL.

### Why it matters
Telegram is Boringo's primary cross-device identity and the most reliable notification channel across all platforms (including older iOS devices and locked phones).

### What has already been done
- Preserved one-click deep-link token pairing, signature validation (`X-Telegram-Bot-Api-Secret-Token`), `/start`, `/help`, `/today`, `/tomorrow`, `/tasks`, `/workouts`, `/add`, `/complete`, `/reminders`, `/settings`, `/summary`, `/weekly`, `/disconnect`, natural-language BOBO chat, deduplication, and account recovery keys (`BRNGO-…`).

### Exactly what you need to do
Confirm these secrets are set in your Cloudflare Pages project:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET` (20+ random characters)
- `APP_URL` (your deployed Pages URL, e.g. `https://compass-cvz.pages.dev`)

Ensure the Telegram webhook points to `https://<your-pages-url>/api/telegram/webhook` with the matching `secret_token`.

### How to verify
1. On Device A, go to **Settings → Telegram → CONNECT TELEGRAM**.
2. Confirm the bot opens, tap **Start**, and approve linking.
3. Create a task on Device A, connect the same Telegram account on Device B, and confirm the task syncs.
4. Send a natural-language instruction inside Telegram (e.g., `"Remind me to stretch tomorrow at 8 AM"`) and confirm it appears in the app.

---

## 4. Database Schema & Safe Migration (`0008_v201.sql`)

### The problem
The background push delay test and reliable reminder queue require the `scheduled_pushes` table in Cloudflare D1.

### Why it matters
Without it, delayed reminders and closed-app test reminders cannot be persisted server-side.

### What has already been done
- Created backward-compatible, idempotent `source/migration-0008_v201.sql` (`CREATE TABLE IF NOT EXISTS scheduled_pushes ...`).
- Wired automatic schema migration into `_worker.js` so it runs safely on the first request without overwriting or deleting any existing user records, tasks, workouts, or Telegram connections.
- Added `scheduled_pushes` cleanup to account deletion (`wipe()`).

### Exactly what you need to do
No manual SQL execution is required as long as your existing D1 binding (`DB`) remains attached to the Cloudflare Pages project. If you prefer applying migrations explicitly:
```bash
npx wrangler d1 execute <your-d1-db-name> --file=source/migration-0008_v201.sql
```

### How to verify
In Cloudflare Dashboard → D1 → your database → Console, run:
```sql
SELECT name FROM sqlite_master WHERE type='table' AND name='scheduled_pushes';
```
Confirm one row (`scheduled_pushes`) is returned.

---

## 5. App Icons, Cache Behavior & Platform Limitations

### The problem
Installed PWAs and mobile home screens aggressively cache old icons, manifests, and Service Worker shells. On iOS, Safari also restricts Web Push to standalone Home Screen web apps.

### Why it matters
Even after uploading new icons (`favicon.ico`, `favicon-32.png`, `icon-192.png`, `icon-512.png`, `maskable-192.png`, `maskable-512.png`, `apple-180.png`, 12 splash screens), existing phones may keep showing the previous green icon until refreshed or reinstalled.

### What has already been done
- Generated crisp vector-rendered icons, multi-size `favicon.ico`, `badge-96.png`, and 12 splash PNGs with matching `Fraunces` wordmark.
- Added `?v=201` cache-busting query strings across `index.html`, `manifest.webmanifest`, `offline.html`, and `brand.html`.
- Updated `sw.js` cache version automatically via `source/build.mjs`.
- Updated manifest screenshots with real V2.01 renders (`today.jpg`, `tasks.jpg`, `gym.jpg`, `desktop.jpg`).

### Exactly what you need to do
- On desktop/Android/iOS devices where Boringo was **previously installed**, remove and re-add the app (or hard-refresh the browser tab) to see the updated home-screen icon and splash screen immediately.
- **iOS Web Push limitation (Apple platform rule):** Web Push works only on **iOS 16.4+** and only after installing via **Share → Add to Home Screen** and enabling notifications from inside the installed app. Normal Safari tabs cannot receive Web Push. Telegram notifications work reliably on all iOS versions.

### How to verify
- Check browser tab favicon (sky-blue rounded glass tile with midnight cloud companion).
- Check `manifest.webmanifest` loads with the `?v=201` icon URLs and `200 OK`.
- Install/reinstall Boringo on mobile and confirm the new icon and splash screen appear.

---

## 6. Deployment & Final Live Verification Checklist

1. **Upload the app:** In Cloudflare Pages, upload the clean `boringo-upload/` folder (or `boringo-upload.zip`, which has all files directly at the ZIP root). Keep your existing D1 binding and secrets unchanged.
2. **Do not upload engineering files to Pages:** Keep `timer-worker.js`, `timer-worker/wrangler.toml`, `source/`, and `BORINGO_V2_01_TECHNICAL_REPORT.md` outside the Pages upload folder.
3. **Deploy `timer-worker.js`** using Step 1 above.
4. **Live smoke tests (post-deploy):**
   - [ ] New incognito window opens the redesigned onboarding cleanly (desktop card & mobile full-screen), with zero default tasks.
   - [ ] Desktop (≥860px) shows the left sidebar and **no bottom navbar**.
   - [ ] Mobile (<860px) shows the floating circular Liquid Glass bottom navbar with gliding active indicator.
   - [ ] Floating BOBO character appears bottom-right without any circle/box, blinks/glances subtly, and opens the chat cleanly.
   - [ ] Task, workout, meal, progress, roadmap, library, and settings screens work in both light and dark modes.
   - [ ] Closed-app 30-second test notification arrives on Android/Desktop (and iOS Home Screen PWA on 16.4+).
   - [ ] Telegram link + natural-language command + reminder delivery work end-to-end.

---

## 7. Automated Verification Already Passed Locally

All local checks passed against build `2.01` before packaging:
- `source/build.mjs` — clean asset hashing & offline shell generation.
- `source/tests/verify-bundle.mjs` — ES syntax, exports, HTML asset references, and Service Worker shell integrity.
- `source/tests/upgrade-test.mjs` — 23/23 passing (sync, Telegram identity, delayed push + RFC-8030 `Topic`, `/api/push/status`, `/api/push/rotate`, roadmap/library/Undo, research scopes, Gemini vision & transcription mocks).
- `source/tests/test.mjs` — 31/31 passing (auth isolation, tool execution, Undo, provider fallback, rate-limit retry, HITL delete confirmation, workout plans, overlaps, recurring-task safety, Telegram security/dedupe, quiet hours, daily limits, account wipe).
- Headless Chrome visual inspection across mobile (`390×844`), laptop (`900×768`), and desktop (`1280×800`) in light and dark modes.

*Note: Real Cloudflare Pages deployment, live `timer-worker.js` cron execution, live AI/Telegram API keys, and physical mobile device Web Push delivery cannot be executed inside this local sandbox and require the steps above on your account.*
