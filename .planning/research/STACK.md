# Stack Research

**Domain:** Local component-library gallery + Node extraction/sync for website-clone artifacts  
**Researched:** 2026-07-18  
**Confidence:** HIGH (display app); HIGH (Playwright pipeline); MEDIUM (preview isolation details for mixed HTML/React artifacts)

## DECISION OVERRIDE (2026-07-18)

User rejected the Vite SPA recommendation. **Locked stack:**

| Technology | Version policy | Purpose |
|------------|----------------|---------|
| **Next.js** | `next@latest` (snapshot: `16.2.10`) | Gallery app + default post-clone run path (`npm run next`) |
| **React / React DOM** | `@latest` (snapshot: `19.2.7`) | UI |
| **TypeScript** | `@latest` (snapshot: `7.0.2`) | Types |
| **Tailwind CSS** | `@latest` (snapshot: `4.3.3`) + `@tailwindcss/postcss@latest` | Styling (Next.js PostCSS path, not `@tailwindcss/vite`) |
| **Node ESM scripts** | existing `scripts/*.mjs` | Extract + sync CLIs (Playwright + cheerio + Zod) — unchanged |

**Do not use:** Vite, CRA, or `python -m http.server` / static HTML as the default run path for gallery or clone projects.

Historical Vite research below is superseded for the display app; extract/sync CLI recommendations still apply.

---

## Recommended Stack (superseded for gallery — kept for extract/sync)

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Vite** | `^8.1` (verified `8.1.5`) | Dev server + static build for the gallery | Fastest local DX for a display-only SPA; already scaffolds `demo/`; Rolldown-based production builds. Official Node requirement: `^20.19 \|\| >=22.12`. |
| **React** | `^19.2` (verified `19.2.7`) | Gallery UI + sidebar chrome | Matches `demo/`; ecosystem default for component catalogs; works with Tailwind v4 + Vite plugin-react 6. |
| **TypeScript** | `~6.0` (demo pin; npm latest `7.0.2`) | Types for app + shared artifact schemas | Stick with demo’s `~6.0.2` for toolchain calm; treat TS 7 as optional later once Vite/ESLint plugins advertise full support. |
| **Tailwind CSS** | `^4.3` (verified `4.3.3`) | Gallery chrome + taxonomy menu styling | Official install path is `@tailwindcss/vite` + `@import "tailwindcss"` — no PostCSS config required. Aligns with 21st-sidebar / shadcn-era demos. |
| **@tailwindcss/vite** | `^4.3` (verified `4.3.3`) | Vite plugin for Tailwind v4 | Current recommended integration; peer-compatible with Vite 5–8. |
| **@vitejs/plugin-react** | `^6.0` (verified `6.0.3`) | JSX/TSX transform | Required Vite 8 peer; React Compiler optional later, not needed for v1 gallery. |
| **Node.js ESM scripts** | Node `>=22.12` (or `20.19+`) | Extract + sync CLIs beside existing `scripts/*.mjs` | Keep skill scripts as plain ESM `.mjs` (no Nest/Express). Matches recon/mirror/probe style already in repo. |
| **Playwright** | `^1.61` (verified `1.61.1`) | Rendered DOM + screenshots for extraction | Already loaded via `scripts/lib/playwright-loader.mjs`; standard for JS-heavy clone targets. Do not add Puppeteer. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **react-router-dom** | `^7.18` (verified `7.18.1`) | Gallery ↔ category ↔ component routes | Vite SPA **declarative/data** mode only — not React Router Framework (`@react-router/dev`). Nested layout + `Outlet` for sidebar shell. |
| **lucide-react** | `^1.25` (verified `1.25.0`) | Icons in nested taxonomy menu | Already in `demo/`; matches 21st-style sidebar. |
| **clsx** + **tailwind-merge** | `clsx@^2.1`, `tailwind-merge@^3.6` | `cn()` for conditional classes | Gallery chrome; avoid pulling full CVA/shadcn unless you add design-system primitives later. |
| **cheerio** | `^1.2` (verified `1.2.0`) | Fast HTML parse of mirrored / `page.content()` HTML | After Playwright (or static mirror) yields HTML — selector-based component cuts. |
| **zod** | `^4.4` (verified `4.4.3`) | Validate component artifact + library index JSON | Stable Zod 4; greenfield schemas should start on v4, not v3. |
| **fast-glob** | `^3.3` (verified `3.3.3`) | Discover per-clone component folders on sync | Sync CLI walks clone hubs → site library. |
| **commander** | `^15` (verified `15.0.0`) | CLI flags for new extract/sync scripts | Prefer for *new* scripts; existing scripts can keep hand-rolled argv until touched. |
| **node-html-parser** | `^9` (verified `9.0.0`) | Optional lighter HTML parse | Prefer cheerio first (jQuery API familiarity); switch only if cheerio is too heavy for a hot path. |

### Preview & Isolation (gallery)

| Approach | When | Confidence |
|----------|------|------------|
| **`iframe` + `srcdoc`** (HTML/CSS/asset bundle) | Default for extracted clone snippets — hard CSS + JS isolation so host Tailwind cannot leak into previews | HIGH |
| **In-app React mount** (no iframe) | Trusted first-party gallery chrome / demo sidebar components only | HIGH |
| **Shadow DOM** | Soft CSS isolation when iframe is too heavy *and* code is trusted | MEDIUM — does **not** isolate JS |
| **Sandpack / Sucrase runtime transpile** | Defer — only if you must live-edit unknown React JSX in-browser | LOW priority for v1 |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **oxlint** | Lint gallery (`demo` already uses it) | Faster than ESLint for local app; keep skill scripts lightly linted or shared config later. |
| **Vitest** (`^4.1` available) | Unit-test Zod schemas + sync path mapping | Add when extract/sync have non-trivial transforms — not blocking MVP UI. |
| **Playwright Test** | Optional visual regression of gallery chrome | Same Playwright major as skill scripts; do not conflate with clone probes. |
| **Root vs `demo/` packages** | Split concerns | Gallery deps live in `demo/package.json` (or future `site/`). Skill extract/sync deps: either root `package.json` or `scripts/package.json` — avoid forcing Playwright into the Vite app bundle. |

## Installation

```bash
# --- Display app (extend demo/ or site/) ---
cd demo
npm install react@^19.2 react-dom@^19.2 react-router-dom@^7.18 lucide-react clsx tailwind-merge
npm install -D vite@^8.1 @vitejs/plugin-react@^6 typescript@~6.0 \
  @types/react @types/react-dom @types/node \
  tailwindcss@^4.3 @tailwindcss/vite@^4.3 oxlint

# --- Skill extract + sync (repo root or scripts workspace) ---
npm install -D playwright@^1.61 cheerio@^1.2 zod@^4.4 fast-glob@^3.3 commander@^15
# Browsers (once per machine / CI image):
npx playwright install chromium
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Custom Vite gallery** | **Storybook 10** (`@storybook/react-vite` `10.5.x`) | Later, if you publish a *authored* design system with CSF stories, a11y addons, Chromatic. Wrong fit for v1: taxonomy comes from `components.md` + synced clone artifacts, not hand-written stories; no docs/MDX requirement; display-only. |
| **Custom Vite gallery** | **Ladle / Jogak** | Faster Storybook-likes; still story-file oriented. Only if you insist on CSF without Storybook weight. |
| **Vite SPA** | **Next.js / React Router Framework** | Need SSR, auth, or multi-user hosting. Out of scope (local personal library). |
| **iframe srcdoc preview** | **@codesandbox/sandpack-react** (`2.20.x`) | Live code editor + multi-file React playground. Heavy; add only if interactive code editing becomes a requirement. |
| **cheerio after Playwright** | **page.$$eval only** | Fine for simple extractions DOM metrics; cheerio wins for multi-pass HTML rewriting and writing artifact files offline. |
| **Playwright** | **Puppeteer** | Never — skill already standardizes on Playwright. |
| **Zod 4** | **Zod 3** | Only if sharing schemas with a locked Zod-3-only consumer (none here). |
| **TypeScript ~6** | **TypeScript 7** (`7.0.2`) | After confirming oxlint/Vite template support; optional bump mid-milestone. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Storybook as the product UI** | Manager iframe, story discovery, and addon model fight a `components.md`-driven nested menu fed by synced JSON/folders. Overhead without docs/a11y/Chromatic goals. | Custom Vite + React gallery reading the site library |
| **Next.js / Remix / full RR Framework mode** | SSR, file-route conventions, and deploy assumptions add cost for a local static viewer | Vite SPA + `react-router-dom` |
| **Create React App / Webpack** | Abandoned DX; slow HMR; conflicts with Tailwind v4 Vite path | Vite 8 |
| **Tailwind v3 + PostCSS + `tailwind.config.js`** | Superseded for new Vite apps; extra config surface | Tailwind v4 + `@tailwindcss/vite` |
| **Puppeteer / Selenium** | Duplicate browser stack; skill already uses Playwright | Playwright |
| **BullMQ / Redis / Express job API** | SaaS crawl-queue pattern (e.g. VibeUI-style). Overkill for local skill CLI | Sync CLI invoked after clone |
| **Electron / Tauri** | Desktop shell unnecessary for `npm run dev` gallery | Browser against Vite |
| **Auto-publishing npm design-system packages** | Explicitly out of scope for v1 | Folder artifacts + gallery preview |
| **Sandpack / online CDNs as default preview** | Network dependency + weight for offline clone library | Static `srcdoc` iframe from local artifacts |
| **Scoring / audit UI libraries** | Product decision: preview only | — |

## Stack Patterns by Variant

**If artifacts are mostly static HTML/CSS from mirrors:**
- Extract with Playwright (or reuse mirror HTML) → cheerio slice → write `preview.html` + `styles.css` + `meta.json`
- Gallery preview = sandboxed iframe `srcdoc` (or `src` to static file under `public/library/...`)
- Because: matches clone skill outputs; strongest style isolation

**If artifacts include trusted React/Tailwind components (like `demo/src/components/*`):**
- Import as normal React modules; route-level preview pane
- Because: no isolation needed for first-party code; HMR works

**If you later need Storybook:**
- Keep Storybook as a *dev tool* for authored UI chrome only — do not replace the taxonomy gallery
- Because: two audiences (design-system authors vs clone-library browser)

**If monorepo packaging becomes painful:**
- Promote `demo/` → `apps/gallery` and `scripts/` → `packages/clone-skill` with a root workspace
- Because: separate Vite app deps from Playwright; not required on day one

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `vite@8.x` | `@vitejs/plugin-react@6`, `@tailwindcss/vite@4.3`, Node `20.19+` / `22.12+` | Verified peers from npm (2026-07-18) |
| `tailwindcss@4.3` | `@tailwindcss/vite@4.3` | Install both; CSS entry is `@import "tailwindcss"` |
| `react@19.2` | `react-dom@19.2`, `@types/react@19.2` | Keep versions aligned |
| `react-router-dom@7.18` | `react@19` | Use SPA declarative routes; ignore `react-router@8` Framework path unless you intentionally migrate |
| `playwright@1.61` | Existing `playwright-loader.mjs` | Keep Chromium channel fallback as today |
| `zod@4` | TypeScript 5.5+ (TS 6 OK) | Greenfield schemas on v4 |
| `typescript@~6.0` | Vite 8 + plugin-react 6 | Prefer over npm `typescript@7` until demo template bumps |

## Decision Summary (prescriptive)

1. **Display app = Vite 8 + React 19 + TypeScript ~6 + Tailwind 4** — extend `demo/`, do not greenfield Next.  
2. **Custom gallery, not Storybook** — nested menu from `components.md` + library index; Storybook is a future optional authoring tool only.  
3. **Routing = `react-router-dom` v7** — sidebar layout + nested category/component routes.  
4. **Preview isolation = iframe `srcdoc`/static URL by default** — required so extracted clone CSS cannot fight gallery Tailwind.  
5. **Extract/sync = Node ESM + Playwright + cheerio + Zod + fast-glob** — same stack family as existing skill scripts; CLI-owned, never called from the website.  

## Sources

- `demo/package.json` — existing Vite/React/Tailwind/oxlint pins (HIGH)  
- [Tailwind CSS — Install with Vite](https://tailwindcss.com/docs/installation/using-vite) — `@tailwindcss/vite` + `@import "tailwindcss"` (HIGH)  
- [Vite Getting Started](https://vite.dev/guide/) — Vite 8, Node engines (HIGH)  
- npm registry queries 2026-07-18 — versions for vite, react, tailwindcss, playwright, react-router-dom, cheerio, zod, storybook, sandpack (HIGH)  
- [Zod v4 release notes](https://zod.dev/v4) — Zod 4 stable (HIGH)  
- [React Router home / modes](https://reactrouter.com/home) — Framework vs SPA modes (HIGH)  
- Storybook vs Ladle/Histoire ecosystem writeups — Storybook for design-system docs; Ladle for lightweight CSF (MEDIUM — not primary path)  
- Playwright + Cheerio scrape guides — render then parse pattern (MEDIUM for product fit; HIGH as technique)  
- PROJECT.md / components.md / 21st-sidebar design spec — product constraints driving “custom gallery + skill CLI” (HIGH)

---
*Stack research for: component-library viewer + website-clone component extraction*  
*Researched: 2026-07-18*
