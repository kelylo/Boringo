# Boringo — SEO & AI Search Ranking Guide (Google, ChatGPT, Perplexity, Claude & Bing)

**Live domain:** `https://boringo.pages.dev/`  
**Version:** Boringo V2.06  
**Last updated:** 2026-12-29

---

## 1. What Is Already Built Into Your Boringo PWA

Modern search discovery covers **both traditional SEO (Google, Bing)** and **Generative/Answer Engine Optimization — GEO/AEO (ChatGPT Search, Perplexity, Claude, Google AI Overviews)**. All of the following are already wired into `boringo-upload/` and `boringo-upload.zip`:

| File / Feature | Purpose |
|---|---|
| `robots.txt` | Explicitly welcomes `Googlebot`, `Bingbot`, `Applebot`, `DuckDuckBot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `Google-Extended`, and `Meta-ExternalAgent`. Blocks private `/api/` and `/offline.html`. |
| `sitemap.xml` | Standard XML sitemap listing `/`, `/about.html`, `/brand.html`, `/privacy.html`, and `/terms.html` with `lastmod` and priorities. |
| `llms.txt` | Concise `llmstxt.org`-spec Markdown map giving AI agents an instant clean directory of Boringo. |
| `llms-full.txt` | Full plain-text product, feature, privacy, and FAQ reference guide optimized for AI answer engines to quote accurately. |
| `about.html` | **Zero-JavaScript static SEO & AEO landing page** with clear direct-answer blocks, 8 real FAQs, and JSON-LD `@graph` (`WebApplication` + `BreadcrumbList` + `FAQPage`). Crawlers that don't execute JS still read everything immediately. |
| `index.html` SEO Upgrade | Updated `<title>`, `<meta name="description">`, canonical URL, `llms.txt` alternate link, full Open Graph & Twitter Card tags, factual JSON-LD `@graph` (`WebSite` + `Organization` + `SoftwareApplication` + `FAQPage`), and a progressive `#seo-fallback` block automatically removed the instant the interactive app mounts. |
| `icons/og-image.png` | Crisp `1200×630` Warm Coral + Cream Liquid Glass social preview card for Google, X/Twitter, WhatsApp, Telegram, Discord, and LinkedIn shares. |
| `_headers` & `sw.js` | Proper MIME types (`text/plain`, `application/xml`, `image/png`) and service worker exclusions so crawler files and `/about.html` are never replaced by the SPA shell. |

> **Honest note about `llms.txt`:** Major search engines treat `llms.txt` as optional rather than a direct ranking factor on its own. Combined with `about.html`, valid JSON-LD, `robots.txt`, and `sitemap.xml`, it gives AI agents clean, accurate facts about Boringo.

---

## 2. Step-by-Step Checklist After Uploading to Cloudflare

### Step 1 — Verify the live files (2 minutes)
Open each URL in your browser after uploading `boringo-upload.zip`:
1. `https://boringo.pages.dev/robots.txt`
2. `https://boringo.pages.dev/sitemap.xml`
3. `https://boringo.pages.dev/llms.txt`
4. `https://boringo.pages.dev/llms-full.txt`
5. `https://boringo.pages.dev/about.html`
6. `https://boringo.pages.dev/icons/og-image.png`

### Step 2 — Submit to Google Search Console (5 minutes)
1. Visit [search.google.com/search-console](https://search.google.com/search-console).
2. Add a **URL prefix** property: `https://boringo.pages.dev/`.
3. Verify ownership using the **HTML tag** method (or DNS if you move to a custom domain later).
4. Open **Sitemaps** → submit `https://boringo.pages.dev/sitemap.xml`.
5. Use **URL Inspection** → enter `https://boringo.pages.dev/` and `https://boringo.pages.dev/about.html` → click **Request Indexing**.

### Step 3 — Submit to Bing Webmaster Tools (critical for ChatGPT Search!)
**ChatGPT Search relies heavily on Bing's search index.**
1. Visit [bing.com/webmasters](https://www.bing.com/webmasters).
2. Click **Import from Google Search Console** (1-click sync of your verified property & sitemap).
3. Verify `https://boringo.pages.dev/sitemap.xml` shows **Success**.

### Step 4 — Check Rich Results & Social Previews
- Test `https://boringo.pages.dev/` and `https://boringo.pages.dev/about.html` in [Google Rich Results Test](https://search.google.com/test/rich-results) to confirm zero JSON-LD errors.
- Share `https://boringo.pages.dev/` in Telegram or WhatsApp once to verify the `1200×630` `og-image.png` preview card appears cleanly.

### Step 5 — Check Cloudflare Bot Settings
In your Cloudflare Dashboard → **Security → Bots**:
- Make sure aggressive bot blocking is NOT blocking `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, or `Claude-User`.

### Step 6 — Build Off-Site Entity Authority (what actually moves AI citations!)
LLMs (ChatGPT, Perplexity, Gemini, Claude) cite products that appear consistently across reputable third-party pages. Keep the exact name **`Boringo`** and URL **`https://boringo.pages.dev/`** everywhere:
- Submit to **Product Hunt**, **AlternativeTo**, **SaaSHub**, and **BetaList**.
- Create a short public **GitHub README** or landing post linking to `https://boringo.pages.dev/`.
- Post genuine updates on **Reddit** (e.g., `r/SideProject`, `r/PWA`, `r/ProductivityApps`), **X**, and **LinkedIn**.
- Consider buying a custom domain later (e.g., `boringo.app` or `getboringo.com`) — custom domains build stronger long-term brand trust than `*.pages.dev`.
