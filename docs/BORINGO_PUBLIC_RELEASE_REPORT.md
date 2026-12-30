# Boringo V2.12 — Public Release Report (`5434D7`)

**Date:** 2026-12-29  
**Version:** **`2.12`** (`?v=212`, `boringo-2.12-*`)  
**Target domain:** `https://boringo.pages.dev`  
**Optional Telegram bot:** `https://t.me/boringo1bot` (`@boringo1bot`, `40` header-grouped commands, cache `v12`)  
**Google AdSense:** Publisher `ca-pub-2018487631294775` / Slot `2524053416` / Format `autorelaxed`  

### Deliverables
- **Cloudflare Pages flat upload folder:** [boringo-upload](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload) (78 files, flat)
- **Cloudflare Pages direct-upload ZIP:** [boringo-upload.zip](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload.zip) (`cssHash=5434D7`, `testzip=None`, `47` offline shell files)
- **Separate App Store & Google Play Store Screenshots folder:** [boringo-store-screenshots](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-store-screenshots) (9 promotional images)
- **Separate App Store & Google Play Store Screenshots ZIP:** [boringo-store-screenshots.zip](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-store-screenshots.zip)
- **Developer Technical Notes:** [BORINGO_V2_10_TECHNICAL_NOTES.md](file:///C:/Users/niyon/.gemini/antigravity/scratch/BORINGO_V2_10_TECHNICAL_NOTES.md)

---

## 1. What's New in Boringo V2.12

- **Fresh V2.12 PWA Install Screenshots (`boringo-upload/screenshots/*.jpg`):** Replaced all 4 old Teal/Meals/Library/cartoon-mannequin install screenshots (`today.jpg`, `tasks.jpg`, `gym.jpg`, `desktop.jpg`) with crisp Acid Lime + Pitch Obsidian V2.12 renders so Chrome/Edge/Android install dialogs showcase the real redesigned app.
- **Redesigned Streak Badges & Consistency Stages Sheet (`store.js`, `apply-theme.py`):** Replaced the old grey rock/pebble SVG icons with V2.12 frosted Liquid Glass stage tiles (`calm` → `happy` → `fire` → `legend`). Upgraded the `Consistency stages` sheet with a Pitch Obsidian + Acid Lime hero card, 7-day capsule dots, next-stage bar, and 4 stage tiles.
- **1-Tap Shareable Streak Card (`xShareStreakCard`):** Generates a crisp **1080×1350** Pitch Obsidian + Acid Lime PNG card on demand (streak, stage tile, weekly %, 7-day Acid Lime dots, optional user motivator dedication, `boringo.pages.dev`) — shared natively via OS share sheet (`navigator.share`) or downloaded directly as `boringo-streak.png`. Accessible from both the Streak sheet and `Progress → Share streak`.
- **Easy 1-Click Install & Instant Background Auto-Updates (`shell.js`, `settings.js`, `sw.js`):** Added a subtle Acid Lime 1-tap `#inst` install button in the top header and inside Settings' account card (plus a 1-line iOS Safari Add to Home Screen tip). Service Worker now runs `r.update()` immediately on load, watches `updatefound`, posts `SKIP_WAITING` automatically once installed, and applies seamlessly on next navigation or resume without hard refresh or outbox loss.
- **Separate App Store & Play Store Promotional Screenshots Pack (`boringo-store-screenshots/`):**
  - `01-phone-today.png` (`1290×2796`) — *"Choose what matters. Show up daily."*
  - `02-phone-tasks.png` (`1290×2796`) — *"One tap. Instant satisfaction."*
  - `03-phone-gym.png` (`1290×2796`) — *"Sculpted 3D muscle tracking."*
  - `04-phone-bobo.png` (`1290×2796`) — *"Meet BOBO. Your calm AI agent."*
  - `05-phone-streak.png` (`1290×2796`) — *"Build momentum without guilt."*
  - `06-phone-onboarding.png` (`1290×2796`) — *"Same you. Every device."*
  - `07-desktop-overview.png` (`1600×1000`) — Desktop & tablet wide showcase
  - `08-streak-share-card.png` (`1080×1350`) — Social / story streak share card preview
  - `feature-graphic-1024x500.png` (`1024×500`) — Google Play Store Feature Graphic
- **Refreshed `icons/og-image.png` & `favicon.ico`** (`?v=212`).
- **Fixed duplicate time label in Tasks** (`"Missed · 13:00 · 13:00"` → `"Missed · 13:00"`).
- **Preserved from V2.10:** Security hardening (CSP, HSTS preload, `X-Frame-Options: DENY`, `.well-known/security.txt`, CSRF `403`, magic-byte upload checks, `isSafeUrl()` phishing/malware shield, prototype-pollution stripping), invisible infrastructure, offline BOBO local actions & natural varied replies, zero-color 3D Front & Back body map, same-ID 3-browser parity, Google-first auth priority, optional Telegram (`40` commands), contextual permissions, SEO, and Kevin's verbatim `privacy.html` & `terms.html`.

---

## 2. Verification Summary

| Suite / Check | Result | Notes |
|---|---|---|
| `source/build.mjs` | **PASS** | `Boringo 2.12, assets 5434D7, 47 files in the offline shell` |
| `source/tests/verify-bundle.mjs` | **PASS** | 16 JS files syntax OK, 0 legacy/stray assets, ES exports, HTML assets, SEO/JSON-LD & SW all OK |
| `source/tests/v210-test.mjs` | **10 / 10 PASS** | Version `2.12`, `?v=212`, V2.12 stage Streak badges + share card + `#inst` + `updatefound` + refreshed PWA screenshots, security hardening, offline BOBO, zero-color body map, 3-browser same-ID parity |
| `source/tests/v209-test.mjs` | **7 / 7 PASS** | Google-first priority, TG-only, TG→Google promotion, BOBO read/create/update, SEO/noindex/404 |
| `source/tests/release-test.mjs` | **13 / 13 PASS** | `v2.12`, `commandsRegistered: 40`, auth, avatars, Web Push, AdSense |
| `source/tests/bobo-agent-test.mjs` | **8 / 8 PASS** | Task CRUD & sync, workouts, roadmap, failover, long-form |
| `source/tests/upgrade-test.mjs` | **24 / 24 PASS** | `v2.12`, sync, multi-action BOBO, TG parity, notifications, ads, Snap & Plan, voice transcription |
| Visual Inspection | **PASS** | Inspected all 4 refreshed PWA install screenshots + 5 App/Play Store slides (`01`, `03`, `05`, `08`, `feature-graphic`); zero old Teal/Meals/Library/pebble remnants |
