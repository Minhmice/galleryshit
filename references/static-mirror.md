# 1:1 Faithful Clone of Static Build Sites: Full Asset Mirroring

> Applies to: **Astro / Vite SSG / Hugo / Eleventy / any site that ships client runtime output as downloadable static assets**—even heavy frontends with WebGL/Canvas/Gaussian splatting.
> Does not apply to: true server-side rendering / data-driven SPAs (business data behind APIs) → use `network-capture.mjs` for API stubs, not this path.

## Core Insight (Why This Achieves 1:1)
For these sites, "**the real source isn't on GitHub**," but **the deployed static assets are the truth**: HTML + bundled JS + CSS + runtime-fetched binaries (`.sog`/`.buf`/`.wasm`/`.riv`/fonts/images/video). Mirror those **as-is** and serve from the web root, and you run **real code + real assets**—not a rebuild—so you get byte-for-byte 1:1, including the original site's bugs and quirks.

This extends the "real source first" rule for static sites: **for static sites, "getting the real source" = "mirroring the full deployed asset set."**

> ⚠️ Decision-tree pitfall: Don't see `astro:true` and jump to "find the source theme on a theme marketplace"—that only applies to sites **using off-the-shelf open-source themes**. **Custom Astro sites (e.g. Lusion oryzo.ai) have no purchasable theme**; the correct path is full mirroring per this doc.

## Why You Must Use "Real Browser Full-Scroll Capture," Not Just grep / wget
- Binaries like `.buf`/`.sog`/`.riv` are **fetched by JS at runtime based on scroll progress**, and URLs are often **dynamically assembled in code** → grepping the bundle misses them; `wget --mirror` won't find them either (it only follows static HTML links).
- The only reliable approach: **real browser load + scroll from top to bottom**, record every **actually fired network request**, then mirror from that "actual request list."

## One-Command Script
```bash
node /Users/jane/.shared-skills/web-clone/scripts/mirror-site.mjs \
  --url https://<site>/ \
  --out ~/projects/website-clones/<site-name>-clone
```
Outputs:
- `<out>/site/…`: mirrored **same-origin** assets (paths preserved; directory URLs stored as `index.html`)
- `<out>/own-asset-urls.txt`: same-origin asset manifest
- `<out>/third-party.json`: third-party hosts + **webfont CSS to self-host** (Typekit/Google) hints
- `<out>/mirror-manifest.json`: all requests + status

The script uses real browser full-scroll capture + downloads via the browser network stack (cookies/TUN/proxy match the page).

## Manual Finish After Mirroring (Make It Run Offline 1:1)
The script only moves same-origin assets and does not auto-rewrite—**handle third parties manually per `third-party.json`**:

1. **Self-host domain-locked fonts (most common = Adobe Typekit)**
   Typekit kits lock authorized domains; remote `@import` after a domain change may not render → self-host:
   ```bash
   # ① Download kit CSS (direct; typekit often blocked by proxy → don't use proxy)
   curl -sL -A "Mozilla/5.0 …Chrome…" -e "https://<site>/" "https://use.typekit.net/<kit>.css" -o site/typekit/kit.css
   # ② From kit.css @font-face src, extract use.typekit.net/af/... font URLs; download each to site/typekit/fonts/
   #    Same font, 3 suffixes: /l=woff2  /d=woff  /a=otf (verify by magic bytes wOF2/wOFF/0x00010000, not filenames)
   # ③ Write local @font-face (relative url + keep format hints), see below
   ```
   Local `@font-face`:
   ```css
   @font-face{ font-family:"<same-name>"; src:url("./fonts/x.woff2") format("woff2"),
     url("./fonts/x.woff") format("woff"), url("./fonts/x.otf") format("opentype");
     font-display:swap; font-weight:<original-range>; }
   ```
   Then point references to local—**note Typekit is often the first line of main CSS `@import"https://use.typekit.net/<kit>.css"`, not an HTML `<link>`**:
   ```bash
   perl -0pi -e 's{\@import"https://use\.typekit\.net/<kit>\.css"}{\@import"/typekit/kit-local.css"}g' site/_astro/<main>.css
   ```

2. **Remove tracking**: cloudflare beacon / GA / pixels—surgically cut `<script>` tags.

3. **Public CDNs (Rive wasm@unpkg / third-party players)**: public CDNs load cross-origin fine when local server + online → can leave online (breaks offline; note in NOTES). For full offline, mirror them too and rewrite injection points.

4. **Vimeo/YouTube embeds**: iframes play online; unavailable offline → usually not core above-the-fold; note in NOTES.

## Serve + Verify
```bash
# Prefer a Next.js app that serves the mirrored `site/` as static public assets (or rewrite into app/).
# Do not use Vite or `python -m http.server` as the default run path.
cd ~/projects/website-clones/<site-name>-clone
npm install
npm run dev
```
Root-relative paths (`/_astro`, `/models`, …) must still resolve from the web root (map `site/` → Next.js `public/` or equivalent).

Then follow SKILL.md Step 5: browser with 0 console errors + `visual-diff.mjs` pixel compare against original. For heavy WebGL sites, **scroll to each section for screenshots** (static full-page shots miss scroll-triggered GL frames).

## Worked Example: oryzo.ai (Lusion, L6)
- 135 same-origin assets (HTML+bundle+CSS + 25×`.buf` geometry/camera animation + 2×`.sog` Gaussian splats + sort wasm + `.riv` + MSDF + fonts + 80+ images)
- Only rewrites: Typekit `@import` → local self-hosted halyard + removed cloudflare beacon
- Result: `scrollHeight` exact match, **0 console errors**, hero pixel diff **36/1.3M (5/5)**
- Left online: Vimeo gallery videos + unpkg Rive wasm (non-core)
- Full record: `~/projects/website-clones/oryzo-clone/` (NOTES.md + TEARDOWN.md)
