# Boringo v1.002 — Product Experience, Retention & Monetisation Report

**Build:** `1.002-FCBA7B` · **Date:** December 30, 2026 · **Repository:** `https://github.com/kelylo/Boringo`

---

## 1. What Was Inspected & Diagnosed in v1.001

- **Task Completion Feedback:** Completing an action ticked cleanly (`1 action = 1 tick`), but lacked tactile burst animation, optional audio feedback, and exact snapshot restoration for accidental ticks.
- **Missed, Overdue & Upcoming Clarity:** Missed days only showed a generic banner without red visual state, explicit recovery actions, or a clear `Coming up` preview. `Plan` had no status filter chips or optional deadlines.
- **Onboarding Friction:** Pre-selected setup felt generic, and there was no mandatory explicit commitment confirmation step when skipping optional inputs.
- **Notifications (Internal + External):** `xLocal()` exited early when Web Push permission wasn't granted, so internal in-app alerts never fired; `#nb` still mentioned Telegram and linked to dead `settings.html#notify`; `_worker.js` cron `It()` still contained legacy `gym` push paths, `/tasks` URLs, and guilt-multiplier copy.
- **Share Cards Carousel:** The share modal rendered only a single canvas swapped by tabs rather than a scrollable multi-card carousel, and had no explicit scrollbar suppression rules across browser engines.
- **Monetisation Tier Ordering & Copy:** Tier order across backend/UI/docs needed consistent alignment to **`Free` < `Pro` *(Recommended)* < `Premium`**, honest pre-launch copy (no fake prices or slash discounts), and a balanced responsive 3-column desktop pricing sheet.

---

## 2. Key UX, Product & Technical Decisions in v1.002

| Area | Improvement | Key Files |
|---|---|---|
| **Satisfying Tick & Undo** | Spring/radial lime burst (`.t3-burst`, `.t3-ring`, respects `prefers-reduced-motion`), optional synthesized Web Audio click toggle in Settings, and exact **1-tap Undo** snapshot rollback. | `assets/today.js`, `assets/store.js`, `assets/settings.js`, `assets/styles.css` |
| **Red Missed & Overdue Recovery** | Distinct red visual styling (`.t3-missed`, `.t3-badge-miss`, `.t3-badge-over`) with calm, non-guilt recovery actions (**Done**, **Do today**, **Skip**) — never silently mutating commitments. | `assets/store.js`, `assets/today.js`, `assets/plan.js`, `assets/styles.css` |
| **Upcoming Preview & Plan Filters** | `Coming up` strip on Today (tomorrow + upcoming deadlines); 5 status filter chips on Plan (`All`, `Today`, `Upcoming`, `Missed`, `Completed`) + optional deadline input. | `assets/today.js`, `assets/plan.js`, `assets/styles.css` |
| **Drift & Pace Radar** | Added 28-day rhythm, strongest/weakest day insight, and explicit recovery count card on Progress (`xDriftInsights`). | `assets/store.js`, `assets/progress.js`, `assets/styles.css` |
| **Meaningful Non-Generic Onboarding** | Free typing front-and-center across optional target/reason/first-step screens. **`Skip to confirm` jumps to Step 5** — Escape cannot bypass it, and **`Confirm & enter Boringo`** stays disabled until the user explicitly taps **`I commit to showing up`**. Clean stacked pledge summary card. | `assets/onboarding.js`, `assets/styles.css` |
| **Internal + External Notifications** | Separate live in-app banner (`.inapp-ntf`) when Boringo is open + Web Push delivery when backgrounded/closed; removed stale Telegram text, legacy `gym` cron pushes, guilt-multiplier copy, and `/tasks` URLs (updated to `/plan` & `/`); added `Test in-app alert` and `Send device test` controls. | `assets/store.js`, `assets/settings.js`, `_worker.js`, `assets/styles.css` |
| **Scrollbar-Free Share Carousel** | Smooth horizontal scroll-snap carousel rendering all 3 designs (`Ring`, `Glass`, `Editorial`) simultaneously inside `[data-sh-track]` with dot sync, single-message Web Share, PNG Download, Copy Link, and hidden scrollbars across Firefox, Chromium, Safari, and Edge (`scrollbar-width:none`, `-ms-overflow-style:none`, `::-webkit-scrollbar{display:none}`). | `assets/store.js`, `assets/styles.css` |
| **Free / Pro / Premium Pricing Sheet** | Responsive 3-column desktop (`#sheet.wide-sheet`) / stacked mobile layout with `Monthly` / `Annual` toggle, **`Pro` *(Recommended)*** spotlight, calm neutral outline on `Free`, and zero fake prices, fake countdowns, or aggressive upsells. | `assets/store.js`, `assets/styles.css`, `_worker.js`, `about.html`, `README.md`, `llms.txt`, `llms-full.txt` |

---

## 3. Existing Free AI APIs Preserved

Kevin's **2 existing free AI APIs**, credentials, env-var names, provider selection, and fallback remain **untouched**:

- `boModel()` in `source/bobo.server.js` keeps all tiers on the existing free/configured models (`openai/gpt-oss-120b`, `grok-3-mini`, `gemini-3.5-flash-lite`) unless paid keys are explicitly supplied later.
- `allowPaidAi` in `_worker.js` evaluates to `false` until `PAID_GEMINI_API_KEY` or `PAID_GROK_API_KEY` is added in Cloudflare environment secrets.
- Verified directly against the local D1 worker (`allowPaidAi: false` on both `Pro` and `Premium` when paid keys are absent).

---

## 4. Verified Test Results

### Build
- `node source/build.mjs` → `EXIT=0`: **`Boringo 1.002-FCBA7B, assets FCBA7B, 44 files in the offline shell`**

### Automated Static & Local D1 API Suite (`source/tests/v3-test.mjs`)
- **32 / 32 checks passed (`EXIT=0`)**:
  - Retired assets removed (`gym.js`, `body-front.jpg`, `body-back.jpg`, `screenshots/gym.jpg`, `tasks.js`, `roadmap.js`, Gumroad codes, Telegram UI).
  - AdSense `ca-pub-2018487631294775` preserved strictly for `Free` users and gated off for `Pro`/`Premium`.
  - Scrollbar-free share carousel CSS, no fake prices/countdowns, zero legacy `gym` pushes or `/tasks` URLs in `_worker.js`, free AI API preservation, mandatory onboarding confirm guard.
  - `1 action = 1 tick` verified without motivator multiplication.
  - Live local D1 endpoints: `/api/health` (`1.002-FCBA7B`), `/api/device`, `/api/me` (`free`: `10/day`, `1` target, `adFree: false`), `/api/admin/tier` auth check (`403` bad secret), `pro` (`40/day`, `5` targets, `adFree: true`, `allowSnap: false`, `allowPaidAi: false`), `premium` (`120/day`, `999` targets, `adFree: true`, `allowSnap: true`, `allowVoice: true`, `allowResearch: true`, `allowPaidAi: false`), `/api/bobo`, `/api/billing/checkout` graceful unconfigured Stripe handling, `/api/sync`, Snap & Plan gate for Free users, and `/api/cron` (`403` bad secret / `200` valid `x-cron-key`).

### Interactive Headless Chrome QA (`qa-v1002-chrome.mjs`, fresh profile, 390px & 1280px)
- **21 / 21 interactive checks passed (`EXIT=0`, 0 console/runtime errors, 0 horizontal overflow)**:
  - Onboarding Step 2 `Skip to confirm` → lands on Step 5 with finish CTA disabled → tapping `I commit to showing up` unlocks CTA.
  - Today (Dark & Light 390px + Desktop 1280px): `1/3` subdial, red `Needs recovery` missed/overdue cards, `Coming up` strip, ticking updates to `2/3` + Undo toast, 1-tap Undo restores `1/3`.
  - Plan (Dark 390px): 5 filter chips; `Missed` filter isolates missed/overdue rows.
  - Progress (Dark 390px): `Drift & Pace Radar` + full consistency calendar.
  - Notification Center (`#nb`): zero Telegram & zero Gym text; live `.inapp-ntf` banner renders.
  - Share Sheet (`[data-share-streak]`): scrollable (`scrollWidth > clientWidth`), hidden scrollbars (`scrollbarWidth === "none"` on both track and dialog), all 3 canvases (`ring`, `glass`, `editorial`) rendered, scrolling to `Glass` updates active dot.
  - Pricing Sheet (`390px` stacked & `1280px` 3-column): exact order `Free`, `Pro` *(Recommended)*, `Premium`; `Annual` toggle updates honest pre-launch copy; zero clipping or horizontal overflow.
- Visually inspected captured screenshots across onboarding, Today (dark/light/undo/desktop), Plan, Progress, Notifications, Share carousel, and Pricing (mobile & desktop).

---

## 5. Free / Pro / Premium Value & Conversion Summary

| Tier | Role | Allowance & Features | Monetisation Role |
|---|---|---|---|
| **Free** | Full core loop for life | 1 active target, motivators, 1-tick + Undo, missed recovery, Web Push + in-app alerts, offline local BOBO + 10 cloud msgs/day, `Ring` share card | Respectful labelled AdSense on Today & Progress |
| **Pro *(Recommended)*** | Best-value daily upgrade | Ad-free everywhere, up to 5 active targets, **Drift & Pace Radar** insights, deep weekly reflection/trends, all 3 share cards (`Ring`, `Glass`, `Editorial`), 40 cloud BOBO msgs/day | Primary subscription conversion target (annual launch discount framing) |
| **Premium** | Full intelligence & unlimited | Everything in Pro + unlimited targets, **Snap & Plan** photo breakdowns, **Voice notes**, **Web research**, 120 cloud BOBO msgs/day, early features | High-value power-user tier (deep paid AI reasoning activates automatically when paid keys are configured) |

---

## 6. Honest Remaining External Limitations

1. **iOS Web Push:** Safari requires the user to **Add Boringo to the Home Screen** (iOS 16.4+) before external Web Push notifications can be subscribed.
2. **Closed-App Scheduled Push:** Requires Cloudflare Cron Trigger / `timer-worker/boringo-timer-worker.js` active in production with `CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` configured.
3. **Live Subscription Billing:** Stripe checkout degrades gracefully to an honest pre-launch message until `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRO_PRICE_ID`, and `STRIPE_PREMIUM_PRICE_ID` are set in Cloudflare.
4. **Paid AI Reasoning:** Automatically activates once `PAID_GEMINI_API_KEY` or `PAID_GROK_API_KEY` is added in Cloudflare; until then, all tiers cleanly use the 2 existing free AI APIs.
5. **Service Worker Cache Note:** Existing returning users keep the prior cache until the newly installed service worker activates on reload; fresh visits immediately receive `1.002-FCBA7B`.
