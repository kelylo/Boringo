// Boringo v1.003 — Ebook Library with Free / Pro / Premium Tier Access Control & Owner Upload Admin
import {
  H as getTok,
  da as BC,
  ga as esc,
  va as toast,
  ya as openSheet,
  Na as openPlanSheet,
  ic as xGetTier,
  L as onSync,
  Aa as confirmBox,
} from "./store.js";

const TIERS = ["free", "pro", "premium"];
const TIER_LABEL = { free: "Free", pro: "Pro", premium: "Premium" };
const CHUNK_BYTES = 360 * 1024; // ~480 KB base64 per chunk, well below D1/Worker row limits
const ADM_KEY_STORE = "bc_adm_key";

const fmtBytes = (n) => {
  const b = Number(n || 0);
  if (!b) return "";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(0) + " KB";
  return (b / (1024 * 1024)).toFixed(1) + " MB";
};

const fmtExt = (name, mime) => {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  if (m) return m[1].toUpperCase();
  if (/epub/i.test(mime || "")) return "EPUB";
  if (/mobi/i.test(mime || "")) return "MOBI";
  if (/zip/i.test(mime || "")) return "ZIP";
  return "PDF";
};

const lowestTier = (allowed = []) => {
  for (const t of TIERS) if (allowed.includes(t)) return t;
  return null;
};

const getAdmKey = () => {
  try { return sessionStorage.getItem(ADM_KEY_STORE) || ""; } catch { return ""; }
};
const setAdmKey = (k) => {
  try { k ? sessionStorage.setItem(ADM_KEY_STORE, k) : sessionStorage.removeItem(ADM_KEY_STORE); } catch {}
};

function bytesToBase64(u8) {
  let bin = "";
  const step = 0x8000;
  for (let i = 0; i < u8.length; i += step) {
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + step));
  }
  return btoa(bin);
}

function resizeCoverFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read cover image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid cover image."));
      img.onload = () => {
        const maxW = 360;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const out = cv.toDataURL("image/jpeg", 0.8);
        if (out.length > 265000) return reject(new Error("Cover image is too large — pick a simpler image."));
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function mountLibrary(root) {
  let cleanups = [];
  let books = [];
  let serverTier = xGetTier();
  let loading = true;
  let loadErr = "";
  let searchQ = "";
  let selCat = "all";
  let onlyMine = false;
  let busyId = "";

  const on = (el, ev, fn) => { el.addEventListener(ev, fn); cleanups.push(() => el.removeEventListener(ev, fn)); };

  const authHeaders = (extra = {}) => {
    const tok = getTok();
    return { ...(tok ? { authorization: "Bearer " + tok } : {}), ...extra };
  };

  async function fetchCatalog() {
    loading = true;
    loadErr = "";
    render();
    try {
      const res = await fetch("/api/library", { cache: "no-store", headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not load the library right now.");
      books = Array.isArray(data.books) ? data.books : [];
      serverTier = data.tier || xGetTier();
    } catch (err) {
      loadErr = err?.message || "Could not load the library right now.";
    } finally {
      loading = false;
      render();
    }
  }

  function filteredBooks() {
    const q = searchQ.trim().toLowerCase();
    return books.filter((b) => {
      if (selCat !== "all" && b.category !== selCat) return false;
      if (onlyMine && !b.canDownload) return false;
      if (q && !(b.title + " " + b.author + " " + b.description + " " + b.category).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function cardHtml(b) {
    const ext = fmtExt(b.fileName, b.mimeType);
    const size = fmtBytes(b.fileSize);
    const low = lowestTier(b.allowedTiers);
    const cover = b.coverData
      ? `<img src="${esc(b.coverData)}" alt="${esc(b.title)}" loading="lazy">`
      : `<div class="lib-cover-gen"><span class="lib-fmt">${esc(ext)}</span><b>${esc(b.title)}</b><small>${esc(b.author || "Boringo Library")}</small></div>`;
    const tierTags = b.allowedTiers.length
      ? b.allowedTiers.map((t) => `<span class="lib-tier-tag${t === serverTier && b.canDownload ? " ok" : ""}">${TIER_LABEL[t]}</span>`).join("")
      : `<span class="lib-tier-tag">Locked</span>`;
    let btnHtml;
    if (b.canDownload) {
      btnHtml = `<button type="button" class="btn sm wide" data-dl="${esc(b.id)}"${busyId === b.id ? " disabled" : ""}>${busyId === b.id ? "Downloading…" : "Download " + esc(ext)}</button>`;
    } else if (low === "pro" || low === "premium") {
      btnHtml = `<button type="button" class="btn sm o wide" data-unlock="${esc(low)}">Unlock with ${TIER_LABEL[low]}</button>`;
    } else {
      btnHtml = `<button type="button" class="btn sm o wide" disabled>Unavailable</button>`;
    }
    const meta = [ext, size, b.downloads ? `${b.downloads} download${b.downloads === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
    return `<article class="lib-card" data-bk="${esc(b.id)}">
      <div class="lib-cover">${cover}</div>
      <div class="lib-body">
        <div class="lib-badges">${tierTags}<span class="lib-cat">${esc(b.category)}</span></div>
        <h3 class="lib-title">${esc(b.title)}</h3>
        ${b.author ? `<p class="lib-author">${esc(b.author)}</p>` : ""}
        ${b.description ? `<p class="lib-desc">${esc(b.description)}</p>` : ""}
        <div class="lib-foot">
          ${meta ? `<small class="lib-meta">${esc(meta)}</small>` : ""}
          ${btnHtml}
        </div>
      </div>
    </article>`;
  }

  function render() {
    const cats = [...new Set(books.map((b) => b.category).filter(Boolean))].sort();
    const list = filteredBooks();
    root.innerHTML = `
      <header class="lib-top">
        <div>
          <h1>Library</h1>
          <p>Ebooks to sharpen your consistency · Plan: <b>${TIER_LABEL[serverTier] || "Free"}</b></p>
        </div>
        <button type="button" class="btn sm o" data-admin="1">Manage</button>
      </header>
      <div class="lib-controls">
        <label class="lsr big">${BC.ico("search")}<input class="in" id="lib-q" type="search" placeholder="Search ebooks" value="${esc(searchQ)}" aria-label="Search ebooks"></label>
        <div class="lib-chips" role="group" aria-label="Filter ebooks">
          <button type="button" class="p3-fchip${selCat === "all" && !onlyMine ? " on" : ""}" data-cat="all">All</button>
          <button type="button" class="p3-fchip${onlyMine ? " on" : ""}" data-mine="1">Available on my plan</button>
          ${cats.map((c) => `<button type="button" class="p3-fchip${selCat === c ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
      </div>
      <div id="lib-body">
        ${loading
          ? `<article class="card lib-empty"><p class="note">Loading library…</p></article>`
          : loadErr
            ? `<article class="card lib-empty"><h2>Could not load ebooks</h2><p class="note">${esc(loadErr)}</p><button type="button" class="btn sm" data-retry="1">Try again</button></article>`
            : !books.length
              ? `<article class="card lib-empty">${BC.face("calm", "md")}<h2>Library is ready for your ebooks</h2><p class="note">Upload PDF or EPUB ebooks and decide whether Free, Pro, or Premium members can download each one.</p><button type="button" class="btn sm" data-admin="1">Owner? Upload ebooks</button></article>`
              : !list.length
                ? `<article class="card lib-empty"><h2>No matching ebooks</h2><p class="note">Try another keyword or clear your filter.</p><button type="button" class="btn sm o" data-clear="1">Show all ebooks</button></article>`
                : `<div class="lib-grid">${list.map(cardHtml).join("")}</div>`}
      </div>
    `;
  }

  async function downloadBook(id) {
    const b = books.find((x) => x.id === id);
    if (!b || busyId) return;
    busyId = id;
    render();
    try {
      const res = await fetch(`/api/library/${encodeURIComponent(id)}/download`, {
        method: "GET",
        cache: "no-store",
        headers: authHeaders(),
      });
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const d = await res.json().catch(() => ({}));
        if (res.status === 403 && d.code === "tier") {
          toast("Upgrade your plan to download this ebook.");
          openPlanSheet();
          return;
        }
        if (!res.ok) throw new Error(d.error || "Download failed.");
        if (d.redirectUrl) {
          window.open(d.redirectUrl, "_blank", "noopener,noreferrer");
          b.downloads = (b.downloads || 0) + 1;
          toast("Opening ebook link…");
          return;
        }
        throw new Error("Download unavailable.");
      }
      if (!res.ok) throw new Error("Download failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = b.fileName || "ebook.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      b.downloads = (b.downloads || 0) + 1;
      toast("Download started");
    } catch (err) {
      toast(err?.message || "Could not download ebook.");
    } finally {
      busyId = "";
      render();
    }
  }

  async function openAdminSheet() {
    let key = getAdmKey();
    let adminBooks = [];
    let storageMode = "d1";
    let maxBytes = 26214400;
    let editId = "";
    let srcMode = "file";
    let coverData = "";
    let pendingFile = null;
    let progressTxt = "";
    let progressPct = 0;
    let admErr = "";
    let busy = false;
    let draft = { title: "", author: "", category: "Habits", description: "", externalUrl: "", tiers: ["free", "pro", "premium"], published: true };

    const admFetch = async (path, opts = {}) => {
      const res = await fetch(path, {
        method: opts.method || "GET",
        cache: "no-store",
        headers: { "x-admin-key": key, ...(opts.headers || {}) },
        body: opts.body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || `Request failed (${res.status})`);
        err.status = res.status;
        throw err;
      }
      return data;
    };

    const loadAdminBooks = async () => {
      const data = await admFetch("/api/admin/library");
      adminBooks = Array.isArray(data.books) ? data.books : [];
      storageMode = data.storage || "d1";
      maxBytes = Number(data.maxBytes || 26214400);
    };

    const resetDraft = () => {
      editId = "";
      srcMode = "file";
      coverData = "";
      pendingFile = null;
      draft = { title: "", author: "", category: "Habits", description: "", externalUrl: "", tiers: ["free", "pro", "premium"], published: true };
    };

    const drawAuth = () => {
      const html = `<div class="lib-adm-form">
        <h4>Owner verification</h4>
        <p class="note" style="margin:0">Enter your Cloudflare <code>ADMIN_SECRET</code> to upload ebooks and control Free, Pro, and Premium access. Stored only for this browser tab session.</p>
        ${admErr ? `<p class="rmsg warn">${esc(admErr)}</p>` : ""}
        <input class="in" type="password" id="lib-adm-key" placeholder="Admin secret" autocomplete="off">
        <button type="button" class="btn wide" data-adm-unlock="1">Unlock Library Manager</button>
      </div>`;
      const dlg = openSheet("Manage Library", html, async (ev) => {
        if (!ev.target.closest("[data-adm-unlock]")) return;
        const val = (dlg.querySelector("#lib-adm-key")?.value || "").trim();
        if (!val) return;
        key = val;
        admErr = "";
        try {
          await loadAdminBooks();
          setAdmKey(key);
          drawManager();
        } catch (err) {
          key = "";
          setAdmKey("");
          admErr = err.status === 403 ? "Invalid admin secret. Check ADMIN_SECRET in Cloudflare." : err.message;
          drawAuth();
        }
      });
      dlg.classList.add("wide-sheet");
    };

    const drawManager = () => {
      const hasTier = (t) => draft.tiers.includes(t);
      const html = `
        <div class="lib-adm-head">
          <small class="note" style="margin:0">Storage: <b>${storageMode === "r2" ? "Cloudflare R2" : "Cloudflare D1"}</b> · Max ${fmtBytes(maxBytes)}/book · ${adminBooks.length} ebook${adminBooks.length === 1 ? "" : "s"}</small>
          <button type="button" class="lnk" data-adm-lock="1">Lock admin</button>
        </div>
        ${admErr ? `<p class="rmsg warn">${esc(admErr)}</p>` : ""}
        <form class="lib-adm-form" id="lib-adm-f">
          <h4>${editId ? "Edit ebook" : "Upload new ebook"}</h4>
          <div class="lib-src-tog" role="group" aria-label="Book source">
            <button type="button" class="${srcMode === "file" ? "on" : ""}" data-src="file">Upload file</button>
            <button type="button" class="${srcMode === "url" ? "on" : ""}" data-src="url">HTTPS link</button>
          </div>
          ${srcMode === "file"
            ? `<label class="l" for="adm-file">Ebook file (.pdf, .epub, .mobi, .txt, .md, .zip)${editId ? " — optional to keep current file" : ""}</label>
               <input class="in" type="file" id="adm-file" accept=".pdf,.epub,.mobi,.txt,.md,.zip">
               ${pendingFile ? `<small class="note" style="margin:0">Selected: <b>${esc(pendingFile.name)}</b> (${fmtBytes(pendingFile.size)})</small>` : ""}`
            : `<label class="l" for="adm-url">External HTTPS download URL</label>
               <input class="in" type="url" id="adm-url" placeholder="https://..." value="${esc(draft.externalUrl)}">`}
          <label class="l" for="adm-title">Title</label>
          <input class="in" id="adm-title" maxlength="120" required placeholder="e.g. The 5-Minute Consistency Guide" value="${esc(draft.title)}">
          <div class="g2">
            <div><label class="l" for="adm-author">Author</label><input class="in" id="adm-author" maxlength="80" placeholder="Optional" value="${esc(draft.author)}"></div>
            <div><label class="l" for="adm-cat">Category</label><input class="in" id="adm-cat" maxlength="40" list="adm-cats" value="${esc(draft.category)}"><datalist id="adm-cats"><option value="Habits"><option value="Focus"><option value="Mindset"><option value="General"></datalist></div>
          </div>
          <label class="l" for="adm-desc">Short description</label>
          <textarea class="in" id="adm-desc" rows="2" maxlength="400" placeholder="What the reader will gain from this ebook">${esc(draft.description)}</textarea>
          <label class="l" for="adm-cov">Cover image (optional)</label>
          <input class="in" type="file" id="adm-cov" accept="image/jpeg,image/png,image/webp">
          ${coverData ? `<img class="lib-cov-prev" src="${esc(coverData)}" alt="Cover preview">` : ""}
          <label class="l">Who can download this ebook?</label>
          <div class="lib-tier-presets">
            <button type="button" class="lib-adm-tp" data-preset="all">Everyone</button>
            <button type="button" class="lib-adm-tp" data-preset="pro">Pro &amp; Premium</button>
            <button type="button" class="lib-adm-tp" data-preset="prem">Premium only</button>
          </div>
          <div class="lib-tier-checks">
            ${TIERS.map((t) => `<label><input type="checkbox" data-tier-ck="${t}"${hasTier(t) ? " checked" : ""}><span>${TIER_LABEL[t]}</span></label>`).join("")}
          </div>
          <label class="srow" style="padding:4px 0"><span><b>Published</b><small>Visible in the Boringo Library</small></span><input type="checkbox" id="adm-pub"${draft.published ? " checked" : ""}><i class="tg" aria-hidden="true"></i></label>
          ${progressTxt ? `<small class="note" style="margin:0">${esc(progressTxt)}</small><div class="lib-prog"><i style="width:${progressPct}%"></i></div>` : ""}
          <div class="row" style="gap:8px;margin-top:4px">
            <button type="submit" class="btn sm" style="flex:1"${busy ? " disabled" : ""}>${busy ? "Saving…" : editId ? "Save changes" : "Upload ebook"}</button>
            ${editId ? `<button type="button" class="btn sm o" data-adm-cancel="1">Cancel</button>` : ""}
          </div>
        </form>
        <div class="lib-adm-list">
          ${adminBooks.length ? adminBooks.map((b) => `
            <div class="lib-adm-row" data-abk="${esc(b.id)}">
              <div class="lib-adm-row-top">
                <div>
                  <b>${esc(b.title)}${b.published ? "" : " · Draft"}</b>
                  <small>${esc([fmtExt(b.fileName, b.mimeType), fmtBytes(b.fileSize), `${b.downloads || 0} downloads`].filter(Boolean).join(" · "))}</small>
                </div>
                <div class="lib-adm-acts">
                  <button type="button" class="lnk" data-adm-edit="${esc(b.id)}">Edit</button>
                  <button type="button" class="lnk" style="color:var(--bad)" data-adm-del="${esc(b.id)}">Delete</button>
                </div>
              </div>
              <div class="lib-adm-toggles">
                <small class="note" style="margin:0 4px 0 0">Access:</small>
                ${TIERS.map((t) => `<button type="button" class="lib-adm-tp${b.allowedTiers.includes(t) ? " on" : ""}" data-adm-tg="${esc(b.id)}" data-t="${t}" aria-pressed="${b.allowedTiers.includes(t)}">${TIER_LABEL[t]}</button>`).join("")}
              </div>
            </div>
          `).join("") : `<p class="note" style="text-align:center;margin:8px 0">No ebooks uploaded yet.</p>`}
        </div>
      `;

      const syncDraftFromDom = (dlgEl) => {
        const ti = dlgEl.querySelector("#adm-title");
        if (ti) draft.title = ti.value;
        const au = dlgEl.querySelector("#adm-author");
        if (au) draft.author = au.value;
        const ca = dlgEl.querySelector("#adm-cat");
        if (ca) draft.category = ca.value;
        const de = dlgEl.querySelector("#adm-desc");
        if (de) draft.description = de.value;
        const ur = dlgEl.querySelector("#adm-url");
        if (ur) draft.externalUrl = ur.value;
        const pu = dlgEl.querySelector("#adm-pub");
        if (pu) draft.published = pu.checked;
        const cks = [...dlgEl.querySelectorAll("[data-tier-ck]")];
        if (cks.length) draft.tiers = cks.filter((c) => c.checked).map((c) => c.dataset.tierCk);
      };

      const dlg = openSheet("Manage Library", html, async (ev) => {
        if (ev.target.closest("[data-adm-lock]")) { setAdmKey(""); key = ""; drawAuth(); return; }
        const sb = ev.target.closest("[data-src]");
        if (sb) { syncDraftFromDom(dlg); srcMode = sb.dataset.src; drawManager(); return; }
        const pr = ev.target.closest("[data-preset]");
        if (pr) {
          syncDraftFromDom(dlg);
          draft.tiers = pr.dataset.preset === "all" ? ["free", "pro", "premium"] : pr.dataset.preset === "pro" ? ["pro", "premium"] : ["premium"];
          drawManager();
          return;
        }
        if (ev.target.closest("[data-adm-cancel]")) { resetDraft(); admErr = ""; drawManager(); return; }
        const ed = ev.target.closest("[data-adm-edit]");
        if (ed) {
          const b = adminBooks.find((x) => x.id === ed.dataset.admEdit);
          if (!b) return;
          editId = b.id;
          srcMode = b.storageKind === "url" ? "url" : "file";
          coverData = b.coverData || "";
          pendingFile = null;
          draft = { title: b.title, author: b.author || "", category: b.category || "General", description: b.description || "", externalUrl: b.externalUrl || "", tiers: [...b.allowedTiers], published: !!b.published };
          admErr = "";
          drawManager();
          return;
        }
        const dl = ev.target.closest("[data-adm-del]");
        if (dl) {
          const id = dl.dataset.admDel;
          const b = adminBooks.find((x) => x.id === id);
          if (!b || !await confirmBox({ title: "Delete ebook?", text: `Remove "${b.title}" permanently?`, ok: "Delete", danger: true })) return;
          try {
            await admFetch(`/api/admin/library/${encodeURIComponent(id)}`, { method: "DELETE" });
            if (editId === id) resetDraft();
            await loadAdminBooks();
            await fetchCatalog();
            toast("Ebook deleted");
            drawManager();
          } catch (err) { admErr = err.message; drawManager(); }
          return;
        }
        const tg = ev.target.closest("[data-adm-tg]");
        if (tg) {
          const id = tg.dataset.admTg, t = tg.dataset.t;
          const b = adminBooks.find((x) => x.id === id);
          if (!b) return;
          const next = b.allowedTiers.includes(t) ? b.allowedTiers.filter((x) => x !== t) : TIERS.filter((x) => x === t || b.allowedTiers.includes(x));
          try {
            const out = await admFetch("/api/admin/library/book", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ id, allowedTiers: next }),
            });
            b.allowedTiers = out.book.allowedTiers;
            await fetchCatalog();
            drawManager();
          } catch (err) { admErr = err.message; drawManager(); }
        }
      });

      dlg.classList.add("wide-sheet");
      dlg.addEventListener("close", () => dlg.classList.remove("wide-sheet"), { once: true });

      const fIn = dlg.querySelector("#adm-file");
      if (fIn) fIn.onchange = () => {
        const f = fIn.files?.[0] || null;
        pendingFile = f;
        if (f && !dlg.querySelector("#adm-title").value.trim()) {
          draft.title = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 120);
        }
        syncDraftFromDom(dlg);
        drawManager();
      };
      const cIn = dlg.querySelector("#adm-cov");
      if (cIn) cIn.onchange = async () => {
        const f = cIn.files?.[0];
        if (!f) return;
        syncDraftFromDom(dlg);
        try { coverData = await resizeCoverFile(f); admErr = ""; }
        catch (err) { admErr = err.message; }
        drawManager();
      };

      const form = dlg.querySelector("#lib-adm-f");
      if (form) form.onsubmit = async (ev) => {
        ev.preventDefault();
        if (busy) return;
        syncDraftFromDom(dlg);
        admErr = "";
        if (!draft.title.trim()) { admErr = "Enter an ebook title."; drawManager(); return; }
        if (srcMode === "url" && !/^https:\/\//i.test(draft.externalUrl.trim())) { admErr = "Enter a valid https:// link."; drawManager(); return; }
        if (srcMode === "file" && !editId && !pendingFile) { admErr = "Choose a PDF, EPUB, MOBI, TXT, MD, or ZIP file to upload."; drawManager(); return; }
        if (pendingFile && pendingFile.size > maxBytes) { admErr = `File exceeds maximum size (${fmtBytes(maxBytes)}).`; drawManager(); return; }

        busy = true;
        progressTxt = pendingFile ? "Preparing upload…" : "Saving ebook…";
        progressPct = 5;
        drawManager();

        try {
          const payload = {
            ...(editId ? { id: editId } : {}),
            title: draft.title.trim(),
            author: draft.author.trim(),
            category: draft.category.trim() || "General",
            description: draft.description.trim(),
            allowedTiers: draft.tiers,
            coverData,
            published: draft.published,
            storageKind: srcMode === "url" ? "url" : (storageMode === "r2" ? "r2" : "d1"),
            ...(srcMode === "url" ? { externalUrl: draft.externalUrl.trim(), fileName: (draft.title.trim().replace(/[^\w\- ]+/g, "") || "ebook") + ".pdf" } : {}),
            ...(pendingFile ? { fileName: pendingFile.name, fileSize: pendingFile.size, resetChunks: !!editId } : {}),
          };
          const saved = await admFetch("/api/admin/library/book", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });
          const bookId = saved.book.id;

          if (srcMode === "file" && pendingFile) {
            if (storageMode === "r2") {
              progressTxt = "Uploading file to R2…";
              progressPct = 50;
              drawManager();
              const buf = await pendingFile.arrayBuffer();
              await admFetch(`/api/admin/library/file/${encodeURIComponent(bookId)}`, {
                method: "PUT",
                headers: { "content-type": saved.book.mimeType || "application/octet-stream" },
                body: buf,
              });
            } else {
              const totalChunks = Math.ceil(pendingFile.size / CHUNK_BYTES);
              for (let idx = 0; idx < totalChunks; idx++) {
                const start = idx * CHUNK_BYTES;
                const slice = pendingFile.slice(start, start + CHUNK_BYTES);
                const u8 = new Uint8Array(await slice.arrayBuffer());
                const b64 = bytesToBase64(u8);
                progressTxt = `Uploading chunk ${idx + 1}/${totalChunks}…`;
                progressPct = Math.round(((idx + 0.5) / totalChunks) * 95);
                drawManager();
                await admFetch("/api/admin/library/chunk", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ bookId, idx, data: b64 }),
                });
              }
            }
          }

          progressPct = 100;
          progressTxt = "";
          busy = false;
          toast(editId ? "Ebook updated" : "Ebook uploaded!");
          resetDraft();
          await loadAdminBooks();
          await fetchCatalog();
          drawManager();
        } catch (err) {
          busy = false;
          progressTxt = "";
          progressPct = 0;
          admErr = err.message || "Upload failed.";
          drawManager();
        }
      };
    };

    if (!key) return drawAuth();
    try {
      await loadAdminBooks();
      drawManager();
    } catch (err) {
      key = "";
      setAdmKey("");
      admErr = err.status === 403 ? "Session expired — enter ADMIN_SECRET again." : err.message;
      drawAuth();
    }
  }

  on(root, "click", (ev) => {
    const dl = ev.target.closest("[data-dl]");
    if (dl) return downloadBook(dl.dataset.dl);
    if (ev.target.closest("[data-unlock]")) return openPlanSheet();
    if (ev.target.closest("[data-admin]")) return openAdminSheet();
    if (ev.target.closest("[data-retry]")) return fetchCatalog();
    if (ev.target.closest("[data-clear]")) { searchQ = ""; selCat = "all"; onlyMine = false; render(); return; }
    const cat = ev.target.closest("[data-cat]");
    if (cat) { selCat = cat.dataset.cat; if (selCat === "all") onlyMine = false; render(); return; }
    if (ev.target.closest("[data-mine]")) { onlyMine = !onlyMine; render(); return; }
  });
  on(root, "input", (ev) => {
    if (ev.target.id !== "lib-q") return;
    searchQ = ev.target.value;
    const body = root.querySelector("#lib-body");
    if (!body) return;
    const list = filteredBooks();
    body.innerHTML = !books.length
      ? `<article class="card lib-empty">${BC.face("calm", "md")}<h2>Library is ready for your ebooks</h2><p class="note">Upload PDF or EPUB ebooks and decide whether Free, Pro, or Premium members can download each one.</p><button type="button" class="btn sm" data-admin="1">Owner? Upload ebooks</button></article>`
      : !list.length
        ? `<article class="card lib-empty"><h2>No matching ebooks</h2><p class="note">Try another keyword or clear your filter.</p><button type="button" class="btn sm o" data-clear="1">Show all ebooks</button></article>`
        : `<div class="lib-grid">${list.map(cardHtml).join("")}</div>`;
  });

  cleanups.push(onSync(() => fetchCatalog()));
  fetchCatalog();
  if (new URLSearchParams(location.search).get("admin") === "1") {
    setTimeout(() => openAdminSheet(), 120);
  }
  return () => cleanups.forEach((fn) => fn());
}
