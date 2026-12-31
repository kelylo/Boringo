// Boringo V1.001 — Digital Bookstore & Personal Reading Library
// Zero admin UI here — all administration lives privately at /kelylo/.
import {
  H as getTok,
  da as BC,
  ga as esc,
  va as toast,
  ya as openSheet,
  Na as openPlanSheet,
  Xb as openAuthSheet,
  ic as xGetTier,
  L as onSync,
} from "./store.js";

const fmtBytes = (n) => {
  const b = Number(n || 0);
  if (!b) return "";
  if (b < 1024) return b + " B";
  if (b < 1048576) return (b / 1024).toFixed(0) + " KB";
  return (b / 1048576).toFixed(1) + " MB";
};

const fmtDate = (ms) => {
  if (!ms) return "";
  try { return new Date(Number(ms)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  catch { return ""; }
};

const fmtUsd = (cents) => `$${(Number(cents || 0) / 100).toFixed(2)}`;

const priceTagHtml = (b, detailed = false) => {
  if (b.owned) return `<span class="lb-tag ok">Owned</span>`;
  if (b.subIncluded && b.priceCents > 0) {
    return `<span class="lb-tag ok">Free with Premium</span>${detailed ? ` <s class="lb-strike">${fmtUsd(b.priceCents)}</s>` : ""}`;
  }
  if (b.subIncluded) return `<span class="lb-tag ok">Included</span>`;
  if (!b.hasAccess && b.discountPct === 50 && b.priceCents > 0) {
    return `<span class="lb-tag price"><s class="lb-strike">${fmtUsd(b.priceCents)}</s> ${fmtUsd(b.effectivePriceCents)}</span> <span class="lb-tag disc">Pro 50% off</span>`;
  }
  if (!b.hasAccess && b.priceCents > 0) {
    return `<span class="lb-tag price">${fmtUsd(b.priceCents)}</span>`;
  }
  if (b.isFree) return `<span class="lb-tag ok">Free</span>`;
  return `<span class="lb-tag price">${esc(b.accessLabel)}</span>`;
};

const fmtExt = (name, mime) => {
  const m = /\.([a-z0-9]+)$/i.exec(name || "");
  if (m) return m[1].toUpperCase();
  if (/epub/i.test(mime || "")) return "EPUB";
  if (/mobi/i.test(mime || "")) return "MOBI";
  if (/zip/i.test(mime || "")) return "ZIP";
  return "PDF";
};

const starsHtml = (avg, count = 0) => {
  if (!count || avg === null || avg === undefined) return `<span class="lb-norate">New release</span>`;
  const full = Math.round(Number(avg));
  const glyphs = "★".repeat(Math.max(0, Math.min(5, full))) + "☆".repeat(Math.max(0, 5 - full));
  return `<span class="lb-rating" aria-label="${avg} out of 5 stars from ${count} reviews"><i class="lb-st">${glyphs}</i><b>${Number(avg).toFixed(1)}</b><small>(${count})</small></span>`;
};

const coverHtml = (b, cls = "lb-cover-23") => {
  const ext = fmtExt(b.fileName, b.mimeType);
  if (b.coverData) {
    return `<div class="${cls}"><img src="${esc(b.coverData)}" alt="${esc(b.title)}" loading="lazy"></div>`;
  }
  const seed = Math.abs([...String(b.title || "B")].reduce((a, c) => a + c.charCodeAt(0), 0)) % 4;
  return `<div class="${cls} lb-cov-gen k${seed}">
    <span class="lb-cov-fmt">${esc(ext)}</span>
    <div class="lb-cov-mid">
      <small>${esc(b.category || "Boringo")}</small>
      <b>${esc(b.title)}</b>
    </div>
    <span class="lb-cov-auth">${esc(b.author || "Boringo Library")}</span>
  </div>`;
};

export default function mountLibrary(root) {
  let cleanups = [];
  let mode = "discover"; // discover | my
  let books = [];
  let myLibrary = [];
  let serverTier = xGetTier();
  let signedIn = false;
  let searchQ = "";
  let selCat = "all";
  let loading = true;
  let loadErr = "";
  let detailData = null;
  let detailErr = "";
  let busyId = "";

  const on = (el, ev, fn) => { el.addEventListener(ev, fn); cleanups.push(() => el.removeEventListener(ev, fn)); };
  const authHeaders = (extra = {}) => {
    const tok = getTok();
    return { ...(tok ? { authorization: "Bearer " + tok } : {}), ...extra };
  };

  const routeBookId = () => {
    const m = /^\/library\/([a-z0-9_-]{4,64})\/?$/i.exec(location.pathname);
    return m ? m[1] : "";
  };

  const navigate = (path) => {
    if (location.pathname !== path) history.pushState(null, "", path);
    scrollTo({ top: 0, behavior: "auto" });
    syncRoute();
  };

  async function fetchHome() {
    loading = true; loadErr = "";
    render();
    try {
      const res = await fetch("/api/library", { cache: "no-store", headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not load library.");
      books = Array.isArray(data.books) ? data.books : [];
      myLibrary = Array.isArray(data.myLibrary) ? data.myLibrary : [];
      serverTier = data.tier || xGetTier();
      signedIn = !!data.signedIn;
    } catch (err) {
      loadErr = err?.message || "Could not load library.";
    } finally {
      loading = false;
      render();
    }
  }

  async function fetchDetail(id) {
    loading = true; detailErr = ""; detailData = null;
    render();
    try {
      const res = await fetch(`/api/library/${encodeURIComponent(id)}`, { cache: "no-store", headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Book not found.");
      detailData = data;
      serverTier = data.tier || xGetTier();
      signedIn = !!data.signedIn;
    } catch (err) {
      detailErr = err?.message || "Could not load book details.";
    } finally {
      loading = false;
      render();
    }
  }

  function syncRoute() {
    const id = routeBookId();
    if (id) fetchDetail(id);
    else fetchHome();
  }

  async function protectedDownload(b) {
    if (!b || busyId) return;
    busyId = b.id; render();
    try {
      const res = await fetch(`/api/library/${encodeURIComponent(b.id)}/download-link`, {
        method: "POST",
        cache: "no-store",
        headers: authHeaders(),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 403) {
        toast("Get access to download this book.");
        if (b.accessMode === "subscription") openPlanSheet();
        return;
      }
      if (!res.ok || !d.ok || !d.url) throw new Error(d.error || "Download link unavailable.");
      const a = document.createElement("a");
      a.href = d.url;
      a.download = d.fileName || b.fileName || "ebook.pdf";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast("Protected download started");
      if (detailData?.book?.id === b.id) detailData.book.downloads = (detailData.book.downloads || 0) + 1;
      const hit = books.find((x) => x.id === b.id);
      if (hit) hit.downloads = (hit.downloads || 0) + 1;
    } catch (err) {
      toast(err?.message || "Could not download file.");
    } finally {
      busyId = ""; render();
    }
  }

  async function buyBook(b) {
    if (!signedIn) return openAuthSheet({ onDone: () => syncRoute() });
    if (busyId) return;
    busyId = b.id; render();
    try {
      const res = await fetch(`/api/library/${encodeURIComponent(b.id)}/checkout`, {
        method: "POST",
        cache: "no-store",
        headers: authHeaders({ "content-type": "application/json" }),
        body: "{}",
      });
      const d = await res.json().catch(() => ({}));
      if (d.url) { location.href = d.url; return; }
      toast(d.message || d.error || "Direct checkout is not configured yet.");
      if (detailData?.book?.id === b.id && d.message) {
        detailData.notice = d.message;
      }
    } catch {
      toast("Could not start checkout right now.");
    } finally {
      busyId = ""; render();
    }
  }

  async function saveReading(b, patch) {
    if (!signedIn) {
      if (patch.progressPct > 0 || patch.currentPage > 0) openAuthSheet({ onDone: () => syncRoute() });
      return;
    }
    try {
      const res = await fetch(`/api/library/${encodeURIComponent(b.id)}/progress`, {
        method: "POST",
        cache: "no-store",
        headers: authHeaders({ "content-type": "application/json" }),
        body: JSON.stringify(patch),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Could not save reading progress.");
      if (detailData?.book?.id === b.id) detailData.book.reading = d.reading;
      const hit = books.find((x) => x.id === b.id);
      if (hit) hit.reading = d.reading;
      toast(patch.progressPct !== undefined ? "Reading progress saved" : "Added to My Library");
      render();
    } catch (err) {
      toast(err?.message || "Could not save progress.");
    }
  }

  function openReaderModal(b, previewOnly = false) {
    const rd = b.reading || { progressPct: 0, currentPage: 0 };
    const text = String(b.previewText || "").trim();
    const canSave = !previewOnly && b.hasAccess;
    const html = `<div class="lb-reader">
      <div class="lb-reader-top">
        ${coverHtml(b, "lb-mini-cov")}
        <div>
          <b>${esc(b.title)}</b>
          <small>${esc(b.author || "Boringo Library")}${b.pageCount ? ` · ${b.pageCount} pages` : ""}</small>
          <span class="pill${b.hasAccess ? " ok" : ""}" style="margin-top:6px;display:inline-flex">${previewOnly ? "Sample preview" : esc(b.accessLabel)}</span>
        </div>
      </div>
      ${text
        ? `<div class="lb-excerpt">${esc(text).replace(/\n+/g, "<br><br>")}</div>`
        : `<p class="note" style="margin:6px 0">${canSave ? "Download the full ebook below to read offline in your preferred reader app, and track your page progress right here." : "No sample excerpt has been uploaded for this title yet."}</p>`}
      ${canSave ? `
        <div class="lb-prog-editor">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label class="l" for="rd-pct" style="margin:0">Reading progress</label>
            <b id="rd-pv">${Number(rd.progressPct || 0)}%</b>
          </div>
          <input type="range" id="rd-pct" min="0" max="100" value="${Number(rd.progressPct || 0)}">
          ${b.pageCount ? `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><label class="l" for="rd-pg" style="margin:0">Current page</label><input class="in" id="rd-pg" type="number" min="0" max="${b.pageCount}" value="${Number(rd.currentPage || 0)}" style="max-width:96px"><small class="mu">/ ${b.pageCount}</small></div>` : ""}
          <div class="row" style="gap:8px;margin-top:12px">
            <button type="button" class="btn sm" id="rd-save" style="flex:1">Save progress</button>
            <button type="button" class="btn sm o" id="rd-dl">Download ${esc(fmtExt(b.fileName, b.mimeType))}</button>
          </div>
        </div>` : `
        <div class="row" style="gap:8px;margin-top:12px">
          ${b.ctaType === "buy" ? `<button type="button" class="btn sm" id="rd-buy" style="flex:1">Buy now · ${fmtUsd(b.effectivePriceCents ?? b.priceCents)}</button>` : `<button type="button" class="btn sm" id="rd-sub" style="flex:1">Unlock with ${b.lowestPaidTier === "premium" ? "Premium" : "Pro"}</button>`}
        </div>`}
    </div>`;
    const dlg = openSheet(previewOnly ? "Preview" : "Reading", html, (ev) => {
      if (ev.target.closest("#rd-dl")) { dlg.close(); protectedDownload(b); }
      if (ev.target.closest("#rd-buy")) { dlg.close(); buyBook(b); }
      if (ev.target.closest("#rd-sub")) { dlg.close(); openPlanSheet(); }
      if (ev.target.closest("#rd-save")) {
        const pct = Number(dlg.querySelector("#rd-pct")?.value || 0);
        const pg = Number(dlg.querySelector("#rd-pg")?.value || 0);
        dlg.close();
        saveReading(b, { added: true, progressPct: pct, currentPage: pg });
      }
    });
    const rIn = dlg.querySelector("#rd-pct");
    if (rIn) rIn.oninput = () => {
      dlg.querySelector("#rd-pv").textContent = rIn.value + "%";
      const pIn = dlg.querySelector("#rd-pg");
      if (pIn && b.pageCount) pIn.value = String(Math.round((Number(rIn.value) / 100) * b.pageCount));
    };
  }

  function bookCardHtml(b, showProg = false) {
    return `<article class="lb-card" role="button" tabindex="0" data-open-bk="${esc(b.id)}">
      ${coverHtml(b)}
      <div class="lb-card-b">
        <div class="lb-card-meta">${priceTagHtml(b, false)}</div>
        <b class="lb-card-t">${esc(b.title)}</b>
        <small class="lb-card-a">${esc(b.author || "Boringo Library")}</small>
        ${starsHtml(b.avgRating, b.reviewCount)}
        ${showProg && b.reading ? `<div class="lb-mini-prog"><i style="width:${Number(b.reading.progressPct || 0)}%"></i></div><small class="lb-pg-lbl">${Number(b.reading.progressPct || 0)}% read</small>` : ""}
      </div>
    </article>`;
  }

  function renderHome() {
    const name = String(BC.g("name", "") || "").trim().split(" ")[0];
    const cats = [...new Set(books.map((b) => b.category).filter(Boolean))].sort();
    const q = searchQ.trim().toLowerCase();
    const isFiltering = !!(q || selCat !== "all");
    const filtered = books.filter((b) => {
      if (selCat !== "all" && b.category !== selCat) return false;
      if (q && !(b.title + " " + b.author + " " + b.description + " " + b.category).toLowerCase().includes(q)) return false;
      return true;
    });

    const featured = books.find((b) => b.featured) || books[0] || null;
    const popular = [...books].sort((a, b) => ((b.reviewCount ? b.avgRating : 0) * 5 + b.downloads) - ((a.reviewCount ? a.avgRating : 0) * 5 + a.downloads)).slice(0, 10);
    const newest = [...books].sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0)).slice(0, 10);

    const contBook = [...myLibrary].sort((a, b) => (b.reading?.lastOpenedAt || 0) - (a.reading?.lastOpenedAt || 0))[0] || null;

    let bodyHtml = "";
    if (loading) {
      bodyHtml = `<article class="card lb-empty"><p class="note">Loading library…</p></article>`;
    } else if (loadErr) {
      bodyHtml = `<article class="card lb-empty"><h2>Could not open Library</h2><p class="note">${esc(loadErr)}</p><button type="button" class="btn sm" data-retry="1">Try again</button></article>`;
    } else if (mode === "my") {
      bodyHtml = myLibrary.length ? `
        ${contBook ? `<section class="card lb-cont">
          ${coverHtml(contBook, "lb-cont-cov")}
          <div class="lb-cont-b">
            <small class="eyebrow">CONTINUE READING</small>
            <h2>${esc(contBook.title)}</h2>
            <p class="note" style="margin:2px 0 8px">${esc(contBook.author || "Boringo Library")}${contBook.pageCount ? ` · Page ${Number(contBook.reading?.currentPage || 0)} of ${contBook.pageCount}` : ""}</p>
            <div class="t3-bar"><i style="width:${Number(contBook.reading?.progressPct || 0)}%"></i></div>
            <div class="row" style="gap:8px;margin-top:12px">
              <button type="button" class="btn sm" data-read-bk="${esc(contBook.id)}">Continue reading</button>
              <button type="button" class="btn sm o" data-dl-bk="${esc(contBook.id)}">Download</button>
            </div>
          </div>
        </section>` : ""}
        <section class="lb-sec">
          <div class="lb-sec-h"><h3>Your books</h3><small class="mu">${myLibrary.length} title${myLibrary.length === 1 ? "" : "s"}</small></div>
          <div class="lb-grid">${myLibrary.map((b) => bookCardHtml(b, true)).join("")}</div>
        </section>` : `
        <article class="card lb-empty">
          ${BC.face("calm", "md")}
          <h2>Your shelf is empty</h2>
          <p class="note">Books you purchase, unlock with Pro or Premium, or add for free will appear right here with your reading progress.</p>
          <button type="button" class="btn sm" data-mode="discover">Explore Discover</button>
        </article>`;
    } else if (!books.length) {
      bodyHtml = `<article class="card lb-empty">
        ${BC.face("calm", "md")}
        <h2>New titles arriving soon</h2>
        <p class="note">Boringo Library curates focused reads on habits, psychology, and consistent execution. Check back soon.</p>
      </article>`;
    } else if (isFiltering) {
      bodyHtml = `<section class="lb-sec">
        <div class="lb-sec-h"><h3>${selCat !== "all" ? esc(selCat) : "Search results"}</h3><button type="button" class="lnk" data-clear="1">Clear filter</button></div>
        ${filtered.length ? `<div class="lb-grid">${filtered.map((b) => bookCardHtml(b)).join("")}</div>` : `<article class="card lb-empty"><p class="note">No published books match that search yet.</p></article>`}
      </section>`;
    } else {
      bodyHtml = `
        ${featured ? `<section class="card lb-hero" data-open-bk="${esc(featured.id)}">
          ${coverHtml(featured, "lb-hero-cov")}
          <div class="lb-hero-b">
            <div class="lb-hero-top">
              <span class="lb-eyebrow">${featured.featured ? "FEATURED READ" : "SPOTLIGHT"}</span>
              ${priceTagHtml(featured, true)}
            </div>
            <h2>${esc(featured.title)}</h2>
            <p class="lb-hero-auth">by ${esc(featured.author || "Boringo")}</p>
            ${featured.description ? `<p class="lb-hero-desc">${esc(featured.description)}</p>` : ""}
            <div class="lb-hero-meta">${starsHtml(featured.avgRating, featured.reviewCount)}${featured.pageCount ? `<small class="mu"> · ${featured.pageCount} pages</small>` : ""}</div>
            <div class="lb-hero-acts">
              ${featured.hasAccess
                ? `<button type="button" class="btn sm" data-read-bk="${esc(featured.id)}">Read now</button>`
                : featured.ctaType === "buy"
                  ? `<button type="button" class="btn sm" data-buy-bk="${esc(featured.id)}">Buy now · ${fmtUsd(featured.effectivePriceCents ?? featured.priceCents)}</button>`
                  : `<button type="button" class="btn sm" data-sub-bk="1">Subscribe</button>`}
              ${featured.hasPreview && !featured.hasAccess ? `<button type="button" class="btn sm o" data-prev-bk="${esc(featured.id)}">Preview</button>` : `<button type="button" class="btn sm o" data-open-bk="${esc(featured.id)}">View details</button>`}
            </div>
          </div>
        </section>` : ""}

        ${popular.length ? `<section class="lb-sec">
          <div class="lb-sec-h"><h3>Popular books</h3><small class="mu">${popular.length} title${popular.length === 1 ? "" : "s"}</small></div>
          <div class="lb-shelf">${popular.map((b) => bookCardHtml(b)).join("")}</div>
        </section>` : ""}

        ${cats.length ? `<section class="lb-sec">
          <div class="lb-sec-h"><h3>Explore collections</h3></div>
          <div class="lb-cols">${cats.map((c) => {
            const cnt = books.filter((x) => x.category === c).length;
            return `<button type="button" class="lb-col-pill" data-cat="${esc(c)}"><b>${esc(c)}</b><small>${cnt} book${cnt === 1 ? "" : "s"}</small></button>`;
          }).join("")}</div>
        </section>` : ""}

        ${newest.length ? `<section class="lb-sec">
          <div class="lb-sec-h"><h3>New releases</h3></div>
          <div class="lb-grid">${newest.map((b) => bookCardHtml(b)).join("")}</div>
        </section>` : ""}
      `;
    }

    root.innerHTML = `
      <header class="lb-head">
        <div>
          <h1>${name ? `Happy reading, ${esc(name)}` : "Boringo Library"}</h1>
          <p class="note" style="margin:4px 0 0">Books for clarity, discipline, and steady follow-through.</p>
        </div>
        <div class="lb-switch" role="tablist" aria-label="Library view">
          <button type="button" role="tab" aria-selected="${mode === "discover"}" class="${mode === "discover" ? "on" : ""}" data-mode="discover">Discover</button>
          <button type="button" role="tab" aria-selected="${mode === "my"}" class="${mode === "my" ? "on" : ""}" data-mode="my">My Library${myLibrary.length ? ` <em>${myLibrary.length}</em>` : ""}</button>
        </div>
      </header>
      <div class="lb-search">
        <label class="lsr big">${BC.ico("search")}<input class="in" id="lb-q" type="search" placeholder="Search title, author, or topic" value="${esc(searchQ)}" aria-label="Search books"></label>
      </div>
      <div id="lb-body">${bodyHtml}</div>
    `;
  }

  function renderDetail() {
    if (loading) { root.innerHTML = `<article class="card lb-empty"><p class="note">Loading book details…</p></article>`; return; }
    if (detailErr || !detailData?.book) {
      root.innerHTML = `<article class="card lb-empty"><h2>Book not found</h2><p class="note">${esc(detailErr || "This title is unavailable.")}</p><button type="button" class="btn sm" data-back-lib="1">&larr; Back to Library</button></article>`;
      return;
    }
    const { book: b, reviews = [], myReview, related = [], notice = "" } = detailData;
    const ext = fmtExt(b.fileName, b.mimeType);
    const metaBits = [b.category, b.pageCount ? `${b.pageCount} pages` : "", fmtDate(b.publishedAt)].filter(Boolean).join(" · ");
    const initStars = myReview?.rating || 0;

    root.innerHTML = `
      <div class="lb-det-nav"><button type="button" class="lnk" data-back-lib="1">&larr; Back to Library</button></div>
      <article class="card lb-det-hero">
        ${coverHtml(b, "lb-det-cov")}
        <div class="lb-det-info">
          <div class="lb-hero-top">
            ${priceTagHtml(b, true)}
            <small class="mu">${esc(ext)}${b.fileSize ? " · " + fmtBytes(b.fileSize) : ""}</small>
          </div>
          <h1>${esc(b.title)}</h1>
          <p class="lb-hero-auth">by ${esc(b.author || "Boringo")}</p>
          <div class="lb-hero-meta">${starsHtml(b.avgRating, b.reviewCount)}</div>
          <small class="lb-det-meta">${esc(metaBits)}</small>
          ${b.description ? `<p class="lb-det-desc">${esc(b.description)}</p>` : ""}
          ${notice ? `<div class="rmsg warn" style="margin:6px 0">${esc(notice)}</div>` : ""}
          <div class="lb-det-acts">
            ${b.hasAccess
              ? `<button type="button" class="btn sm" data-read-det="1">Read now</button>
                 <button type="button" class="btn sm o" data-dl-det="1"${busyId === b.id ? " disabled" : ""}>${busyId === b.id ? "Preparing…" : "Download " + esc(ext)}</button>
                 ${!b.reading?.added ? `<button type="button" class="btn sm o" data-add-lib="1">Add to My Library</button>` : ""}`
              : `${b.priceCents > 0 ? `<button type="button" class="btn sm" data-buy-det="1"${busyId === b.id ? " disabled" : ""}>Buy now · ${fmtUsd(b.effectivePriceCents ?? b.priceCents)}</button>` : `<button type="button" class="btn sm" data-sub-bk="1">Subscribe</button>`}
                 ${b.hasPreview ? `<button type="button" class="btn sm o" data-prev-det="1">Preview sample</button>` : ""}`}
          </div>
          ${!b.hasAccess && b.priceCents > 0 ? `<p class="lb-tier-hint">${b.discountPct === 50 ? `Your Pro 50% discount is applied (normal price ${fmtUsd(b.priceCents)}). Premium includes all books free.` : `Pro members save 50% (${fmtUsd(Math.round(b.priceCents * 0.5))}) · Premium members get every book free.`} <button type="button" class="lnk" data-sub-bk="1" style="padding:0">Compare plans</button></p>` : ""}
        </div>
      </article>

      ${b.takeaways?.length ? `<section class="card lb-det-sec">
        <h3>What you&rsquo;ll learn</h3>
        <ul class="lb-learn">${b.takeaways.map((t) => `<li>${BC.ico("check")}<span>${esc(t)}</span></li>`).join("")}</ul>
      </section>` : ""}

      ${b.hasPreview ? `<section class="card lb-det-sec">
        <div class="lb-sec-h"><h3>Sample excerpt</h3><button type="button" class="lnk" data-prev-det="1">Open reader</button></div>
        <p class="lb-excerpt-sm">${esc(String(b.previewText || "").slice(0, 420))}${String(b.previewText || "").length > 420 ? "…" : ""}</p>
      </section>` : ""}

      <section class="card lb-det-sec" id="lb-reviews">
        <div class="lb-sec-h"><h3>Reader reviews</h3><small class="mu">${reviews.length} review${reviews.length === 1 ? "" : "s"}</small></div>
        ${signedIn ? `
          <form class="lb-rev-form" id="lb-rev-f">
            <div class="lb-star-pick" role="group" aria-label="Your rating" data-val="${initStars}">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${n <= initStars ? "on" : ""}" data-star="${n}" aria-label="${n} star${n === 1 ? "" : "s"}">★</button>`).join("")}
            </div>
            <textarea class="in" id="lb-rev-txt" rows="2" maxlength="1000" placeholder="Share an honest note about this book (optional)">${esc(myReview?.body || "")}</textarea>
            <button type="submit" class="btn sm" style="align-self:flex-start">${myReview ? "Update review" : "Post review"}</button>
          </form>` : `<p class="note" style="margin:0 0 12px"><button type="button" class="lnk" data-signin="1" style="padding:0">Sign in</button> to leave a rating or review.</p>`}

        ${reviews.length ? `<div class="lb-rev-list">${reviews.map((rv) => `<div class="lb-rev-item">
          <div class="lb-rev-h">
            <b>${esc(rv.authorName)}${rv.verifiedPurchase ? ` <span class="lb-tag ok">Verified purchase</span>` : ""}</b>
            <small>${fmtDate(rv.updatedAt || rv.createdAt)}</small>
          </div>
          <div class="lb-st">${"★".repeat(rv.rating)}${"☆".repeat(5 - rv.rating)}</div>
          ${rv.body ? `<p>${esc(rv.body)}</p>` : ""}
        </div>`).join("")}</div>` : `<p class="note" style="margin:6px 0 0">No reviews yet. Honest reader notes will appear here.</p>`}
      </section>

      ${related.length ? `<section class="lb-sec">
        <div class="lb-sec-h"><h3>Related books</h3></div>
        <div class="lb-shelf">${related.map((r) => bookCardHtml(r)).join("")}</div>
      </section>` : ""}
    `;

    const form = root.querySelector("#lb-rev-f");
    if (form) {
      let chosen = initStars;
      form.querySelectorAll("[data-star]").forEach((sb) => sb.onclick = () => {
        chosen = Number(sb.dataset.star);
        form.querySelectorAll("[data-star]").forEach((x) => x.classList.toggle("on", Number(x.dataset.star) <= chosen));
      });
      form.onsubmit = async (ev) => {
        ev.preventDefault();
        if (!chosen) return toast("Select 1 to 5 stars first.");
        try {
          const res = await fetch(`/api/library/${encodeURIComponent(b.id)}/review`, {
            method: "POST",
            headers: authHeaders({ "content-type": "application/json" }),
            body: JSON.stringify({ rating: chosen, body: form.querySelector("#lb-rev-txt")?.value || "" }),
          });
          const d = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(d.error || "Could not save review.");
          toast(myReview ? "Review updated" : "Review posted");
          fetchDetail(b.id);
        } catch (err) { toast(err.message); }
      };
    }
  }

  function render() {
    if (routeBookId()) renderDetail();
    else renderHome();
  }

  on(root, "click", (ev) => {
    if (ev.target.closest("[data-read-bk]")) { const b = books.find((x) => x.id === ev.target.closest("[data-read-bk]").dataset.readBk); if (b) { saveReading(b, { added: true, progressPct: b.reading?.progressPct || 0, currentPage: b.reading?.currentPage || 0 }); openReaderModal(b, false); } return; }
    if (ev.target.closest("[data-prev-bk]")) { const id = ev.target.closest("[data-prev-bk]").dataset.prevBk; navigate(`/library/${id}`); return; }
    if (ev.target.closest("[data-dl-bk]")) { const b = books.find((x) => x.id === ev.target.closest("[data-dl-bk]").dataset.dlBk); if (b) protectedDownload(b); return; }
    if (ev.target.closest("[data-buy-bk]")) { const b = books.find((x) => x.id === ev.target.closest("[data-buy-bk]").dataset.buyBk); if (b) buyBook(b); return; }
    if (ev.target.closest("[data-sub-bk]")) return openPlanSheet();
    if (ev.target.closest("[data-signin]")) return openAuthSheet({ onDone: () => syncRoute() });
    if (ev.target.closest("[data-back-lib]")) return navigate("/library");
    if (ev.target.closest("[data-read-det]") && detailData?.book) { openReaderModal(detailData.book, false); return; }
    if (ev.target.closest("[data-prev-det]") && detailData?.book) { openReaderModal(detailData.book, true); return; }
    if (ev.target.closest("[data-dl-det]") && detailData?.book) { protectedDownload(detailData.book); return; }
    if (ev.target.closest("[data-buy-det]") && detailData?.book) { buyBook(detailData.book); return; }
    if (ev.target.closest("[data-add-lib]") && detailData?.book) { saveReading(detailData.book, { added: true, progressPct: detailData.book.reading?.progressPct || 0, currentPage: detailData.book.reading?.currentPage || 0 }); return; }
    const ob = ev.target.closest("[data-open-bk]");
    if (ob) { navigate(`/library/${ob.dataset.openBk}`); return; }
    const md = ev.target.closest("[data-mode]");
    if (md) { mode = md.dataset.mode; render(); return; }
    const ct = ev.target.closest("[data-cat]");
    if (ct) { selCat = ct.dataset.cat; mode = "discover"; render(); return; }
    if (ev.target.closest("[data-clear]")) { searchQ = ""; selCat = "all"; render(); return; }
    if (ev.target.closest("[data-retry]")) return syncRoute();
  });

  on(root, "keydown", (ev) => {
    const ob = ev.target.closest("[data-open-bk]");
    if (ob && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); navigate(`/library/${ob.dataset.openBk}`); }
  });

  on(root, "input", (ev) => {
    if (ev.target.id !== "lb-q") return;
    searchQ = ev.target.value;
    mode = "discover";
    renderHome();
    const inp = root.querySelector("#lb-q");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  });

  const onPop = () => { if (document.body.dataset.p === "library") syncRoute(); };
  addEventListener("popstate", onPop);
  cleanups.push(() => removeEventListener("popstate", onPop));
  cleanups.push(onSync(() => syncRoute()));

  syncRoute();
  return () => cleanups.forEach((fn) => fn());
}
