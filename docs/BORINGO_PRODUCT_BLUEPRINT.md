# BORINGO — Founder-Led Product Strategy, Product Audit & Redesign Blueprint

**Document:** `BORINGO_PRODUCT_BLUEPRINT.md`  
**Date:** December 30, 2026  
**Baseline Audited:** Boringo v2.17 ([boringo-upload 2.17](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/)) & [store-assets](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/)  
**Phase Status:** Strategy & Blueprint Only (**zero application code, HTML, CSS, JS, or store assets modified**)  
**Companion Prior Audit:** [BORINGO_PRODUCT_STRATEGY_AUDIT.md](file:///C:/Users/niyon/.gemini/antigravity/scratch/BORINGO_PRODUCT_STRATEGY_AUDIT.md)  
**Founder / Operator:** Kevin · Southern Cross Digital

> **Evidence Labeling Discipline**  
> Every major claim in this blueprint is explicitly tagged:
> - **`[VERIFIED FINDING]`** — Directly verified in the v2.17 codebase, D1 schema, rendered screenshots, store assets, or cited official platform rules.
> - **`[STRATEGIC RECOMMENDATION]`** — Product, UX, architecture, or brand recommendation derived from verified findings and behavioural design principles.
> - **`[HYPOTHESIS — NEEDS VALIDATION]`** — Market, audience, retention, messaging, or future monetisation assumption with **no external user validation yet**.
> - **`[FOUNDER DECISION REQUIRED]`** — Choice intentionally left for Kevin to approve, adjust, or reject before any structural or destructive change begins.

---

## 1. Executive Summary

Boringo already has two things most indie apps fail to achieve: **an authentic personal origin** and **a genuinely distinctive visual identity** (`Obsidian #0A0B0A` / `Warm Alabaster #F4F6F0` / `Acid Lime #D6FF00`, `Fraunces` + `Manrope`, restrained liquid glass, analog watch centerpiece, expressive mascot, and crisp single-message share cards).

**`[VERIFIED FINDING]`** Yet the current v2.17 product **contradicts its own reason to exist** in five critical ways:
1. **Onboarding never captures the commitment spine:** [onboarding.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/onboarding.js) has `0` references to `targetDate`, `goalDate`, or `deadline`, landing new users on Today with `Add a target date`.
2. **Motivators multiply actions into duplicate checkboxes:** [tasks.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/tasks.js) and [today.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/today.js) store completions under `taskId|personId` (`tday`). Visually proven in [01-today-focus.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/01-today-focus.png) (`6/12`, `Read 20 pages · 25 min each · 3 left`) and [02-tasks-daily-tick.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/02-tasks-daily-tick.png) (`3/3`, `0/3`).
3. **Product sprawl obscures the promise:** 6 top-level tabs (`Today`, `Tasks`, `Gym` [4 sub-tabs], `Progress` [3 sub-tabs], `Roadmap`, `Settings` [10 tiles]) plus a 40-command Telegram bot and anatomy workout logger make Boringo look like five unrelated apps merged together.
4. **Public copy and store assets misstate the product:** [index.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/index.html), [about.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/about.html), [llms.txt](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/llms.txt), and [manifest.webmanifest](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/manifest.webmanifest) pitch Boringo as an *"AI Habit Tracker, Daily Planner & Workout PWA"* with sponsored ads — omitting the founder story and personal-meaning commitment loop completely. `store-assets/google-play/` also ships `10` screenshots (exceeding Google Play's `8`-image limit) and exposes the motivator bug, a `28` vs `29`-day mismatch, and a clipped Roadmap button.
5. **Unsustainable monetisation and AI ceilings:** [index.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/index.html) loads Google AdSense (`ca-pub-2018487631294775`), [store.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/store.js) embeds a static client-side Gumroad `$4.99` unlock code (`ea976dba...`), and [_worker.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/_worker.js) allows `40` Bobo msgs/user/day (`maxOutputTokens: 8192`) against global caps of `95` Groq / `200` Grok / `400` Gemini calls/day.

**`[STRATEGIC RECOMMENDATION]` What Boringo Should Become — and Stop Being:**
- **Become:** One calm, emotionally grounded **meaningful-commitment and daily-execution system** — built for people pursuing something that matters who struggle to keep showing up once motivation fades. One clear spine (`Target + Deadline + Why/Motivator → Daily Actions → One-Tap Tick → Visible Progress & Guilt-Free Recovery`). Four focused tabs (`Today`, `Plan`, `Progress`, `Settings`).
- **Stop Being:** A gym/anatomy workout logger, an AI habit-tracker-plus-everything bundle, an ad-supported utility, a 40-command Telegram tinkerer's bot, or a generic task manager with a motivational quote pasted on top.

*Do not implement billing, redesign code, or rebuild store screenshots until you review and approve the decisions in Section 20.*

---

## 2. Refined Founder Story

*(Preserves your authentic origin verbatim in substance. Zero invented achievements, testimonials, scientific claims, or traction.)*

### Working Brand Narrative (Recommended for Homepage, `about.html` & Press Kit)

> **Boringo started with a simple gap: wanting to do better wasn't the same as actually showing up.**
>
> I had goals, ambitions, and real reasons to improve. Starting felt exciting. Staying consistent once that initial spark faded was the hard part. Motivation came and went — and another to-do list never fixed that.
>
> So I tried a different approach. Instead of staring at isolated tasks, I began connecting small daily actions to the people, promises, and personal reasons that actually mattered to me. I set a target, gave it a deadline, and wrote down who or what I was showing up for.
>
> Even something ordinary — like doing five push-ups — felt different when it stood for something bigger than a checkbox.
>
> Boringo grew out of that experiment.
>
> Today, the idea is straightforward: whatever meaningful thing you're working toward, give your commitment structure, tie it to why it matters, make the next action easy to finish, and let your progress become visible. Because meaningful goals are rarely built on one extraordinary day — they're built by repeatedly choosing to show up.

### Editorial Notes on the Story
- **Why it works `[STRATEGIC RECOMMENDATION]`:** It is humble, human, specific (the "five push-ups" image makes the abstract concrete), and explicitly avoids fake hype ("scientifically proven", "10× your life").
- **Where *Atomic Habits* belongs:** Credit James Clear's four laws (*Obvious, Attractive, Easy, Satisfying*) as a **behavioural influence**, never as a claim that Boringo invented or scientifically proved a method.
- **Short 2-line version (for store listing / About header):** *"Boringo began when a founder realized motivation wasn't enough to stay consistent. Connecting small daily actions to real targets, deadlines, and personal reasons made showing up feel meaningful again."*

---

## 3. Founder-Market Fit Assessment

### Honest Strengths `[VERIFIED FINDING]`
1. **Authentic lived problem:** You didn't copy a SaaS trend list; you built the app to solve your own inconsistency cycle. That gives Boringo genuine emotional truth that clone habit apps lack.
2. **High visual taste & craft discipline:** Across v2.16–v2.17, you pushed for liquid-glass restraint, strong typography (`Fraunces` / `Manrope`), reactive mascot polish, and share cards that look editorial rather than childish.
3. **Strong solo execution on low-fixed-cost infrastructure:** Running Vanilla JS/CSS on Cloudflare Pages + D1 + Workers keeps fixed overhead minimal and iteration fast.

### Honest Blind Spots & Risks `[VERIFIED FINDING]`
1. **Building for yourself instead of a stranger:** Features like the sculpted anatomy Gym logger (`gym.js`), multi-person rep-style motivator duplication (`tday`), and the 40-command Telegram bot reflect your personal workflow — not the cleanest path for a first-time user discovering Boringo.
2. **Feature-count bias ("adding equals improving"):** Over multiple versions, features stacked across 6 top-level tabs and 10 Settings tiles faster than core-loop clarity improved.
3. **No external validation loop yet:** Product engineering and UI polish are far ahead of user interviews, retention measurement, and willingness-to-pay testing.
4. **Premature monetisation artifacts:** Putting AdSense and a static Gumroad unlock code into a product still seeking its clearest promise hurts trust before revenue can matter.

**Bottom line:** Your founder-market fit for *designing and building the product* is strong. Your weakest gap right now is **restraint (cutting what dilutes the story) and external validation (learning from strangers, not just yourself).**

---

## 4. Shared Audience & Problem Definition

> **Scope discipline:** Per your operating rules, **this blueprint does NOT narrow Boringo into an exam app, gym app, or project manager.** The product and brand serve one coherent cross-domain problem. Segment differences are analyzed separately below solely to guide future market-validation testing.

### Is the Cross-Domain Audience Coherent?
**`[HYPOTHESIS — NEEDS VALIDATION]` Conditionally yes.**  
*"People pursuing something meaningful who struggle to maintain consistent action long enough to achieve it"* is a real psychological cohort — **provided** Boringo keeps its interface centered on the universal **commitment-to-action mechanism** (Target + Date + Why + Daily Action + Recovery) instead of adding domain-specific trackers (syllabus grades, muscle anatomy charts, Kanban sprints).

### Answering the 8 Core Audience Questions

| Question | Analysis |
|---|---|
| **1. What do these people have in common?** | `[HYPOTHESIS]` They already *care* about an outcome with a personal stake and a time horizon (weeks to months). Their problem is rarely ignorance of what to do — it is sustained follow-through between Day 5 and Day 60. |
| **2. What are their strongest shared frustrations?** | Starting strong then fading when novelty wears off; feeling hollow ticking isolated checklists; quitting completely after missing 1–2 days; cluttered apps that turn planning into procrastination. |
| **3. What are they currently using?** | Generic to-do apps (Todoist, Apple Reminders), habit trackers (Streaks, Habitify, Habitica), sprawling workspaces (Notion, Obsidian), paper notebooks, phone calendars, or willpower alone. |
| **4. Why might existing solutions fail them?** | To-do apps treat meaningful commitments like groceries; habit trackers disconnect repetitions from a finish line and punish broken streaks; Notion demands too much setup; gamified apps feel childish for serious personal commitments. |
| **5. What would make Boringo meaningfully different?** | Connecting **every daily action** to a **finite target date** and **personal human/value reason (motivator)** — inside a calm, adult interface with guilt-free recovery (`Never miss twice`). |
| **6. Which use cases are naturally supported by the SAME product?** | Studying toward an exam, completing a certification, running/training consistently toward a personal milestone, writing a thesis/book, building a side project, learning a language/skill, keeping a personal health or life promise — *all share Target + Date + Why + Daily Actions + Progress.* |
| **7. Which use cases would require unnecessary complexity?** | Detailed gym set/rep/PR/body-part anatomy logging; calorie/macro/meal planning; spaced-repetition flashcard decks; team Kanban/Gantt dependencies; full financial budgeting; clinical therapy journaling. |
| **8. What should remain outside Boringo's scope?** | Domain-specific vertical tools (workout libraries, syllabi, CRM/task boards), social feeds/group chats, cash-betting penalty contracts, general-purpose AI web research competing with ChatGPT. |

### Segment Differences (For Separate Market-Validation Testing — NOT Product Narrowing)

Even inside one universal product, different users vary in urgency, acquisition channel, and likelihood to pay:

| Segment | Typical Deadline Clarity | Existing Alternatives | Natural Organic Channels | Retention Arc `[HYPOTHESIS]` | Likelihood to Pay `[HYPOTHESIS]` |
|---|---|---|---|---|---|
| **Career / certification learners** (bar, CPA, AWS, IELTS, licensing, skill switch) | Very sharp (fixed exam/date) | Anki, Notion, Calendar, Todoist | Reddit exam subs, YouTube, LinkedIn, TikTok | Strong (2–9 mo; multi-part certs) | Higher (already investing in exam fees/career upside) |
| **University / academic students** | Sharp (finals, thesis, scholarship) | Notion, Todoist, paper planners | TikTok / IG Reels StudyWithMe, campus Discord | Medium (semester spikes) | Lower (price-sensitive, strong free inertia) |
| **Fitness / personal health seekers** | Mixed (high if event-based, vague otherwise) | Strava, Hevy, Strong, Apple Fitness | TikTok/IG fitness, YouTube | Medium (high churn after week 4) | Medium–High (crowded, high expectation of workout tools) |
| **Independent creators & entrepreneurs** | Self-imposed (softer deadlines) | Linear, Notion, X/Twitter threads | X, Reddit, Indie communities | Medium | Medium–High (small TAM, high DIY bias) |
| **Personal life-change / transformation** | Often vague unless user sets a date | Paper journals, Finch, Fabulous | IG/TikTok self-development, word of mouth | Mixed | Mixed (harder to advertise concretely) |

**`[HYPOTHESIS — NEEDS VALIDATION]` Recommended validation test order:** Test the **same universal Boringo product** against two sharply contrasting deadline-heavy groups first — **(A) Working certification/career learners** vs. **(B) University students** — to compare Day-7 retention, message comprehension, and willingness-to-pay signals *before* investing heavily in paid acquisition or platform copy. Do **not** alter Boringo's core feature set to cater exclusively to either group.

---

## 5. Core Product Hypothesis

**Working Hypothesis `[HYPOTHESIS — NEEDS VALIDATION]`:**  
> *Boringo helps people turn meaningful intentions into consistent action — by anchoring small daily actions to a concrete target, a real deadline, and a personal reason to keep showing up.*

### The Connected Behavioural Cycle

```
MEANING (Who / what this is for)
   ↓
COMMITMENT (One clear target + realistic deadline)
   ↓
DAILY ACTION (Small, doable steps for today)
   ↓
COMPLETION (One satisfying tick — 1 action = 1 completion)
   ↓
VISIBLE PROGRESS (Countdown + consistency pace + milestone proof)
   ↓
REFLECTION (Calm weekly check-in & guilt-free recovery after misses)
   ↓
CONTINUED ACTION (Back to Daily Action until the target is reached)
```

### Mapping the 10 User Journey Steps — Without Creating 10 Pages

| User Step | Where It Lives (Minimal Surface) |
|---|---|
| 1. Identify something meaningful | Onboarding Step 2 + `Plan` target header |
| 2. Set realistic target & deadline | Onboarding Step 2 + `Plan` target editor |
| 3. Identify why this matters | Onboarding Step 2–3 (1 optional line) |
| 4. Connect personal motivators/values | Onboarding Step 3 + `Settings` / `Plan` selector |
| 5. Break goal into manageable actions | Onboarding Step 4 (first step) + `Plan` milestones & tasks (+ optional Bobo breakdown) |
| 6. Show up & complete actions | **`Today`** (primary daily screen) |
| 7. Experience satisfying completion | **`Today`** tactile tick + dedication pulse |
| 8. See progress accumulating | **`Today`** compact countdown/ring + **`Progress`** pacing |
| 9. Recover after missing a day | Contextual **`Today`** "Never miss twice" prompt |
| 10. Complete target & recognize achievement | **`Progress`** / Milestone completion moment + Share Card |

### The Crucial Distinction: Meaning-First vs. Task-Manager-With-a-Quote
A conventional task manager treats the **task** as the hero and slaps an inspirational banner on top (easy to ignore after Day 2). In Boringo:
- Every daily action lives *visually underneath* the Target it serves and the deadline ticking toward it.
- Checking off an action updates **progress toward the target**, not merely clearing a list to zero.
- A quiet dedication line connects completion to **who or what you showed up for** — not generic random quotes.
- Unfinished errands that don't belong to a meaningful commitment never dominate the primary screen.

---

## 6. Behavioural Mechanism & Differentiation (Four Laws of *Atomic Habits*)

| Law | How Boringo Applies It `[STRATEGIC RECOMMENDATION]` | What to Avoid |
|---|---|---|
| **1. Make it Obvious** | First frame of `Today` shows **Target title**, **Days remaining**, **Why / Motivator line**, and **Today's next action** immediately — zero digging through menus. | Burying `Add a target date` in a small banner; hiding tasks below a tall watch face; 6 competing nav tabs. |
| **2. Make it Attractive** | User-authored motivators (*"Family"*, *"My future"*, *"A promise"*, or private custom label) appear naturally inside the experience alongside calm, editorial Obsidian + Lime design. | Random AI-generated motivational quotes; fake hustle slogans (*"Win your day before noon"*); guilt-inducing sad faces. |
| **3. Make it Easy** | 60–90 sec onboarding creating 1 real Target + 1 small first action; Guest-first entry (no forced signup wall); 1-tap add; 1-tap complete; offline-first speed; minimal 4-tab nav. | 10 Settings tiles; multi-page forms; duplicating a task into 3 checkboxes; forcing Telegram setup. |
| **4. Make it Satisfying** | Tactile tick animation + haptic feedback (where supported) + immediate ring/progress fill + calm dedication pulse + earned milestone history + optional share card. | Childish XP coins, loot boxes, virtual pets, noisy confetti explosions, or brittle streak resets that punish one missed day. |

### Non-Negotiable Product Rule: 1 Action = 1 Completion `[VERIFIED DEFECT]`

> **A task connected to three motivators must require ONE tick, not three.**

In v2.17 today, [tasks.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/tasks.js) and [today.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/today.js) track completions per `taskId|personId` (`tday`), so connecting `Family`, `My future`, and `Health` turns 4 daily tasks into **`12` separate checkmarks** (visible directly in [01-today-focus.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/01-today-focus.png) showing `6/12` and `3 left`, and [02-tasks-daily-tick.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/02-tasks-daily-tick.png) showing `0/3` and `3/3`).

**Required fix (for Phase 4 after approval):**
- Decouple **Completion** (`taskId + date` → boolean done once) from **Dedication Tags** (`motivatorIds[]` linked to the task or parent target).
- When a user ticks `Read 20 pages` once, **all linked motivators receive credit** automatically — and the UI displays one calm line (*"Done · Showing up for Family, My future & Health"*).
- Existing historical `tday` records must be **migrated safely** (if *any* motivator key was ticked for that `taskId` + date, mark the action completed for that date — zero lost history).

---

## 7. Current Application Audit `[VERIFIED FINDING]`

### Architecture, Footprint & Backend
- **Frontend:** Vanilla JS/CSS PWA, 15 modules in `assets/` (`726.7 KB` total: `styles.css` `254.9 KB`, `store.js` `124.7 KB`, `shell.js` `89.2 KB`, `bobo-panel.js` `71.2 KB`, `settings.js` `35.7 KB`, `gym.js` `33.0 KB`, `tasks.js` `26.8 KB`, `onboarding.js` `25.7 KB`, `today.js` `25.0 KB`, `roadmap.js` `13.6 KB`, `progress.js` `13.3 KB`, `charts.js` `7.1 KB`, `bobo.js` `4.2 KB`, `dom.js` `1.6 KB`, `app.js` `0.5 KB`), `fonts/` (`88.5 KB`), `js/` (`17.5 KB`).
- **Icons & Splash Bloat:** `icons/` totals `7.35 MB` decimal (~7.01 MiB), dominated by 12 uncompressed PNGs in `icons/splash/` (`193.3 KB`–`850.5 KB` each, `~6.2 MB`). Not precached by [sw.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/sw.js) (`0` `splash` references), so they don't break offline precache, but they bloat deploys and cold iOS launches.
- **Backend (`_worker.js` `349.7 KB` + Cloudflare D1 + [boringo-timer-worker.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-timer-worker.js)):** 24 `CREATE TABLE IF NOT EXISTS` statements spanning auth (`sessions`, `users`, `profiles`, `pair_codes`, `link_requests`, `invites`), core data (`settings`, `items`, `runs`), notifications (`push_subs`, `scheduled_pushes`, `notices_sent`, `notification_logs`, `reminders_sent`), ads (`ad_campaigns`, `ad_metrics`), sharing (`public_shares`, `referrals`), Bobo (`bobo_convs`, `bobo_msgs`, `bobo_actions`, `bobo_usage`), plus legacy `reservations` / `reservation_events` tables that merit inspection before any cleanup.
- **Auth & Sync:** Guest-first → Google Sign-In / Email & Password / optional Telegram (`@boringo1bot`) with canonical user mapping. Offline-first local persistence + SW auto-update lifecycle work cleanly.
- **Push Notifications:** Independent Web Push works with or without Telegram; **platform limitation:** iOS Safari requires manual **Add to Home Screen** before Web Push can function.

### Visual & Functional Inspection Highlights
- **Today** ([01-today-focus.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/01-today-focus.png)): Striking dark aesthetic and live watch face, *but* `Share streak` sits prematurely above metrics, `Launch Goal: 43 days` is tiny (1/3 card), and the next action is pushed to the bottom showing the `3 left` / `6/12` motivator bug.
- **Tasks** ([02-tasks-daily-tick.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/02-tasks-daily-tick.png)): Clean warm alabaster light mode, *but* visually dominated by the `3/3` / `0/3` duplicate-tick pills (`Family`, `My future`, `Health`).
- **Gym** ([06-gym-workouts.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/06-gym-workouts.png), [04-gym-anatomy.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/microsoft-store/04-gym-anatomy.png)): Visually sharp anatomy map, 4 sub-tabs (`Workout`, `Body`, `Month`, `Stats`), *but* positions Boringo as a bodybuilding app and fragments the entire brand.
- **Roadmap** ([08-roadmap-goals.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/08-roadmap-goals.png)): Useful milestone path concept, *but* right-hand `Next...` yellow button **clips off-screen**, and the floating Bobo icon **overlaps `+`/`-` zoom controls** and obscures `Hit a 60-day streak`.
- **Onboarding** ([v216-onb-s1-390.png](file:///C:/Users/niyon/.gemini/antigravity/brain/f383b7b2-f3c5-4b36-a897-1c7d5eed0dc7/screenshots/v216-onb-s1-390.png), [10-onboarding-start.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/10-onboarding-start.png)): Polished mascot presentation, *but* omits Target Title and Target Date completely.
- **Offline Bobo** ([v216-bobo-offline-390.png](file:///C:/Users/niyon/.gemini/antigravity/brain/f383b7b2-f3c5-4b36-a897-1c7d5eed0dc7/screenshots/v216-bobo-offline-390.png)): Genuinely works offline with zero cost and instant response.
- **Share Cards** ([v217-share-sheet-390.png](file:///C:/Users/niyon/.gemini/antigravity/brain/f383b7b2-f3c5-4b36-a897-1c7d5eed0dc7/screenshots/v217-share-sheet-390.png), [09-share-cards.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/09-share-cards.png)): Three genuinely distinct styles (`Ring`, `Glass`, `Editorial`), profile-picture toggle, and single-message combined Web Share. Strongest execution in v2.17.
- **Public SEO / Brand Files:**
  - [index.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/index.html) & [about.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/about.html) headline: *"AI Habit Tracker, Daily Planner & Workout PWA"*, advertise *"limited, clearly labelled sponsored content"*, and include zero mention of the founder story.
  - [brand.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/brand.html) still reads `Boringo V2.16` and lists `worried.svg` (*"Quiet day"*) and `sad.svg` (*"Restart"*).
  - [manifest.webmanifest](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/manifest.webmanifest) lists a `Gym` shortcut and `screenshots/gym.jpg`.
  - [llms.txt](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/llms.txt) frames Boringo around workouts & AI execution rather than meaningful commitments.
  - [ads.txt](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/ads.txt) & [store.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/store.js) ship active AdSense (`ca-pub-2018487631294775`) and static client-side Gumroad unlock code (`ea976dba...`).

---

## 8. Keep / Improve / Simplify / Merge / Move / Remove / Postpone Table

Uses all **7 decision categories** with all **6 required explanations** for every major page, feature, component, and integration. **Zero user data is deleted** — any archived/removed UI feature retains its stored records safely.

| Page / Feature / Component | 1. What Exists Today `[VERIFIED FINDING]` | 2. Problem Created or Solved | 3. Decision | 4. Why This Makes Sense | 5. Target UX | 6. Data / Records to Preserve |
|---|---|---|---|---|---|---|
| **Onboarding** (`onboarding.js`) | 4-screen mascot flow; asks Focus → Motivator → 1 task → Auth/Guest. **No Target or Date.** | Solves cold-start polish, *creates* empty Today state (`Add a target date`). | **IMPROVE** | A user cannot commit to a target that onboarding never asked for. | 5 crisp steps (~60–90s): Story → Target + Date → Why/Motivator → 1 small action → Practice tick + Guest/Sync. | Preserve `bc_onb`, existing guest/auth handoff, and saved motivator/task records. |
| **Today Watch Face & Focus** (`today.js`) | Live analog watch, `Share streak` above stats, 3 small stat boxes (`Streak`, `Week`, `Launch Goal`), Next card with `3 left`. | Strong brand signature, *but* wrong visual hierarchy and broken `tday` counts. | **SIMPLIFY** | Core daily screen must answer *What? Why? When? Next action?* in <3 seconds. | Top: Target + countdown + calm dedication line. Center: compact watch/ring + single **Next Action** tick. Bottom: remaining 1–4 actions today. | Preserve watch state, daily completion counts, target date, and rest-day logic. |
| **Tasks** (`tasks.js`) | Standalone top-level tab (`Day` / `Month` / `All tasks`) polluted by `tday` (`0/3`, `3/3`). | Core action management, *but* duplicates Today/Roadmap and creates 5-app sprawl. | **MERGE** (into `Plan`) | Users think in *"my plan toward this goal"*, not separate `Tasks` vs `Roadmap` silos. | Merged under **`Plan`** tab: Target Milestones at top, scheduled/recurring Daily Actions below, optional quick side-errand toggle. | Preserve 100% of task records, schedules, recurrence rules, and deadlines. |
| **Motivators & Dedication** (`tasks.js`, `today.js`, `settings.js`) | `tday` keyed by `taskId\|personId` — forces `N` checkboxes for `N` motivators. | **Core brand differentiator** — currently ruined by multiplication friction. | **IMPROVE** | 1 real action must equal 1 tick. Emotional meaning should motivate, not add chores. | Private, flexible motivators linked as **dedication tags** (`motivatorIds[]`) on Targets/Tasks; 1 tap credits all linked motivators. | Migrate `tday` safely: if *any* motivator was ticked on a date, mark action done; keep all motivator labels. |
| **Countdown & Target Dates** (`today.js`) | Single buried prompt (`Add a target date`) / tiny 1/3 stat box. | Should be the emotional spine; currently invisible on arrival. | **IMPROVE** | Visible shrinking horizon creates calm urgency (Make it Obvious). | Elevated Target Header across `Today` and `Plan` showing title, `X days left`, and calm pacing indicator. | Preserve existing target title/date fields in `store.js` & synced `settings`. |
| **Roadmap** (`roadmap.js`) | Standalone 5th tab with visual stops; **clipped `Next` pill + Bobo overlap on mobile** ([08-roadmap-goals.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/08-roadmap-goals.png)). | Helpful milestone breakdown, *poor* standalone tab and broken mobile layout. | **MERGE** (into `Plan`) | Milestones belong directly inside the goal plan, not on a lonely zoom-canvas map. | Clean vertical milestone list (zero zoom canvas clipping!) inside **`Plan`**, linked directly to active Target dates & tasks. | Preserve existing roadmap stops/titles/status in `store.js` and map them cleanly to milestones. |
| **Gym / Exercises / Anatomy** (`gym.js`, `body-front`/`back`) | 4 sub-tabs (`Workout`, `Body`, `Month`, `Stats`) + sculpted anatomy graphic (`33 KB`). | Serves founder's personal workouts; **severely fractures** commercial brand identity into a gym app. | **REMOVE** (from core nav)* | Boringo must not compete against Hevy/Strong or confuse non-gym users. *Option to keep archived — see Founder Decision #1.* | Remove from primary nav, manifest shortcuts, and store screenshots. Users tracking fitness simply add *"Do 5 push-ups"* or *"Run 20 min"* as a normal commitment action. | **Do NOT delete data.** Keep existing D1/local workout history intact & exportable in Settings JSON backup. |
| **Progress & Streaks** (`progress.js`, `charts.js`) | 3 sub-tabs (`Month`, `Motivators`, `6 months`) with clean visuals & "Never miss twice". | Strong visual retention proof; slightly detached from Target pacing. | **SIMPLIFY** | Users want *"Am I on pace for my deadline?"* before raw 6-month grid inspection. | Single cohesive **`Progress`** tab: Target pacing → Consistency streak & recovery → Motivator dedication summary → Earned Share button. | Preserve full historical completion runs (`runs`), streaks, and 6-month history. |
| **Social Sharing & `/s/:slug`** (`shell.js`, `_worker.js`) | 3 distinct styles (`Ring`, `Glass`, `Editorial`), profile-pic toggle, single-message Web Share, `/s/:slug`. | Best-executed feature in v2.17; creates authentic organic word-of-mouth loop. | **KEEP** | Earned milestone cards reinforce user pride and invite friends organically without ad spend. | Keep inside **`Progress`**, milestone celebration moments, and `Settings → Sharing`. Remove premature top CTA above Today's core goal. | Preserve `public_shares`, `referrals`, share preferences, and `/s/:slug` routing. |
| **Bobo AI — Offline Engine** (`bobo.js`) | Instant local intent layer (`Hi`, add/complete/list tasks, offline fallback). | Solves real offline reliability with **\$0** marginal AI cost. | **KEEP** | Makes Boringo feel dependable on commutes, flights, and weak connections. | Keep instant floating companion + clean action receipts; zero scary API errors. | Preserve local action schemas and Undo receipts. |
| **Bobo AI — Cloud / Multimodal** (`bobo-panel.js`, `_worker.js`) | Full multi-LLM chatbot (`40/day` free, `maxOutputTokens: 8192`, web search, voice, Snap & Plan). | Helpful for goal breakdown, *dangerous* as uncapped generic chatbot (cost + identity blur). | **SIMPLIFY** | Boringo should not pretend to be ChatGPT. Keep Bobo tightly focused on commitment execution. | Focused action menus: *Break down my target*, *Adjust today*, *Recover missed day*, *Quick add*. Lower output-token ceiling & meter cloud usage. | Preserve `bobo_convs`, `bobo_msgs`, `bobo_actions`, and `bobo_usage` tables. |
| **Notifications & Reminders** (`_worker.js`, `boringo-timer-worker.js`) | Independent Web Push + optional Telegram alerts. | Critical retention lever; iOS PWA requires manual Home Screen install. | **KEEP** (refine copy) | Calm, contextual reminders bring users back at the right moment (Never shame). | Morning anchor + optional evening close-out + gentle next-day restart notice. Contextual prompt only when enabled. | Preserve `push_subs`, `scheduled_pushes`, reminder times, and timezone. |
| **Telegram Bot (`@boringo1bot`)** (`_worker.js`) | Optional 40-command bot + deep-link connection. | Power-user delight for niche users; high maintenance cost; irrelevant to many users. | **MOVE** (freeze & tuck) | Keep working for existing fans, stop investing engineering time in bot command expansion. | Move under `Settings → Account & Sync → Optional Telegram`, clearly secondary to Google/Email & Web Push. | Preserve Telegram user linkage & canonical account mapping. |
| **Guest / Google / Email Sync** (`store.js`, `_worker.js`) | Guest-first local storage → seamless canonical sync via Google, Email/PW, or Telegram. | Removes Day-0 signup friction while preserving cross-device trust. | **KEEP** | Essential reliability — never paywall or degrade user ownership of their data. | Keep silent background sync (no noisy sync banners) with clear Google/Email primary controls. | Preserve `users`, `sessions`, `profiles`, `settings`, `items`, `runs`. |
| **Settings (10 Tiles)** (`settings.js`) | 10 separate tiles (`Account`, `Telegram`, `Motivators`, `Reminders`, `Rest days`, `Profile`, `Appearance`, `Backup & privacy`, `Share & privacy`, `About`). | Feels like an admin panel; slows orientation. | **SIMPLIFY** | Everyday users need clarity, not 10 boxes. | Consolidate to **4 clean groups**: *(1) Account & Sync, (2) Reminders & Rhythm, (3) Sharing & Appearance, (4) Data & About* (+ inline Motivators editor link). | Preserve every underlying preference and JSON backup/delete-account capability. |
| **Brand Stage Icons (`worried.svg`, `sad.svg`)** (`brand.html`) | 6 stage SVGs: `calm`, `happy`, `fire`, `legend` + `worried` (*Quiet day*) + `sad` (*Restart*). | Positive stages build warmth; `worried`/`sad` risk feeling guilt-driven. | **IMPROVE** (review/retire) | Conflicts subtly with the no-guilt, no-shame philosophy. | Keep `calm`, `happy`, `fire`, `legend`; replace `worried`/`sad` with neutral encouraging *"Pause / Fresh Start"* expression. | Keep SVG filenames safely mapped so no broken image links occur. |
| **AdSense & Ad Tables** (`ads.txt`, `index.html`, `store.js`, `_worker.js`) | Loads `adsbygoogle.js` (`ca-pub-2018487631294775`), `ads.txt`, `ad_campaigns`, `ad_metrics`. | Destroys premium feel and trust for negligible revenue. | **REMOVE** | Ads directly sabotage perceived value and contradict the calm, distraction-free promise. | Completely ad-free interface across all screens. | Archive/drop unused ad slots cleanly after approval (preserve audit logs only if needed). |
| **Hardcoded Gumroad `$4.99` Codes** (`store.js`) | Static client-side unlock codes (`ea976dba...`) + `gumroad.com/l/boringo?wanted=true`. | Insecure (readable in DevTools) and cannot sustain recurring product/AI costs. | **REMOVE** | Placeholder hobby billing must be stripped before public commercial launch. | Zero billing/paywall UI until Phase 1 validation proves retention & WTP. | Preserve flag cleanly in case any real legacy buyer needs manual grandfathering. |
| **Legacy SEO / Copy (`index.html`, `about.html`, `llms.txt`, `manifest.webmanifest`)** | Pitches *"AI Habit Tracker, Daily Planner & Workout PWA"*, sponsors, and `Gym` shortcut. | Actively attracts the wrong expectations and hides the real founder story. | **IMPROVE** | Store/search visitors must understand the real commitment product immediately. | Rewrite around the Founder Story & core meaningful-commitment loop (after blueprint approval). | Preserve canonical URLs, `privacy.html`, `terms.html`, and valid SEO schema structure. |
| **`icons/splash/` Bloat** (`12` PNGs) | Uncompressed PNGs `193.3 KB`–`850.5 KB` (`~6.2 MB` of `7.35 MB` `icons/`). | Slows uploads/deploys and cold iOS launch fetches. | **IMPROVE** | Easy performance hygiene with zero UX trade-off. | Compress/optimize PNGs (lossy/quantized PNG or prune obsolete device sizes) while keeping crisp launch visuals. | Keep required active Apple startup media entries matched cleanly. |
| **Legacy `reservations` D1 Tables** (`_worker.js`) | `reservations` & `reservation_events` exist in D1 schema. | Potential unused legacy schema clutter. | **POSTPONE** (audit first) | Never drop DB tables without verifying whether active rows/workers reference them. | Inspect usage before touching; exclude from new product scope. | Keep untouched until dedicated DB audit confirms zero references. |
| **Future Pro / Billing / Widgets / Native App / Partner Link** | Not built (except placeholder Gumroad). | Real commercial upside *after* core loop proves retention. | **POSTPONE** | Building monetization or native apps before PMF wastes months. | Documented in Phases 5–6+ & Section 17; zero code now. | N/A |

---

## 9. Recommended Information Architecture (Before & After)

### Before vs. After Structure

```text
BEFORE (v2.17 — 6 Top-Level Tabs + Heavy Sub-Navigation)
├── Today       (Watch face, Share CTA, 3 cramped stats, Next task w/ 3-tick bug, Ads)
├── Tasks       (Day | Month | All tasks — duplicate 0/3 & 3/3 pills)
├── Gym         (Workout | Body anatomy | Month | Stats)
├── Progress    (Month | Motivators | 6 months, Ads)
├── Roadmap     (Zoom canvas — clipped Next pill, Bobo overlaps controls)
└── Settings    (10 separate tiles: Account, Telegram, Motivators, Reminders,
                 Rest days, Profile, Appearance, Backup, Share, About)
+ Floating Bobo (general chatbot + Snap & Plan + Voice + Search)
+ 40-command Telegram Bot

AFTER (Proposed Core — 4 Calm Top-Level Tabs + Contextual Sheets)
├── Today       (Active Target + Days left + Why line + Watch/Ring + Today's 1–5 actions)
├── Plan        (Target Editor + Milestone Path [merged Roadmap] + Scheduled Actions [merged Tasks])
├── Progress    (Deadline Pace + Consistency Rhythm & Recovery + Motivator Summary + Earned Share)
└── Settings    (4 clean groups: Account & Sync · Reminders & Rhythm · Sharing & Theme · Data & About)
+ Contextual Bobo Sheet   (Commitment-focused helper + instant offline local actions)
+ Contextual Share Sheet  (Earned milestone card: Ring / Glass / Editorial + /s/:slug)
```

### Answers to the 6 Key IA Questions
1. **How many main navigation destinations are genuinely necessary?** **4** (`Today`, `Plan`, `Progress`, `Settings`). Anything more forces users to memorize where things live.
2. **What belongs on the main screen (`Today`)?** Only what drives today's follow-through: active Target, days remaining, personal "why" line, compact watch/progress ring, next action highlight, and today's remaining committed actions.
3. **What belongs inside `Plan`?** Everything future-looking: editing the Target/deadline, linked Milestones (clean vertical list replacing the clipped Roadmap canvas), recurring/scheduled actions, and optional *"Break down with Bobo"*.
4. **What belongs inside `Progress`?** Proof and reflection: pacing toward the target date, consistency rhythm & *"Never miss twice"* recovery stats, motivator dedication summary (which reasons you've been showing up for), and the primary **Share progress** button.
5. **What belongs in `Settings`?** 4 groups only — Account & Sync (Google/Email/optional Telegram), Reminders & Rhythm (morning/evening/rest days), Sharing & Appearance (theme/font size/default share card/privacy), Data & About (JSON backup, founder note, privacy, terms, delete account).
6. **Which features are contextual rather than permanent nav items?** **Bobo** (floating trigger only), **Share Card** (earned milestones + `Progress` + `Settings`), **Recovery prompt** (shown only after a missed day), **Target completion celebration** (shown when deadline/target completes), **Device permissions** (requested only at point of use).

---

## 10. Proposed Onboarding Experience (~60–90 Seconds)

**Goal:** A brand-new user understands Boringo's heart, creates **one real dated commitment**, ties it to **one personal reason**, feels **one satisfying tick**, and lands on a *populated* `Today` screen — without forced account creation.

### 5-Step Flow

```text
[1. Welcome]            [2. Your Target]         [3. Why It Matters]      [4. First Small Step]    [5. Practice & Enter]
┌──────────────────┐    ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  [Boringo Icon]  │    │  ‹   ━━━○○○      │     │  ‹   ━━━━○○      │     │  ‹   ━━━━━○      │     │  ‹   ━━━━━━      │
│                  │    │                  │     │                  │     │                  │     │                  │
│  Show up for     │    │  What are you    │     │  Who or what is  │     │  Pick one small  │     │  Try your first  │
│  what matters.   │    │  working toward? │     │  this for?       │     │  action today.   │     │  tick.           │
│                  │    │                  │     │                  │     │                  │     │                  │
│  Turn goals into │    │ [Pass my exam  ] │     │ ( My future )    │     │ [ Read 2 pages ] │     │  ┌────────────┐  │
│  daily action —  │    │                  │     │ ( Family    )    │     │ [ 5 push-ups   ] │     │  │ [✓] Done!  │  │
│  tied to your    │    │ Target date:     │     │ ( A promise )    │     │ [ 15 min focus ] │     │  │ For: Family│  │
│  real reasons.   │    │ [30d][60d][90d]  │     │ ( + Custom  )    │     │ [ Write own... ] │     │  └────────────┘  │
│                  │    │ [ Pick date... ] │     │                  │     │                  │     │  Guest mode on.  │
│ [ Get started ]  │    │ [   Continue   ] │     │ [   Continue   ] │     │ [   Continue   ] │     │ [ Open Today ]   │
│  I have account  │    │                  │     │ Skip for now     │     │                  │     │ Save with Google │
└──────────────────┘    └──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

### Key UX Rules & States
- **Copy rule:** Use symbolic, privacy-safe motivator suggestions (`My future`, `Family`, `A promise`, `My health`, `+ Your own`) — never force real people's names or emails.
- **Skip / Empty handling:** Step 3 (`Why`) can be skipped quietly (falls back gracefully to *"My commitment"*); Step 2 requires only a short title + date (preset chips make it 2 taps).
- **Offline state:** Works 100% offline in Guest mode; syncs automatically once signed in online.
- **Returning user (`I have an account`):** Opens straight to clean Google / Email / optional Telegram login without forcing onboarding again.

---

## 11. Proposed Today Experience

### Top-to-Bottom Hierarchy (Mobile-First)

```text
┌──────────────────────────────────────┐
│ [=] Boringo              [🔔] [◐]    │  1. Quiet utility bar (no clutter)
├──────────────────────────────────────┤
│                                      │
│  PASS MY EXAM              42 DAYS   │  2. THE TARGET SPINE (always visible)
│  Showing up for Family     LEFT      │     Title + Why + calm countdown
│  ▓▓▓▓▓▓▓▓▓░░░░░░░  On pace           │
│                                      │
├──────────────────────────────────────┤
│                                      │
│            (  watch face  )          │  3. COMPACT SIGNATURE WATCH / RING
│              2 / 3 today             │     Single unified count (NO 6/12!)
│                                      │
├──────────────────────────────────────┤
│  NEXT ACTION                         │
│  ┌────────────────────────────────┐  │  4. PRIMARY FOCUS CARD
│  │ [ ] Read Chapter 4 notes       │  │     One clear action, one tap to tick
│  │     25 min · For Family        │  │     (Optional "Shrink it" when tired)
│  └────────────────────────────────┘  │
│                                      │
│  ALSO TODAY (2)                      │  5. REMAINING ACTIONS (clean list)
│  [✓] 20 practice questions   · 20m   │
│  [ ] Review flashcards       · 10m   │
│                                      │
│  [ + Add today's action ]      (B)   │  6. Quick add + subtle Bobo bubble
├──────────────────────────────────────┤
│  [Today]  [Plan]  [Progress] [Set.]  │  7. Clean 4-tab bar (desktop: sidebar)
└──────────────────────────────────────┘
```

### What Explicitly Left `Today` (and Why)
- **Removed:** Google AdSense slots (broke trust and calm).
- **Removed:** `Share streak` pill sitting *above* the core metrics (moved to `Progress` + earned milestone pop-ins).
- **Removed:** `25 min each · 3 left` / `6/12` duplicate motivator bars (replaced with clean `2 / 3 today`).
- **Removed:** Three cramped 1/3 stat tiles (`Streak`, `Week`, `Launch Goal`) — Target countdown gets hero breathing room; streak/week live cleanly in the ring subtitle and `Progress`.
- **Desktop (`>=1024px`):** Persistent slim left sidebar (`Today`, `Plan`, `Progress`, `Settings`), 2-column content canvas: Target Spine + Watch Ring on left, Next Action + Remaining Today list on right. Zero stretched mobile cards.

---

## 12. Proposed Plan & Progress Experiences

### `Plan` (Merging `Tasks` + `Roadmap` Cleanly)

```text
┌──────────────────────────────────────┐
│ Plan                      [ Edit ]   │
├──────────────────────────────────────┤
│ TARGET CARD                          │
│ Pass my exam · 42 days left          │  Active Target + deadline + "why"
│ For: Family · "Finish before June"   │  (1-tap edit or archive when done)
├──────────────────────────────────────┤
│ MILESTONES  (from simplified Roadmap)│  Clean vertical list — NO zoom canvas,
│  ● Done   Core syllabus read         │  NO clipped pills, NO Bobo overlap!
│  ◉ Now    Practice exams 1–4         │
│  ○ Next   Timed mock finals          │
│  [ + Add milestone ] [ Ask Bobo ]    │  Optional capped AI breakdown
├──────────────────────────────────────┤
│ RECURRING & SCHEDULED ACTIONS        │
│  [Daily]   Read 20 pages    · Family │  1 action = 1 tick, tags shown quietly
│  [Mon–Fri] 20 practice Qs   · Future │
│  [ + Add action ]                    │
└──────────────────────────────────────┘
```

### `Progress` (Meaning + Pacing + Earned Sharing)

```text
┌──────────────────────────────────────┐
│ Progress              [ Share Card ] │  Single primary Share trigger
├──────────────────────────────────────┤
│ PACE TOWARD TARGET                   │
│  42 days left · 5 of 6 days this wk  │  Calm "On pace" / "1 day behind"
│  ▓▓▓▓▓▓▓▓▓░░░░░░░  Steady            │  (Never flashing red panic)
├──────────────────────────────────────┤
│ CONSISTENCY & RECOVERY               │
│  [ 28 days ]  [ 92% ]  [ 0 missed ]  │  Clean rhythm metrics
│  Compact month calendar dots         │  (1 visual glance, no cluttered charts)
├──────────────────────────────────────┤
│ WHO YOU SHOWED UP FOR                │  Emotional payoff!
│  Family           18 actions         │  Connects effort back to meaning
│  My future        14 actions         │
│  A promise         9 actions         │
├──────────────────────────────────────┤
│ WEEKLY CHECK-IN (30 sec, collapsed)  │  "What helped this week?"
│  [ Reflect on this week → ]          │
└──────────────────────────────────────┘
```

---

## 13. Bobo's Appropriate Role & Supporting Features Evaluation

### The Litmus Test for Every Supporting Feature
> **Does this meaningfully strengthen the central commitment experience (Meaning → Target → Action → Tick → Progress → Recovery)?**

| Supporting Feature | Verdict | Role Inside Boringo `[STRATEGIC RECOMMENDATION]` | Cost / Complexity Risk |
|---|---|---|---|
| **Bobo — Offline Local Engine** ([bobo.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/bobo.js)) | **KEEP** | Instant zero-cost greetings, add/complete/list tasks, status checks, Undo receipts — works offline everywhere. | **\$0 marginal cost**; low maintenance. |
| **Bobo — Goal-to-Action Breakdown** | **IMPROVE & FOCUS** | Best cloud AI feature: *"Break down my target into 3 milestones and 3 small daily actions."* Structured JSON output, user confirms before saving. | Moderate — must cap token output (`512–1024`, not `8192`) & calls per user. |
| **Bobo — Adjust / Recover / Reflect** | **KEEP (guided)** | Quick chips inside Bobo sheet: *"Too busy today — shrink my list"*, *"I missed yesterday — help me restart"*, *"How am I pacing?"* | Low when scoped to user's own D1 records. |
| **Bobo — Open-Ended General Chatbot / Web Search / Snap & Plan** | **SIMPLIFY / CAP** | Demote from headline product promise. Boringo cannot compete with ChatGPT/Gemini as a general chatbot, and `40/day` free cloud calls exhaust the global cap (`95` Groq / `200` Grok / `400` Gemini) with ~18 active users! | **High cost/outage risk** without strict metering & lower token limits. |
| **Notifications & Reminders** | **KEEP (refine)** | Calm morning anchor + optional evening check-in + gentle restart prompt after a miss. Never nag, never shame. | Medium — **iOS Web Push requires Home Screen install** until wrapped natively. |
| **Social Sharing & `/s/:slug`** | **KEEP** | Earned milestone proof (`Ring`, `Glass`, `Editorial`) with single-message Web Share. Natural, non-desperate organic loop. | Very low cost; high upside. |
| **Telegram Bot (`@boringo1bot`)** | **MOVE & FREEZE** | Optional channel for users who love Telegram. Stop expanding the 40-command menu; keep core linking + reminders working cleanly. | Medium ongoing webhook/token maintenance. |
| **Analytics / Charts** | **SIMPLIFY** | Keep concise pacing + month dot grid + motivator totals. Avoid clinical multi-axis charts (Habitify owns that niche). | Low. |
| **Gym / Anatomy Tracker** | **REMOVE from core** *(archive data)* | Users pursuing fitness targets log simple committed actions (*"5 push-ups"*, *"30-min walk"*) inside Boringo — without turning Boringo into a bodybuilding logger. | High distraction cost; zero synergy with core positioning. |

---

## 14. Brand & Visual Identity Direction

### Current Design Tokens Audited `[VERIFIED FINDING]`
From [styles.css](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/styles.css) and [brand.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/brand.html):
- **Display Font:** `Fraunces` (variable 100–900 serif — warm, editorial, unmistakable).
- **UI Font:** `Manrope` (variable 200–800 sans — clean, legible at mobile sizes).
- **Dark Theme (Primary Brand Hero):** `--bg: #0A0B0A` (Pitch Obsidian), `--ink: #F4F6F0` (Mist), `--ink2: #C2C9BD`, `--mu: #8C9587`, `--sf: rgba(20,23,19,.86)`, `--rim: rgba(244,246,240,.12)`, `--ac: #D6FF00` (Acid Lime), `--sec2: #4CE062` (Tick Mint), `--ok: #5CE67F`, `--warn: #E8C95A`, `--bad: #FF8F82`.
- **Light Theme (Equal-Quality Companion):** `--bg: #F4F6F0` (Warm Alabaster), `--ink: #0A0B0A`, `--ink2: #363C32`, `--mu: #5B6355`, `--pri2: #3B5800` (Deep Olive — critical for readable lime-family text on light!), `--sf: rgba(255,255,255,.88)`, `--ok: #178A47`, `--warn: #9E6B0C`, `--bad: #C43B2B`.
- **Surface Language:** `--blur: saturate(190%) blur(24px)`, `--r: 20px`, `--r2: 13px`.

### Preserve / Improve / Retire

| Element | Action | Reasoning |
|---|---|---|
| **Obsidian `#0A0B0A` + Acid Lime `#D6FF00` + Mist `#F4F6F0` + Deep Olive `#3B5800`** | **PRESERVE** | Distinctly adult, athletic, focused — stands out instantly from blue/purple SaaS clones and pastel wellness apps. |
| **`Fraunces` + `Manrope` pairing** | **PRESERVE** | Gives Boringo rare magazine-grade warmth and seriousness. |
| **Analog Watch Face on `Today`** | **PRESERVE (tighten scale)** | Iconic visual signature when sized cleanly so the Next Action stays visible above the fold. |
| **Restrained Liquid Glass (`--sf`, `--rim`, `--blur`)** | **IMPROVE (reduce nesting)** | Keep glass on nav bar, floating Bobo, modals, and hero card only. Avoid stacking glass-on-glass inside nested cards. |
| **Typography & Readability** | **IMPROVE** | Audit minimum readable sizes (`>=13px` body metadata, strong contrast for `--mu` on both dark and light surfaces, especially light-mode olive `#3B5800` vs `#D6FF00`). |
| **Motion & Tactile Feedback** | **IMPROVE** | Quick 180–280ms spring tick + subtle ripple + dedication pulse; honor `prefers-reduced-motion`; keep animations off the critical interaction path. |
| **`icons/splash/` (`12` PNGs, `~6.2 MB`)** | **IMPROVE** | Optimize/compress PNGs while keeping crisp startup rendering. |
| **Mascot Stages (`calm`, `happy`, `fire`, `legend`)** | **PRESERVE** | Clean visual continuity across onboarding, ticks, and icons. |
| **Mascot Stages (`worried.svg`, `sad.svg`)** | **RETIRE / SOFTEN** | Guilt-adjacent faces contradict the compassionate *"Never miss twice"* recovery promise. Swap for a neutral *"Fresh start"* look. |
| **Stale `V2.16` copy in `brand.html`** | **RETIRE** | Update when Phase 3/6 ships so brand docs match the live product. |
| **AdSense boxes & Gym anatomy aesthetics** | **RETIRE** | Visually cheapens the interface and fragments brand recognition. |

### Mobile-First Layout Discipline
- Respect `viewport-fit=cover`, safe-area insets, and `100dvh`.
- Primary CTA & tick target reachable within the lower thumb zone (`>=48px` tap target).
- Target + Days Left + Next Action visible on a **390×844** mobile screen **without scrolling**.
- Zero horizontal clipping (fix the exact `Next...` clip seen on `08-roadmap-goals.png`) and zero floating Bobo overlap over interactive controls.

---

## 15. Screen-by-Screen Redesign Specification

| Screen | Mobile Layout (`390px`) | Desktop Layout (`>=1024px`) | Core Interaction | Empty State | Offline State |
|---|---|---|---|---|---|
| **Onboarding** | Single calm column, mascot top third, bottom thumb-zone button, progress bar top | Centered split composition (headline/mascot left, crisp interactive card right) | Title + date presets + symbolic motivator + 1st tick | Sample 1-tap suggestions (*Read 2 pages*, *5 push-ups*, *15-min focus*) | Fully functional in Guest mode |
| **Today** | Target Spine → compact Watch Ring → Next Action card → Remaining 1–4 actions | Slim left sidebar + 2-column: Target/Ring left, Action Queue right | 1-tap tick (`1 action = 1 tick`) + optional *"Shrink it"* / *"Move to tomorrow"* | Friendly prompt: *"Add one small step for today."* | Instant local state; silent background sync |
| **Plan** | Active Target card → vertical Milestones list → Recurring/Scheduled actions | Target + Milestones column left, Scheduled Actions column right | Add/reorder milestone, edit Target date, optional *"Break down with Bobo"* | *"Add 2–3 checkpoints between today and [date]."* | Local edits work; cloud AI button notes offline gracefully |
| **Progress** | Pace bar → Rhythm stats + month dots → *"Who you showed up for"* → Share button | Pacing + Calendar left, Motivators + Weekly Check-in right | Tap `Share Card` → single-message sheet; tap weekly reflection | *"Your first completed day starts your record here."* | Full local history renders instantly |
| **Settings** | 4 clean grouped rows (`Account & Sync`, `Reminders & Rhythm`, `Sharing & Theme`, `Data & About`) | Narrow centered max-width (`720px`) grouped list | Google/Email primary, Telegram tucked as optional, clean JSON backup & delete | Sensible defaults pre-selected | Theme, profile, local backup still accessible |
| **Bobo Sheet** | Bottom glass sheet with 3 quick commitment chips + text/voice input | Slim right-side drawer; tap outside collapses | Local instant actions + Undo receipt + capped cloud goal breakdown | 3 contextual chips tailored to active Target | Local engine replies naturally; zero technical error messages |
| **Share Sheet** | Card dominates viewport (80% focus), `Ring`/`Glass`/`Editorial` switcher, `Photo ON/OFF`, 1 Share button | Centered modal with live preview + export/share controls | Combined image + text/link share via Web Share API | Falls back to Boringo mark when no photo | Renders client-side canvas even offline |
| **Public `/s/:slug` Landing** | Clean card preview showing user's public progress + single CTA (`Start your own countdown`) | Centered dark Obsidian showcase card | Deep-links into onboarding while preserving referral slug | Friendly fallback to Boringo homepage if link disabled | Standard web route |

---

## 16. Market Positioning, Messaging & Store Assets Strategy

### Evaluating the 4 Starting Messaging Hypotheses

| Messaging Hypothesis | Clarity (What is it?) | Emotional Pull | Differentiation | Best Role |
|---|---|---|---|---|
| **1. "Show up for what matters."** | Medium–High | **Very High** | High | **Primary Headline Candidate** — human, memorable, universal across domains. |
| **2. "Turn meaningful goals into consistent action."** | Very High | Medium | Medium | **Best Supporting Subhead** — explains concretely what the app does. |
| **3. "Whatever you're working toward, keep showing up."** | Medium | High | Medium–High | Strong narrative line for About/founder story & social video closes. |
| **4. "Your goals deserve more than motivation."** | Low–Medium (teases problem) | High | High | Sharp hook for social ads/landing scroll sections (paired with concrete subhead). |

**`[STRATEGIC RECOMMENDATION]` Recommended Working Hero Stack (test in validation):**
- **Headline:** *"Show up for what matters."*
- **Subhead:** *"Turn meaningful goals into consistent action — set a target, connect the reasons behind it, and complete small steps every day."*
- **Primary CTA:** *"Start your commitment — free"*
- **Secondary link:** *"Read why I built Boringo"* (links straight to the authentic Founder Story on `about.html`)

### Value Equation Check (Applied Strategically)

| Lever | How Boringo Improves It (No Fake Hype) |
|---|---|
| **Dream Outcome** ↑ | Moves from *"track habits"* to *"actually follow through on the goal and promise that matters to you."* |
| **Perceived Likelihood** ↑ | Concrete target date + milestones + calm pacing + guilt-free recovery (*"one off day won't wipe you out"*). |
| **Time Delay** ↓ | Target + first task + satisfying practice tick happen inside 60–90 seconds of first open. |
| **Effort & Sacrifice** ↓ | 4 tabs, 1 action = 1 tick, offline-first, Guest-first (no mandatory signup wall), no noisy ads. |

### Honest Audit of Existing Marketing Pages & Store Assets `[VERIFIED FINDING]`

1. **Web SEO & Identity Files ([index.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/index.html), [about.html](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/about.html), [llms.txt](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/llms.txt), [manifest.webmanifest](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/manifest.webmanifest)):**
   - All four headline Boringo as an *"AI Habit Tracker, Daily Planner & Workout PWA"*, advertise *"sponsored content"*, and include `Gym` shortcuts/previews.
   - None feature the Founder Story or clearly explain the Target + Deadline + Motivator commitment loop.
2. **`store-assets/google-play/` (10 files, `1080×1920` RGB PNG):**
   - **COMPLIANCE VIOLATION:** Google Play allows **2 to 8 screenshots** per device category — shipping **10** exceeds the limit.
   - **MISSING REQUIRED ASSET:** No **`1024 × 500 px` Feature Graphic** (JPEG or 24-bit PNG, no alpha) exists in `store-assets/`.
   - **CONTENT DEFECT — [01-today-focus.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/01-today-focus.png):** Subhead says **`28-day streak`** while the phone UI shows **`29 days`**; headline uses generic hustle framing (*"Win your day before noon."*); UI publicly exposes the `3 left` / `6/12` motivator multiplication bug.
   - **CONTENT DEFECT — [02-tasks-daily-tick.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/02-tasks-daily-tick.png):** Publicly advertises the `3/3` / `0/3` duplicate-tick pills.
   - **POSITIONING DEFECT — [06-gym-workouts.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/06-gym-workouts.png):** Markets *"Home or gym. No excuses."* + anatomy map — directly contradicts the core brand.
   - **UI BUG EXPOSED — [08-roadmap-goals.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/google-play/08-roadmap-goals.png):** Shows the clipped `Next` button on the right edge and Bobo overlapping the `+`/`-` zoom controls.
3. **`store-assets/apple-app-store/` (10 files, `1320×2868` RGB PNG):** Valid flagship 6.9" size & count (1–10 allowed), **but inherits every content/bug defect above**. *(Note: if submitting iPad-native builds later, App Store Connect requires `2064 × 2752 px` for 13-inch iPad.)*
4. **`store-assets/microsoft-store/` (6 files, `1920×1080` RGB PNG):** Valid dimensions/format (`>=1366×768` PNG, max 50 MB), **but [04-gym-anatomy.png](file:///C:/Users/niyon/.gemini/antigravity/scratch/store-assets/microsoft-store/04-gym-anatomy.png) showcases the removed Gym/Anatomy feature** and the set carries outdated messaging/buggy `Tasks` screenshots.

### Official Current Store Specifications (Verified for Future Phase 6) `[VERIFIED FINDING]`
- **Google Play Console:** JPEG or 24-bit PNG (no alpha), 320–3840 px, max 2:1 ratio, max 8 MB, **2–8 screenshots** (`1080×1920` recommended, >=4 at 1080px+ for featuring), required **Feature Graphic `1024×500 px`**, App Icon **`512×512 px`** (32-bit PNG with alpha, max 1 MB).
- **Apple App Store Connect:** JPEG or flattened PNG (no alpha), **1–10 screenshots**; primary required iPhone sizes `1206×2622 px` / `1179×2556 px` OR `1320×2868 px` (6.9" flagship auto-scales down); iPad 13" `2064×2752 px` if supporting iPadOS.
- **Microsoft Store:** **PNG only**, max 50 MB, minimum 1 (4–8 recommended), desktop minimum `1366×768 px` (`1920×1080` or `3840×2160` supported), store logo typically `300×300 px` PNG.

### Future Replacement Screenshot Lineup (7 Cohesive Screens — DO NOT Generate Yet)
Generate **only after Phases 1–4 are approved and implemented** using real, bug-free screens across diverse universal goals (not just one workout/exam):
1. **Promise (`Today`, Dark):** *"Show up for what matters."* — Clean Target countdown + Watch Ring + 1-tap Next Action (1 action = 1 tick).
2. **Meaning (`Onboarding` / `Motivators`, Dark):** *"Tie every step to why it matters."* — Target + deadline + private motivators.
3. **Action (`Plan`, Light):** *"Turn big targets into doable steps."* — Clean vertical milestones + daily actions (zero clipping).
4. **Progress (`Progress`, Light):** *"See consistency build toward your date."* — On-pace bar + rhythm dots + *"Who you showed up for"*.
5. **Recovery (`Today` Recovery State, Dark):** *"Miss a day. Never miss twice."* — Calm non-guilt fresh start prompt.
6. **Bobo (`Bobo Sheet`, Light):** *"Break down goals. Works offline too."* — Realistic goal-to-action receipt.
7. **Share (`Share Sheet`, Dark):** *"Share progress worth being proud of."* — `Ring`, `Glass`, `Editorial` cards.
*(+ Required `1024×500` Google Play Feature Graphic & updated `manifest.webmanifest` previews.)*

---

## 17. Potential Monetisation Opportunities & Risks

> **Strict rule followed:** **No billing code, no invented pricing, no fabricated conversion/revenue forecasts.** Validate retention and real demand first.

### What Must Be Retired Now `[STRATEGIC RECOMMENDATION]`
- **Google AdSense (`ca-pub-2018487631294775`):** Cheapens a premium personal-commitment product, interrupts focus, and generates negligible value without massive scale.
- **Static Gumroad `$4.99` client-side code ([store.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/assets/store.js)):** Trivially bypassed in DevTools and structurally mismatched with recurring backend/AI costs.

### What Should Stay Permanently Free (Core Trust & Loop)
- Creating a meaningful Target + Deadline + Motivators.
- Daily action ticking & recovery (`Never miss twice`).
- Offline-first experience & local Bobo intent engine (`$0` marginal cost).
- Cross-device sync, data reliability, JSON backup export, and account deletion.
- Basic daily reminders & at least one polished Share Card (`Ring`).

### Candidate Future Paid Value Hypotheses `[HYPOTHESIS — NEEDS VALIDATION]`
*(Test which of these actually matter to retained users — do NOT assume all belong in a paid tier.)*
1. **Multiple simultaneous active Targets** (Free = 1 focused target; Paid = tracking 2+ parallel meaningful commitments).
2. **Structured AI Goal Breakdown & Coaching (strictly metered)** — e.g., capped monthly cloud allowances to protect gross margin.
3. **Custom reminder rhythms & weekly reflection history** (multi-week insight archives beyond current snapshot).
4. **Additional visual customization & share card styles** (`Glass`, `Editorial`, custom accent themes — `$0` marginal serving cost).
5. **Private read-only accountability link** (future option to share progress with 1 trusted person).

### Key Financial & AI Unit-Economics Risks `[VERIFIED FINDING]`
- **Uncapped cloud AI destroys margins:** [_worker.js](file:///C:/Users/niyon/.gemini/antigravity/scratch/boringo-upload%202.17/_worker.js) currently permits up to `40` messages/user/day (`1,200/month`) at `maxOutputTokens: 8192`, while global daily caps (`GROQ_DAILY=95`, `GROK_DAILY=200`, `GEMINI_DAILY=400`) run dry with ~18 active users.
- **No "unlimited AI" promises ever:** Any future paid or one-time plan must meter cloud AI strictly and lean on the `$0` local offline engine for routine interactions.
- **Pre-billing validation gate:** Do not integrate Stripe or store subscriptions until a real cohort of non-friend users demonstrates **(a)** Day-7 return without manual nudging, and **(b)** clear, unprompted or interview-verified interest in paying for one specific upgrade above.

---

## 18. Technical Dependencies & Risks

| Dependency / Risk | Evidence `[VERIFIED FINDING]` | Impact | Mitigation Before Launch |
|---|---|---|---|
| **Motivator data migration (`tday`)** | `tasks.js` / `today.js` key completions by `taskId\|personId`. | Risk of breaking historical streaks if rewritten carelessly. | Write idempotent migration: collapse any ticked `taskId\|*` for a given date into 1 completed action + keep motivator links intact. Back up D1/local state first. |
| **Safe Gym archiving** | `gym.js` (`33 KB`), `manifest.webmanifest` shortcuts, stored workout records. | Deleting records could upset existing personal users (including Kevin). | Hide/archive Gym from nav & marketing *without* dropping workout tables/data; keep exportable in JSON backup. |
| **AI Provider Quotas & Output Cost** | `_worker.js`: `BOBO_DAILY=40`, `maxOutputTokens=8192`, global caps `95`/`200`/`400`. | Sudden outages at tiny user counts or surprise bills if caps raised. | Route simple commands locally first (`bobo.js`); cap output tokens to `512–1024`; set per-user weekly/monthly cloud quotas cleanly. |
| **iOS PWA Web Push Limitation** | Web-only PWA (`boringo.pages.dev`). | Safari on iOS blocks Web Push unless manually added to Home Screen — hurts reminder-driven retention. | Clearly guide Home Screen install contextually when enabling reminders; evaluate Capacitor wrapper *only* after validation proves retention. |
| **Cloudflare Edge Dependencies** | Pages + `_worker.js` + D1 (`DB`) + `boringo-timer-worker.js`. | Single-operator complexity if cron/worker secrets drift. | Keep `boringo-timer` health documented; never expose API keys client-side. |
| **Asset Weight (`icons/splash/`)** | `12` uncompressed PNGs (`193.3 KB`–`850.5 KB`, `~6.2 MB`). | Slower deployments & cold iOS fetches. | Compress PNGs during Phase 3/4. |
| **Legacy DB Tables (`reservations`, `ad_*`)** | Present in `_worker.js` `CREATE TABLE` blocks. | Maintenance confusion / dead schema. | Audit references before dropping anything. |
| **Optional Telegram Bot Overhead** | 40-command webhook handler inside `_worker.js`. | Regression drag during refactors. | Freeze feature scope; keep smoke tests for linking/reminders only. |

---

## 19. Recommended Implementation Sequence (6 Controlled Phases)

Do **not** combine these into one uncontrolled rewrite. Each phase pauses for your review before advancing.

| Phase | Objective | Concrete Scope | Exit / Approval Gate | Explicitly Excluded |
|---|---|---|---|---|
| **Phase 1 — Product Clarity** *(Current)* | Lock purpose, audience philosophy, mechanism, and scope. | Review this blueprint, resolve Section 20 founder decisions, confirm final working tagline & Gym/Telegram handling. | **Kevin approves decisions #1–#7.** | Zero code, UI, or asset edits. |
| **Phase 2 — Experience Architecture** | Finalize navigation, flows, and data migration design. | Confirm 4-tab IA (`Today`, `Plan`, `Progress`, `Settings`), 5-step onboarding, `tday`→1-tick migration spec, and Bobo action scope. | Approved wireframe spec + safe migration plan. | Zero visual polish, zero billing, zero store assets. |
| **Phase 3 — Visual Redesign** | Refine identity & approved screens cleanly. | Update `styles.css` hierarchy/contrast tokens, remove nested card clutter, redesign `Today`, `Plan`, `Progress`, `Onboarding`, `Settings` (4 groups), retire guilt-leaning `worried`/`sad` SVGs, fix Roadmap clipping/overlap. | Side-by-side Dark & Light mobile + desktop review passes visual bar. | No store screenshot exports yet. |
| **Phase 4 — Functional Improvements** | Implement core fixes & remove dead complexity safely. | Target+Date onboarding, `tday` 1-action=1-tick migration, merge Tasks+Roadmap→`Plan`, hide/archive Gym safely, remove AdSense & static Gumroad codes, tighten AI token/rate limits, compress `icons/splash/`, add minimal privacy-safe event tracking (optional). | All existing user records migrate intact; zero regressions. | **No billing/Stripe/subscriptions yet.** |
| **Phase 5 — Quality Assurance** | Verify real reliability end-to-end. | Test mobile (`390px`) + desktop (`1280px`), dark/light/reduced-motion, offline local Bobo, Guest→Google/Email/Telegram sync, Web Push reminders, migration of pre-existing v2.17 data, Share Card combined export, accessibility contrast. | Full pass checklist verified in real browser. | No marketing launch until bugs hit zero. |
| **Phase 6 — Market Readiness** | Align public face & store presence. | Rewrite `index.html`, `about.html` (with Founder Story), `brand.html`, `llms.txt`, `manifest.webmanifest`. Generate compliant new screenshots (Google Play **≤8** + **`1024×500` Feature Graphic**, Apple App Store, Microsoft Store) using real bug-free Phase 5 screens. Run small cross-segment validation tests (zero invented claims). | Real beta users onboarding + measurable D1/D7 events. | No premature paid ads before retention signal. |

---

## 20. Questions & Assumptions Requiring Founder Decisions

Please review and reply with your answers to these **7 founder decisions** before we proceed to **Phase 2 / Phase 3**:

1. **`[FOUNDER DECISION REQUIRED]` Gym / Exercises & Anatomy (`gym.js`):**  
   *Options:* **(A — Recommended)** Remove from core navigation & marketing, archive stored data read-only / JSON-exportable; **(B)** Hide behind an opt-in experimental toggle in Settings (*"Show Workouts"* — still removed from store screenshots/marketing); **(C)** Keep Gym as a top-level tab (weakens brand clarity). Which do you choose?
2. **`[FOUNDER DECISION REQUIRED]` 4-Tab Navigation (`Today` / `Plan` / `Progress` / `Settings`):**  
   Do you approve merging **`Tasks` + `Roadmap`** into **`Plan`** and retiring the zoomable canvas map in favor of a clean, unclipped vertical milestone list?
3. **`[FOUNDER DECISION REQUIRED]` 1 Action = 1 Tick Rule (Motivator Migration):**  
   Do you confirm retiring the multi-person `tday` duplicate-tick mechanic so one task linked to 3 motivators requires **only 1 tick** (crediting all linked motivators), with safe migration of past history?
4. **`[FOUNDER DECISION REQUIRED]` Mascot Mood Icons (`worried.svg`, `sad.svg`):**  
   Do you want to retire/replace *"Quiet day"* (`worried.svg`) and *"Restart"* (`sad.svg`) with a calm, neutral *"Fresh start"* expression to stay strictly guilt-free?
5. **`[FOUNDER DECISION REQUIRED]` Removing AdSense & Static Gumroad Codes Now:**  
   Do you approve removing Google AdSense (`ca-pub-2018487631294775`), `ads.txt`, and the client-side static Gumroad unlock code from v2.17 in Phase 4 (holding off on real billing until validation)? *Also confirm whether any real external customer has already paid via Gumroad so we preserve their access.*
6. **`[FOUNDER DECISION REQUIRED]` Working Homepage Headline:**  
   Which direction feels truest to your voice as the founder:
   - **(A — Recommended)** *"Show up for what matters."* + *"Turn meaningful goals into consistent action."*
   - **(B)** *"Turn meaningful goals into consistent action."*
   - **(C)** *"Whatever you're working toward, keep showing up."*
   - **(D)** *"Your goals deserve more than motivation."*
7. **`[FOUNDER DECISION REQUIRED]` Telegram Bot Scope & First Validation Test Order:**  
   Do you approve **freezing** Telegram bot expansion (keeping linking + reminders working as an optional secondary integration) and running the initial validation test comparing **(1) career/certification learners** vs. **(2) university students** using the *same universal* Boringo product?

---

*End of Blueprint. No code, HTML, CSS, JS, database, or store asset files were modified. Waiting for Kevin's review and decisions.*
