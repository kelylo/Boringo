# BOBO AI Agent — Implementation Report (`Boringo V2.03`, hash `2A1361`)

**Date:** 2026-12-29  
**Live domain:** `https://boringo.pages.dev`  
**Build version:** `Boringo 2.03` (`assets 2A1361`, 65 upload files, 40 SW offline shell files)

---

## 1. Existing Architecture Inspected

- **Frontend:** Multi-page PWA (`index.html`, `tasks`, `gym`, `meals`, `progress`, `roadmap`, `library`, `settings`) with shared sync/storage layer (`chunk-24RYHY3J-C7C06C.js`) and floating BOBO panel (`source/bobo.panel.js`, `source/bobo.css`).
- **Backend:** Cloudflare Pages Functions (`boringo-upload/_worker.js`) with BOBO server injected cleanly from `source/bobo.server.js` via `source/build.mjs`.
- **Database:** Cloudflare D1 (`DB` binding), single unified relational schema (`0010_v202.sql`), zero external databases (no Supabase/Firebase).
- **Telegram Parity:** Same `boTurn()` engine powers both the PWA chat panel (`/api/bobo/chat`) and Telegram bot (`@boringo1bot`) via `boTg()`.

---

## 2. Database Tables and Records BOBO Can Access

All user-owned records live in D1 and are scoped by `owner` (the authenticated user's internal ID):

| Table / `items.kind` | Purpose | BOBO Access |
|---|---|---|
| `items` (`dtask`) | Tasks, timed events, recurring days, deadlines, skips, `until`, archive flag | Read / Create / Update (once/future/all) / Delete (confirm + undo) |
| `items` (`tday`) | Daily task completion records per motivator | Read / Toggle via `mark_done` |
| `items` (`ex`) | User's exercise library (home, gym, any, region, muscles, sets, amount, unit) | Read / Create / Update / Archive (confirm + undo) |
| `items` (`gday`) | Daily workout plans, custom sets/reps, completion ticks per motivator | Read / Plan / Edit / Mark done / History |
| `items` (`wsched`) | Recurring weekly workout schedule by weekday | Read / Create / Update / Clear (confirm + undo) |
| `items` (`reminder`) | Standalone one-time or repeating custom reminders | Read / Create / Update / Delete (confirm + undo) |
| `items` (`circle`) | Motivators (people each task/exercise is dedicated to) | Read / Add / Remove (confirm + undo) |
| `items` (`meal`) | University meal reservation markers | Read / Mark |
| `items` (`prefs`: `prefs`, `tz`, `context`, `lib`, `bobo`) | Timezone, wake/sleep/workout rhythm, free day, notification settings, goal, library (`mylib`, `libst`, `libed`), roadmap (`road`, `ck`), BOBO consent | Read / Update (undoable) |
| `bobo_convs`, `bobo_msgs`, `bobo_actions`, `bobo_usage` | Conversation threads, rolling summaries, messages, idempotent action receipts & undo snapshots, usage/rate counters | Full owner-scoped isolation |

---

## 3. Available Operations Implemented

### Read Tools (`r: 1`)
- `get_day` — Tasks, workout (with sets/reps), custom reminders, meals, overlaps, and deadlines for one date.
- **`get_unfinished` (NEW)** — Unfinished items today, yesterday, and recent days (`days_back`), overdue deadlines (`days_overdue`), upcoming deadlines (`days_left`), and the single nearest `next_commitment` (timed task, workout, or reminder from `now` onward across the next 7 days).
- `get_schedule` — Multi-day overview (1–14 days).
- **`find_tasks` (ENHANCED)** — Search by words, date, creation date, or `status` (`all`, `unfinished`, `overdue`, `completed` scanning real `tday` history over `range_days`).
- `get_workouts` — Upcoming daily & recurring workouts, with optional `include_history_days`.
- **`get_workout_history` (NEW)** — Exact completed workouts, total exercises completed, per-exercise totals, and today's unfinished planned exercises from real `gday` records.
- **`find_exercises` (ENHANCED)** — Structured objects (`id`, `name`, `category`, `place`, `region`, `muscles`, `formatted`, `in_my_list`), filterable by `place` (`home`, `gym`, `any`).
- `get_reminders` — Global notification settings + custom reminders.
- `get_user_preferences` — Timezone, wake/sleep/workout times, place, free day, priorities, goal.
- **`get_progress` (ENHANCED)** — Real completion %, `tasks_completed`, `tasks_unfinished`, streak, `most_productive_days`, `repeatedly_skipped_tasks`, `neglected_activities`, weakest/strongest tasks, workout days, and prior-period comparison (with `caution` note when `< 7` planned days exist).
- `find_free_time` — Free timetable gaps based on user's wake/sleep times.
- `get_people` — Motivator groups and monthly completion rates (only when asked).
- `find_in_library` — Saved books, courses, and links with reading status.
- **`get_roadmap` (NEW)** — Reads current goal roadmap steps and completion counts from `prefs/lib`.
- `research` — Live web/X/academic search (omitted when user explicitly toggles Search off).

### Write Tools (`w: 1`, undoable) & Confirmed Destructive Tools (`x: 1`)
- `create_tasks`, `update_tasks` (3-scope: `once` / `future` / `all`), `prioritize_tasks`, `mark_done`, `delete_tasks` (`x: 1`).
- `plan_workouts`, `edit_workout_exercises` (`add`/`update`/`replace`/`remove`), **`save_exercise` (ENHANCED with `place`, `region`, `muscles`)**, `delete_exercise` (`x: 1`), `clear_workout` (`x: 1`).
- `create_reminders`, `update_reminders`, `delete_reminders` (`x: 1`), `set_reminders`, `set_rest_day`, `set_goal`, `update_user_preferences`, `set_meal`.
- `add_person`, `remove_person` (`x: 1`).
- `save_to_library`, **`remove_from_library` (NEW, `x: 1`)**, `curate_library`, `generate_roadmap`, **`update_roadmap_step` (NEW, syncs `road.stops[].done` and `ck`)**.

---

## 4. How Database Synchronisation Works

- Every tool call executes directly against Cloudflare D1 inside `boLoad()` / `boSave()` using optimistic version timestamps (`u = Math.max(now, prevU + 1)`).
- Each tool writes an idempotent receipt row to `bobo_actions` keyed by `SHA-256(owner | rid | tool | sortedArgs)` with full undo snapshot (`b: old`) stored before confirmation.
- `boTurn()` now returns `changed: U.writes > 0 || U.acts.length > 0`. The frontend panel triggers `sync()` immediately after any mutation, so new/edited/completed/deleted records appear live in Tasks, Gym, Roadmap, Library, and Today without reloading.
- Refreshing the PWA pulls the same canonical D1 records via `POST /api/sync`.

---

## 5. How Tasks and Exercises Are Distinguished

Explicit rules in `boSystem()` and structured tool schemas enforce strict separation:
- **Task / accomplishment (no required hour):** `create_tasks` with empty `time: ""` (never forces a time).
- **Scheduled activity at a specific time:** `create_tasks` with `time: "HH:MM"` + overlap checking (`boClash`).
- **Adding to exercise library (home or gym):** `save_exercise` with `place: "home"` or `"gym"` (never `create_tasks`).
- **Selecting exercises or scheduling a gym session:** `plan_workouts` or `edit_workout_exercises` (never creates an exercise called `"Gym"`).
- **Completed activity:** `mark_done` (never invents repetitions or progress).
- **Standalone reminder:** `create_reminders`.
- **Advice vs action:** Requests to organize an overloaded day inspect `get_day`/`find_free_time` and propose a plan without mutating records until the user approves.

---

## 6. How Time Clarification Works

- All relative dates (`today`, `tomorrow`, next 7 days) and current time (`S2.now`) are injected using the user's persisted timezone (`prefs/tz`).
- Explicit prompt rules enforce `"5 PM"` -> `"17:00"` (never `"05:00"`), warn when a requested date is in the past or overlaps another commitment, and ask one short natural question when an event or reminder is missing an essential time.
- Backend validation (`boCheck` + tool handlers) hard-rejects past one-time dates (`t.on < S2.today`) and invalid `HH:MM` / `YYYY-MM-DD` strings.

---

## 7. AI Provider and Fallback Behaviour

- Preserves the existing **Grok / Groq / Gemini** orchestration (`boOrder`, `boAsk`, `boBill`), Cloudflare Secrets, per-provider timeouts, daily quotas, and circuit-breaker cooldowns.
- If the primary provider fails (`503`, `429`, timeout, empty/broken tool call), `boAsk()` automatically tries the next configured provider with the same conversation history and tool definitions.
- Idempotency keys in `bobo_actions` guarantee a retried or failover provider cannot execute the same database write twice.
- Raw provider errors and `"at my limit"` messages are never exposed to end users.

---

## 8. Security and Permission Protections

- Every API route requires a valid session token (`vt()`) resolved server-side to `owner`; client-supplied user IDs are never trusted.
- Every D1 query (`items`, `bobo_convs`, `bobo_msgs`, `bobo_actions`) is strictly scoped with `WHERE owner = ?`.
- No arbitrary SQL is ever generated or executed from AI output — only schema-validated tool functions (`boCheck`).
- Destructive tools (`delete_tasks`, `delete_exercise`, `clear_workout`, `delete_reminders`, `remove_person`, `remove_from_library`) require explicit confirmation (`state = 'wait'`) answered via `POST /api/bobo/answer`.
- Content inside tasks, exercises, library items, roadmaps, and web results is explicitly marked as untrusted data to guard against prompt injection.
- Secrets (`GEMINI_API_KEY`, `GROK_API_KEY`, `GROQ_API_KEY`, `TELEGRAM_BOT_TOKEN`, `CRON_SECRET`, `ADMIN_SECRET`) stay strictly server-side.

---

## 9. Tests Performed and Results

1. **`source/build.mjs` + `source/tests/verify-bundle.mjs`:**
   - `Boringo 2.03, assets 2A1361, 40 files in the offline shell`
   - `Syntax OK on 18 JS files`, `ES exports, HTML assets & SW check: ALL OK swFiles= 40`
2. **`source/tests/bobo-agent-test.mjs` (real local D1 + mock Grok/Gemini):** **8 passed, 0 failed**
   - Untimed task creation, duplicate prevention, past-date guard, live `/api/sync` visibility.
   - `get_unfinished` & `find_tasks` returning real overdue deadlines, yesterday's unfinished work, and completed history.
   - Deadline update, `mark_done`, and `[recent_context: ...]` pronoun context injected into follow-up history.
   - `save_exercise` + `find_exercises` distinguishing `place: "gym"` vs `place: "home"`, `plan_workouts`, `edit_workout_exercises` (4x15), `mark_done`, and `get_workout_history`.
   - `generate_roadmap` -> `update_roadmap_step` -> `get_roadmap`, `save_to_library` -> `remove_from_library` (confirm + undo), and enriched `get_progress`.
   - `delete_tasks` confirmation gate, undo restoration, and strict cross-user isolation (User B gets `404` on User A's action/conversation).
   - Grok `503` -> Gemini automatic failover with zero duplicate task creation.
   - Long-form structured text generation (`~9,000` chars returned intact; server caps raised to `6,000` / `8,192` output tokens, `8,000` input / `24,000` output chars, `10` agent steps, `90s` budget, and `boChunkText()` for Telegram).
3. **`source/tests/release-test.mjs` (live RSA-2048 JWKS + real D1):** **13 passed, 0 failed**
   - Includes `modes.search=false` / `modes.plan=true`, all 27 original `Boringo_v1.14` + 7 V2 Telegram commands, Google avatar import, avatar editor API, password set/update, and independent Web Push.
4. **`source/tests/upgrade-test.mjs` (`AI_PRIMARY=grok`, all 3 AI keys):** **24 passed, 0 failed**
   - Includes midnight-crossing advance lead reminders (`23:57 → 00:07 UTC`), Telegram phone-number friction removal check, multi-timezone notifications, closed-app Web Push, ads, multimodal Snap & Plan, voice transcription, and zero `"at my limit"` leak.

---

## 10. Known Limitations and Unfinished Work

- **Voice transcription & Snap & Plan:** Require `GEMINI_API_KEY` configured in Cloudflare Pages Secrets (falls back to device Web Speech API when available).
- **Live external AI accuracy:** Automated suites verify tool contracts, schema checks, D1 persistence, failover, and idempotency using controlled mocks; live natural-language phrasing quality depends on the configured production models (`GEMINI_MODEL`, `GROK_MODEL`, `GROQ_MODEL`).
- **Live browser password-reset email:** Email reset links are not active (no SMTP provider configured); signed-in users can update passwords via `POST /api/auth/password`, and signed-out users can sign back in via Google or Telegram.
