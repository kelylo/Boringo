# Boringo v1.001 — Release Notes

**Tagline:** *Show up for what matters.* Turn meaningful goals into consistent action — whatever you're working toward, keep showing up.

## What Changed in v1.001 (Founder-Approved Architecture)

1. **4-Tab Navigation (`Today` / `Plan` / `Progress` / `Settings`):**
   - Collapsed 6 top-level tabs into 4 calm destinations.
   - Merged `Tasks` and `Roadmap` into **`Plan`** (clean vertical Milestones list — zero clipped mobile pills or overlapping zoom controls).
   - Legacy routes `/tasks`, `/life`, `/roadmap` redirect cleanly to **`Plan`**, and `/gym` / `/reps` redirect to **`Today`**.
   - Consolidated Settings from 10 tiles into **4 clean groups**: *Account & Plan*, *Target, Motivators & Reminders*, *Sharing & Appearance*, and *Data, Ads & About*.
2. **Core Commitment Loop & `1 Action = 1 Tick`:**
   - Rebuilt **Onboarding** into a 5-step flow capturing **Target + Target Date + Personal "Why"/Motivator + First Small Step + Practice Tick** before entering `Today`.
   - Fixed the motivator-multiplication bug: linking 1 action to 3 motivators now counts as **1 action** and **1 tick**, automatically crediting all linked motivators (with seamless migration of legacy `tday` records).
3. **Removed Unrelated Scope (Zero Data Loss):**
   - Removed **Gym / Anatomy / Exercises** from the UI, AI tools, manifest shortcuts, and public copy. Existing user records remain untouched in JSON backup export.
   - Removed **Telegram bot** from UI, Settings, onboarding, auth, and marketing copy.
   - Removed **Gumroad** static client-side `$4.99` codes completely.
   - Preserved **all 6 mascot mood icons** (`calm`, `happy`, `fire`, `legend`, `worried`, `sad`).
4. **Improved BOBO + Server-Enforced Tiers (`Free` / `Premium` / `Pro`):**
   - **Free:** Full core loop (1 active target), offline local BOBO, `8` standard cloud AI messages/day, `Ring` share card, Web Push reminders, and tasteful clearly-labelled AdSense on `Today` & `Progress` only.
   - **Premium:** Ad-free everywhere (AdSense script is never loaded!), up to 5 active targets, all 3 share card styles, Snap & Plan photo breakdowns, and **Paid AI** enhanced reasoning (`40/day`).
   - **Pro:** Everything in Premium plus unlimited targets, voice transcription, web research, and **Paid AI Deep Reasoning** (`120/day`).
   - Added `/api/admin/tier` (protected by `ADMIN_SECRET`), Stripe-ready `/api/billing/checkout`, and HMAC-verified `/api/billing/webhook`.

## Cloudflare Environment Secrets (Production Checklist)

| Secret / Variable | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY`, `GROK_API_KEY` (or `XAI_API_KEY`), `GROQ_API_KEY` | Yes (at least 1) | Standard AI & fallback providers |
| `PAID_GEMINI_API_KEY`, `PAID_GROK_API_KEY` | Optional | Separate paid-tier API keys for Premium & Pro (falls back to base keys if unset) |
| `PAID_GEMINI_MODEL` | Optional | Default `gemini-3.5-flash` (Premium) |
| `PRO_GEMINI_MODEL` | Optional | Default `gemini-3.5-pro` (Pro deep reasoning) |
| `PAID_GROK_MODEL` | Optional | Default `grok-3` (Premium/Pro fallback) |
| `GOOGLE_CLIENT_ID` | Recommended | Google Sign-In & One Tap |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Yes | Independent Web Push reminders |
| `ADMIN_SECRET` | Yes | Protects `POST /api/admin/tier` |
| `CRON_SECRET` | Yes | Protects scheduled reminder trigger (`timer-worker/boringo-timer-worker.js`) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PREMIUM_PRICE_ID`, `STRIPE_PRO_PRICE_ID` | Optional | Enables live subscription checkout when ready |
