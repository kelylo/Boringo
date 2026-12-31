# Changelog

## V1.001 — Pre-Launch Release

### Added
- **Private Administrator Panel (`/kelylo/`):** Dedicated, backend-authorized console (`noindex, nofollow`, excluded from service worker offline cache) with Google Sign-In verification (`niyonsabakevin@gmail.com` initial owner + configurable `ADMIN_EMAILS` & in-panel admin management), Overview KPIs from real D1 data, Library CMS (draft/publish/archive/feature, cover & chunked D1/R2 file upload or HTTPS link, pricing & access modes, takeaways, sample excerpts, review moderation), Users management, Subscriptions & Purchases view, BOBO & API Monitor, and System Health + Administrative Audit Log.
- **Digital Bookstore & Personal Reading Library (`/library` & `/library/:id`):** Complete redesign separating **Discover** (Featured spotlight, Popular horizontal shelf, populated Explore Collections, New Releases) from **My Library** (Continue Reading progress tracker, owned/included/added free books). Dedicated book detail pages with descriptions, "What you'll learn" takeaways, sample preview/reader modal, interactive 5-star reader ratings & reviews (1 per user, editable, `Verified purchase` badge for paid orders), honest unconfigured checkout state, and short-lived protected download tokens (`/api/library/:id/download-link` → `/api/library/dl/:token`).
- **Minimal Line Icons (Boringo Colors):** Replaced multi-color icons with crisp, uniform minimal line SVGs paired with subtle lime circular halos (`#D6FF00` / `#A8CF00` + `#0A0B0A` / `#F4F6F0` ink) across navigation, Settings tiles, and toolbar actions.
- **Documentation:** Added `docs/API_CONFIGURATION.md` and updated `README.md` for V1.001.

### Changed
- **Tab Rename:** Renamed the `Plan` tab (between `Today` and `Library`) to **`Task`** (`/task`, keeping `/plan` aliased cleanly).
- **Tier-Based Library Book Pricing:** Books with `$0.00` price are free for everyone; priced books charge normal price for **Free** users, apply an automatic **50% discount** for **Pro** users, and are **included free** for **Premium** users (enforced server-side in `deriveBookAccess`, `/api/library/:id/checkout`, and download-link authorization).
- **Non-Scrollable Share Sheet & Paid Value Ladder:** Removed carousel scrolling from the Share Streak sheet so the entire dialog fits one screen (`overflow: hidden`). **Free** users share with **Ring** only (with live locked previews for **Glass** and **Editorial**), up to 3 motivators, current-month calendar, and 28-day rhythm preview. **Pro & Premium** unlock all 3 share styles, unlimited motivators, full **Drift & Pace Radar** (strongest/riskiest days + recovery stats), past-months archive, 6-month consistency trend, and **CSV progress export**.
- **Removed Admin UI from User Views:** Removed the `Manage` button from user Library and the `Ebook Library Admin` link from Settings.
- **Global Scrollbar Refinement:** Hidden visible horizontal scrollbar tracks across sheets (including Settings & Notification Settings), carousels, shelves, and horizontal chip strips while preserving touch, trackpad, and mouse scrolling and preventing horizontal page overflow.
- **Version Alignment:** Standardized application metadata, manifest, service worker cache version, worker health endpoint, About/Settings, and docs to **`V1.001`**.

### Security & AI Policy
- **Paid AI Locked Off:** `PAID_AI_ENABLED = !1` in `source/bobo.server.js` and `allowPaidAi: !1` in `_worker.js`; only configured free-tier AI providers run in V1.001.
- **Strict Admin Authorization:** Every `/api/admin/*` route enforces verified Google admin identity (or `ADMIN_SECRET` for server automation) and returns `403` to unauthorized callers. Suspended accounts have sessions revoked immediately.
- **Origin Allowlist:** Added `https://boringo.kelylo.workers.dev` to allowed origins in `_worker.js`.
