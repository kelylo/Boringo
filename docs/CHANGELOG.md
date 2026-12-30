# v2.0

## New
- **Telegram as primary identity & cross-device sync**: prominent `CONNECT TELEGRAM` CTA in Settings, secure short-lived single-use deep-link token confirmed inside the bot, canonical unique `telegram_id` (`users_telegram_id_uq`), lossless in-place promotion of device-only accounts, explicit `/api/account/import-device`, optional recovery key (`BRNGO-XXXX-XXXX-XXXX-XXXX`) stored only as a SHA-256 hash with brute-force throttling, and safe `/disconnect` signing out connected browsers without deleting data.
- **BOBO personal AI agent (32 tools)**: reads full multi-action instructions (up to 30 tasks per call, 14-day × 8-week workouts with `recurring_weekdays`, `sets`, and `time`), granular exercise management (`edit_workout_exercises` for add/update/replace/remove + `delete_exercise`), standalone custom reminders (`get_reminders`, `create_reminders`, `update_reminders`, `delete_reminders`), multi-day schedule/workout views (`get_schedule`, `get_workouts`), per-user routine preferences (`get_user_preferences`, `update_user_preferences` used by `find_free_time`), 3-scope recurring task editing/deletion (`once`, `future`, `all` with `skip`/`until`), and rolling conversation summaries (`bobo_convs.summary`).
- **Gemini / Groq / Grok AI orchestration**: unified provider manager supporting Groq, xAI Grok (`GROK_API_KEY` / `XAI_API_KEY` or `xai-` auto-detection) and Google Gemini with per-provider timeouts, bounded retry, error/health tracking (`ai:err:*`, `ai:rest:*`), soft daily caps, seamless mid-turn fallback, and idempotent tool execution.
- **Full Telegram bot parity**: added `/tomorrow`, `/workouts`, `/reminders`, `/settings` (inline channel/lead/weekly callbacks), `/summary`, `/weekly`, `/disconnect` (`dc:yes`/`dc:no`), interactive `/add` and `/complete` (plus `/complete workout`), explicit contact phone saving, and full natural-language BOBO parity with the PWA.
- **Unified notification engine**: single server-side engine driving Telegram + multi-device Web Push with channel selector (`both` | `telegram` | `push`), lead times (0–120 min) + on-time toggle, custom reminders, weekly performance summary, quiet hours, `notification_logs` retry tracking (transient-only up to 3 attempts), and expired `404`/`410` + `fail_count >= 10` pruning.
- **Backend-managed, privacy-safe advertising**: `ad_campaigns` + `ad_metrics` with `/api/ads/config`, deduplicated `/api/ads/event`, and authenticated `/api/ads/admin`; responsive direct sponsor cards alongside AdSense, global/per-campaign caps & scheduling, `user_eligibility` (`standard` | `premium` | `exempt`), and strict suppression during task editing, active workouts, BOBO chat, and Telegram notifications.
- **Upgraded Tasks, Gym & Settings screens**: full Edit Task modal with 3-scope recurring edit/delete, editable one-off dates, Quick Habits strip, workout sets stepper, `Clear this workout`, recurring weekly workout schedule (`wsched`), custom exercises create/edit/delete, push device list, custom reminders manager, and recovery key UI.
- **Non-destructive migration**: `source/migration-0007_upgrade.sql` applied idempotently at startup (`schema = 0007_upgrade.sql`), backfilling legacy numeric `owner` rows.

## Screens changed by hand (compiled files)
- `chunk-24RYHY3J`: v2.0 state/sync fields (`until`, `skip`, `s`, `wsched`, `reminders`), `xAdopt`/`Ya` safe linking & device import, `xRem`, backend-managed ad controller.
- `settings`: `CONNECT TELEGRAM` CTA card, recovery key create/claim, disconnect everywhere, notification channel/lead/weekly controls, custom reminders manager, version `2.0`.
- `tasks`: Edit Task modal with 3-scope recurring edit/delete & Undo toast, editable one-off date, Quick Habits strip.
- `gym`: sets stepper/input, Clear this workout, recurring weekly schedule (`wsched`), custom exercises inline create/edit/delete.
- `source/bobo.panel.js` & `source/bobo.css`: suppress `.adzone` while BOBO dialog is open, responsive styles for new v2.0 UI.

---

# v1.14

## New
- BOBO: chat in the app and in Telegram, one assistant for both, 23 tools on the real records.
- Every change leaves a receipt with Undo. Removing something always asks first. A repeated or retried message never acts twice.
- Groq and Gemini behind one manager: fallback, short rests after errors, daily allowance, usage counts per day.
- Conversations: history, rename, delete, delete all, continue, retry, copy, timestamps, sources.
- Voice typing with the browser's own recognition. The text can be corrected before sending.
- Entry points: button on every screen, empty Tasks day, workout picker, Progress, Settings, onboarding, evening notification, Ctrl/Cmd+K.
- Quiet hours for reminders (Settings > Reminders).

## Fixed
- Telegram connect link: opening a link someone else sent could hand them your account. The bot now asks first.
- Pairing codes: five wrong guesses by anyone cancelled everybody's codes. Guesses are now limited per network.
- The privacy page had lost its styling (it pointed to a file that no longer existed).
- Rest days set in Telegram were erased by the next rest day set in the app.
- Telegram and the monthly report counted seconds (plank, wall sit) as reps.
- "Weekdays" in Add a task really meant every day except the free day, and one text always named Friday as the free day.
- The goal and date typed during onboarding never reached the server, so Telegram's /countdown did not know them.
- The opening animation held the app back for up to 0.75 s; now at most 0.35 s.
- Deleting an account also deletes BOBO conversations.

## Screens changed by hand (compiled files)
Shell: device export, creation date on tasks, quiet hours, connect text, shorter splash. Tasks: labels, BOBO link. Gym: BOBO link. Progress: Explain it. Settings: BOBO, quiet hours, rest days, version. Onboarding: optional text for BOBO, goal saved at once.