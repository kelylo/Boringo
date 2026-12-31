# Boringo V1.001

> **Show up for what matters.** Turn meaningful goals into consistent action — whatever you're working toward, keep showing up.

Boringo V1.001 is a calm, liquid-glass Progressive Web App (PWA) combining daily accountability (`1 action = 1 tick`), a curated **Digital Bookstore & Reading Library**, independent Web Push & in-app reminders, editorial share cards, and **BOBO** (using free-tier AI providers — **paid AI is intentionally disabled in V1.001**).

- **Current Deployment:** https://boringo.kelylo.workers.dev/
- **Repository:** https://github.com/kelylo/Boringo
- **Operator:** Southern Cross Digital (Australia) · `niyonsabakevin15@gmail.com`
- **Custom Domain:** To be configured after domain purchase.

---

## Navigation & Core Experience (5 Tabs)

1. **Today (`/`)** — Active Target countdown, personal "why" motivator line, live Analog Watch Face, calm **Needs recovery** strip (red text only — no threatening red cards), single **Next Action** hero card (`1 action = 1 tick` with spring burst & exact 1-tap Undo), and **Coming up** preview.
2. **Task (`/task`)** — Active Target editor (multiple targets for Pro/Premium), status filter chips (`All` · `Today` · `Upcoming` · `Missed` · `Completed`), optional deadlines, vertical Milestones list, and scheduled Daily Actions.
3. **Library (`/library`)** — Digital bookstore & personal reading space:
   - **Discover:** Featured book spotlight, Popular books carousel, Explore Collections (populated categories only), and New Releases.
   - **My Library:** Continue Reading tracker with page/percentage progress, owned purchases, subscription-included titles, and added free books.
   - **Book Details (`/library/:id`):** Full description, "What you'll learn" takeaways, sample preview excerpt, genuine 5-star reader ratings & reviews (1 per user, editable, `Verified purchase` badge only on verified paid orders), automatic tier-based pricing (`$0` = Free for everyone; priced books = full price for **Free**, **50% off** for **Pro**, **free** for **Premium**), honest purchase/entitlement states, and short-lived protected downloads.
4. **Progress (`/progress`)** — Target pacing, **Drift & Pace Radar** (strongest/riskiest days unlocked in Pro/Premium), consistency calendar (current month Free, full archive Pro/Premium), *"Who you showed up for"* motivators (3 Free, unlimited Pro/Premium), 6-month trend & CSV export (Pro/Premium), weekly reflection, and non-scrollable Share Cards (`Ring` Free; `Glass` & `Editorial` Pro/Premium).
5. **Settings (`/settings`)** — Consolidated into 4 clean groups: **Account & Plan**, **Target, Motivators & Reminders**, **Sharing & Appearance**, and **Data, Ads & About**. No admin links are shown to regular users.

---

## Private Administrator Panel (`/kelylo/`)

Boringo includes a dedicated, separate administrator console for content and business management:

- **Default route:** `/kelylo/` *(configurable via `ADMIN_ROUTE` environment variable; `noindex, nofollow`, excluded from service worker offline cache)*.
- **Initial authorized administrator email:** `niyonsabakevin@gmail.com`
- **Authentication & security:** Reuses Google Identity Sign-In verified strictly on the backend (`email_verified === 1` + `google_sub` present + email present in authorized list). Every `/api/admin/*` endpoint enforces backend authorization (`403` for unauthorized callers).
- **Adding additional admins:** Add emails via **Settings & System → Authorized Administrators** inside `/kelylo/`, or via the comma-separated Cloudflare env variable `ADMIN_EMAILS`.
- **Sections:**
  - **Overview** (real D1 metrics only, zero fabricated numbers)
  - **Library CMS** (draft/publish/archive/feature, cover & chunked file upload or HTTPS link, pricing & access modes, sample excerpts, takeaways, review moderation)
  - **Users** (search/filter, tier updates, book entitlement grants/revokes, suspend/restore — zero exposed passwords/tokens)
  - **Subscriptions & Purchases** (real Stripe/entitlement records)
  - **BOBO & API Monitor** (provider status, 14-day real usage, Paid AI locked off)
  - **Settings & System Health** (integration checklist, admin email management, administrative audit log)

---

## Architecture

- **Deployable root (Cloudflare Workers Static Assets / Pages):** `index.html`, `admin.html` *(served only via `/kelylo/`)*, `about.html`, `brand.html`, `privacy.html`, `terms.html`, `offline.html`, `manifest.webmanifest`, `sw.js`, `_headers`, `_worker.js`, `assets/`, `fonts/`, `icons/`, `screenshots/`.
- **Source & build:** `source/` (`build.mjs`, `bobo.server.js`, `bobo.panel.js`, `bobo.entry.js`, `bobo.css`, SQL migrations, automated QA suite in `source/tests/`).
- **Scheduled reminders worker:** `timer-worker/boringo-timer-worker.js`.
- **Documentation:** [docs/API_CONFIGURATION.md](docs/API_CONFIGURATION.md) · [CHANGELOG.md](CHANGELOG.md).

---

## Local Build & Test

```bash
# Build _worker.js, BOBO assets, CSS hash, and sw.js
node source/build.mjs

# Run automated static + local D1 E2E suite
node source/tests/run-all.mjs source/tests/v3-test.mjs
```

---

## API Configuration & Paid AI Status

For complete, codebase-verified documentation of every API, binding, secret, free/paid tier, and disabled integration (**Paid AI is disabled in V1.001**), see **[docs/API_CONFIGURATION.md](docs/API_CONFIGURATION.md)**.
