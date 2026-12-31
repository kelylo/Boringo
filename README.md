# Boringo v1.003

> **Show up for what matters.** Turn meaningful goals into consistent action — whatever you're working toward, keep showing up.

Boringo is a calm, liquid-glass Progressive Web App (PWA) for turning meaningful commitments into daily action. Built on Cloudflare Pages, D1, and Workers with offline-first local storage, independent Web Push & in-app reminders, scrollbar-free editorial share cards, and **BOBO** — a commitment-focused AI companion with clear **Free**, **Pro** *(Recommended)*, and **Premium** plans.

## Architecture Overview

- **Deployable root (Cloudflare Pages):** `index.html`, `about.html`, `brand.html`, `privacy.html`, `terms.html`, `offline.html`, `manifest.webmanifest`, `sw.js`, `_headers`, `_worker.js`, `assets/`, `fonts/`, `icons/`, `screenshots/`.
- **Build & BOBO source:** `source/` (`build.mjs`, `bobo.server.js`, `bobo.panel.js`, `bobo.entry.js`, `bobo.css`, D1 SQL migrations, automated test suite in `source/tests/`).
- **Scheduled reminders worker:** `timer-worker/boringo-timer-worker.js`.
- **Strategy, Blueprint & Release Docs:** `docs/`.

## Navigation & Core Loop (v1.003)

1. **Today (`/`)** — Active Target countdown, personal "why" motivator line, iconic Analog Watch Face, calm **Needs recovery** strip with red status text only (`Done`, `Do today`, `Skip`), single **Next Action** hero card (`1 action = 1 tick` with tactile burst & 1-tap Undo), and **Coming up** preview.
2. **Plan (`/plan`)** — Active Target editor (multiple targets for Pro/Premium), status filter chips (`All` · `Today` · `Upcoming` · `Missed` · `Completed`), optional deadlines, vertical Milestones list, and scheduled Daily Actions with motivator dedication tags.
3. **Library (`/library`)** — Curated ebook Library with owner upload manager (`Manage` / `/library?admin=1`, chunked Cloudflare D1 storage with automatic R2 `BOOKS` support when bound) and per-book **Free / Pro / Premium** download access control.
4. **Progress (`/progress`)** — Target pacing, **Drift & Pace Radar**, consistency calendar, *"Who you showed up for"* motivator summary, 6-month trajectory, weekly reflection, and scrollbar-free Share Cards (`Ring`, `Glass`, `Editorial`).
5. **Settings (`/settings`)** — Consolidated into 4 clean groups: **Account & Plan**, **Target, Motivators & Reminders** (separate Internal & External alert tests), **Sharing & Appearance** (tick click sound toggle), and **Data, Ads & About** (plus discreet Library Admin link).

## Plans & AI Tiers

| Feature | Free | Pro *(Recommended)* | Premium |
|---|---|---|---|
| Core commitment loop (1 action = 1 tick) | 1 active target | Up to 5 active targets | Unlimited active targets |
| Offline-first + Local Bobo | Included | Included | Included |
| Web Push + in-app reminders & Sync | Included | Included | Included |
| Share Cards | `Ring` | `Ring`, `Glass`, `Editorial` | `Ring`, `Glass`, `Editorial` |
| Advertising | Respectful AdSense on Today & Progress | **Ad-free everywhere** | **Ad-free everywhere** |
| Cloud BOBO AI | Lightweight model (`10/day`) | Higher allowance (`40/day`) | Highest allowance (`120/day`) + Snap, Voice & Research |
| Ebook Library | Books allowed for Free | Books allowed for Pro & Free | Full ebook Library access (per-book owner control) |

## Cloudflare Environment Secrets (Set in Dashboard — Never Commit)

- `GEMINI_API_KEY`, `GROK_API_KEY` (or `XAI_API_KEY`), `GROQ_API_KEY` — Free-tier / fallback AI providers.
- `PAID_GEMINI_API_KEY`, `PAID_GROK_API_KEY` *(optional)* — Separate paid-tier keys for Premium & Pro users (automatically falls back to base keys if unset).
- `PAID_GEMINI_MODEL` (default `gemini-3.5-flash`), `PRO_GEMINI_MODEL` (default `gemini-3.5-pro`), `PAID_GROK_MODEL` (default `grok-3`).
- `GOOGLE_CLIENT_ID`, `ADMIN_SECRET`, `CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PREMIUM_PRICE_ID`, `STRIPE_PRO_PRICE_ID` *(optional — enables live checkout when configured)*.

## Local Build

```bash
node source/build.mjs
```

Compiles `source/bobo.*` into `_worker.js`, `assets/bobo.js`, `assets/bobo-panel.js`, and `assets/styles.css`, stamps a fresh `BUILD_ID` (`3.0-<HASH>`), and updates `sw.js`.

## Docs

See [docs/BORINGO_PRODUCT_BLUEPRINT.md](docs/BORINGO_PRODUCT_BLUEPRINT.md) and [docs/BORINGO_PRODUCT_STRATEGY_AUDIT.md](docs/BORINGO_PRODUCT_STRATEGY_AUDIT.md).

---
Operated by Southern Cross Digital (Australia) · Contact: `niyonsabakevin15@gmail.com`
