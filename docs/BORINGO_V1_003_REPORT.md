# Boringo v1.003 — Calm Red Text Recovery & Ebook Library

**Build:** `1.003-708BC4` · **Date:** December 31, 2026 · **Repository:** `https://github.com/kelylo/Boringo`

---

## 1. Calm Red Text-Only Missed / Overdue Styling

Replaced the threatening red-tinted card backgrounds and borders with Boringo's standard calm liquid-glass surfaces while keeping **red text only** for fast scannability:

- **Today (`Needs recovery`):** `.t3-missed` now uses `border: 1px solid var(--ln)` and `background: var(--sf)` (no red gradient or border wash). Heading (`NEEDS RECOVERY`), `MISSED` / `OVERDUE` status text, and due date remain calm red (`var(--bad)`).
- **Plan:** `.p3-actrow.is-missed` and `.p3-fchip.miss:not(.on)` now use neutral row/chip surfaces with red text only.
- **In-App Alerts:** `.inapp-ntf.k-miss` uses the standard glass border (`var(--ln2)`) with a subtle neutral icon tile and red icon stroke only.

---

## 2. Ebook Library with Owner Upload & Per-Tier Access Control

Added a dedicated **`Library`** tab (`/library`) across sidebar navigation, mobile bottom tabs (5 balanced tabs), and PWA manifest shortcuts:

### How Storage Works
- **Works immediately with existing Cloudflare D1:** Uploaded ebooks are stored safely in `library_books` + chunked `library_chunks` (`360 KB` raw chunks per row, up to 25 MB/book). Tables are created automatically and idempotently on first request.
- **Automatic Cloudflare R2 Upgrade:** If you later bind an R2 bucket named **`BOOKS`** in Cloudflare Pages Settings → Bindings, uploads automatically switch to single-stream R2 (`PUT /api/admin/library/file/:id`, up to 100 MB/book).
- **Optional External HTTPS Links:** Supports linking directly to an external `https://` download URL per book.
- **Safe File Validation:** Strict allowlist (`.pdf`, `.epub`, `.mobi`, `.txt`, `.md`, `.zip`). Disallowed executables/HTML/scripts are rejected with `400`. Downloads enforce `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and `Cache-Control: private, no-store`.

### How to Upload Ebooks & Control Free / Pro / Premium Access
1. Open **`Library`** → tap **`Manage`** (or **`Settings → Ebook Library Admin`** / `/library?admin=1`).
2. Enter your Cloudflare **`ADMIN_SECRET`** (stored only in `sessionStorage` for that browser tab; tap **`Lock admin`** anytime to clear it).
3. Choose **Upload file** (`.pdf`, `.epub`, `.mobi`, `.txt`, `.md`, `.zip`) or **HTTPS link**, fill in title/author/category/description, and optionally add a cover image (auto-resized in-browser to compact JPEG).
4. Pick who can download using **Everyone**, **Pro & Premium**, **Premium only**, or individual **Free / Pro / Premium** checkboxes.
5. Toggle any book's access live at any time using the inline **Free / Pro / Premium** pills under **Manage Library**.

### API Endpoints (`_worker.js`)
- `GET /api/library` — Public catalog annotated with caller's resolved `tier` and `canDownload` (never leaks storage keys or external URLs).
- `GET /api/library/:id/download` — Server-enforced tier check (`403` `code: "tier"` if unauthorized); streams exact binary bytes from D1 chunks or R2 `BOOKS`, or returns `{ ok: true, redirectUrl, fileName }` for validated HTTPS links.
- `GET /api/admin/library` *(requires `x-admin-key`)* — Lists all ebooks (including drafts), active storage mode (`d1` / `r2`), and download counts.
- `POST /api/admin/library/book` *(requires `x-admin-key`)* — Creates/updates metadata and `allowedTiers`.
- `POST /api/admin/library/chunk` *(requires `x-admin-key`)* — Uploads base64 file chunk into `library_chunks`.
- `PUT /api/admin/library/file/:id` *(requires `x-admin-key`)* — Streams raw binary file to R2 when `BOOKS` is bound.
- `DELETE /api/admin/library/:id` *(requires `x-admin-key`)* — Deletes book metadata, chunks, and R2 object (if applicable).

---

## 3. Verified Test Results

- **Build (`source/build.mjs`):** `EXIT=0` (`Boringo 1.003-708BC4, assets 708BC4, 45 files in the offline shell`, includes `assets/library.js`).
- **Automated Static & Local D1 E2E Suite (`source/tests/v3-test.mjs`):** **46 / 46 passed (`EXIT=0`)**:
  - Neutral missed/overdue card surface CSS (red text only).
  - 5-tab navigation & 5 manifest shortcuts (zero gym/Telegram/Gumroad).
  - Full Library E2E: rejects missing admin key (`403`), blocks `.exe` (`400`), uploads multi-chunk PDF, Free user blocked from Pro book (`403`) & downloads Free book with exact bytes + `nosniff`, Pro downloads exact multi-chunk PDF, owner toggles Premium-only → Pro gets `403` & Premium gets `200`, delete → `404`.
  - All prior v1.002 checks preserved (tier limits, `allowPaidAi: false` without paid keys, `/api/cron` `403`/`200`, `1 action = 1 tick`).
- **Interactive Headless Chrome QA (`qa-v1003-chrome.mjs`, fresh profile, 390px & 1280px):** **9 / 9 passed (`EXIT=0`, 0 errors, 0 horizontal overflow)**:
  - Dark & Light Today: neutral card background (`rgba(20, 23, 19, 0.86)`, `backgroundImage: none`), red heading/badge text only, 5 mobile bottom tabs fit cleanly (`334px`).
  - Library (390px & 1280px 3-column grid): renders 3 ebooks with Free/Pro/Premium states; `Unlock with Pro` opens Plans sheet.
  - Admin Manager: unlocks with `ADMIN_SECRET`, lists all 3 ebooks, toggling **Free** access live updates user Library from `1` to `2` Download buttons.

---

## 4. Practical Notes
- Make sure `ADMIN_SECRET` is configured in Cloudflare Pages environment secrets before using `Manage Library` in production.
- Large ebook libraries (>25 MB total or >10 MB/file) are best served by binding a free-tier Cloudflare R2 bucket named **`BOOKS`** in Cloudflare Pages Settings → Bindings.
