# Phase 1: Next.js Gallery Shell & Isolated Preview - Research

**Researched:** 2026-07-19
**Domain:** Next.js App Router gallery shell, taxonomy-driven sidebar, iframe-isolated fixture preview
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Gallery is a normal Next.js app at the **repository root** with `src/` layout (`src/app/…`).
- **D-02:** Do **not** treat the Vite `demo/` app as the product path — port sidebar UI/behavior into Next `src/`; ignore demo as the runtime.
- **D-03:** Keep the demo `ComponentsSidebar` visual language and behavior (sticky chrome, sections, category items, search, agents card if present) — **do not redesign**.
- **D-04:** Rename product chrome to **Gallery** (e.g. “Components” → “Gallery”); drop 21st marketing branding where it conflicts.
- **D-05:** Sidebar **content/data** comes from `components.md` — full Top nav + Marketing Blocks + UI Components lists (written from demo `categories.ts` into `components.md`).
- **D-06:** Previews use an **iframe** whose `src` is a **Next.js route** `/preview/[id]` that serves the fixture HTML document (not `srcdoc`-only).
- **D-07:** Phase 1 includes **full sidebar coverage** — every taxonomy item in `components.md` has a library/fixture entry; stub/minimal HTML is OK where no real extract exists yet.
- **D-08:** Empty/stub slots remain visible in the menu; do not hide unused taxonomy types.
- **D-09:** Keep the existing **sidebar search** (including `/` focus behavior from the demo).
- **D-10:** Also add a **⌘K / Ctrl+K command palette** on top of sidebar search.

### Claude's Discretion
- Exact Next.js App Router folder layout under `src/app` (route groups, layout nesting) as long as D-01/D-06 hold.
- Stub fixture visual style (minimal HTML/CSS) as long as isolation and routing work.
- Whether agents card stays, is renamed, or is lightly rewired for Gallery — keep chrome unless it hard-codes 21st clone CTAs; no clone actions.

### Deferred Ideas (OUT OF SCOPE)
- Real extract/sync pipelines — Phases 2–3
- Replacing stub fixtures with extracted packages — Phase 3
- Skill docs / post-clone Next run path hardening — Phase 4 (partially already in skill docs)
- Interaction-state previews, scoring, clone UI — out of scope / later
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| GAL-01 | Navigate complex sidebar covering all `components.md` categories/types; empty slots visible | Typed taxonomy from `components.md` + demo icon map; never filter out stub items; full fixture coverage (~81 ids) |
| GAL-03 | Isolated component preview (iframe sandboxed from gallery chrome) | `/preview/[id]` as **Route Handler** returning `text/html` (no React layout/CSS bleed); detail pane `<iframe src="/preview/[id]">` |
| GAL-04 | Detail shows preview + provenance metadata only | `ComponentDetail` = `PreviewFrame` + Id/Taxonomy/Source; omit scores and clone/recon CTAs |
| GAL-05 | Search/filter + deep-link to component route | Keep demo `filterSections` + `/` hotkey; add ⌘K palette; deep link `/c/[id]` via App Router |
| GAL-06 | Next.js App Router gallery (not Vite) | Root `create-next-app` / hand-scaffold with `next@latest` + Tailwind v4 PostCSS; run via `npm run next` |
</phase_requirements>

## Summary

Phase 1 is a **display-only Next.js App Router shell** at the repo root. Port the loved `demo/` sidebar DNA into `src/`, drive the menu from the full `components.md` taxonomy (~81 items), and prove preview isolation with fixture HTML served at `/preview/[id]`. There is no root `package.json` today — scaffolding into this non-empty skill repo is the first planning hazard (create-next-app expects an empty dir). Do **not** run or extend the Vite `demo/` as the product path.

The critical isolation insight: a React `page.tsx` under `/preview/[id]` **inherits** `src/app/layout.tsx` + `globals.css`, which defeats iframe isolation. Serve fixture HTML from a **Route Handler** (`route.ts`) that returns a bare `text/html` Response — Next.js documents that Route Handlers do not participate in layouts. Detail UI at `/c/[id]` hosts `<iframe src={/preview/${id}} />` plus provenance only.

**Primary recommendation:** Scaffold Next at repo root into `src/` (temp-dir create-next-app + move, or hand equivalent), port sidebar as Client Components, author typed taxonomy + full stub library, isolate previews via `/preview/[id]/route.ts`, and add a minimal ⌘K palette without shadcn.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Gallery chrome + taxonomy sidebar | Browser / Client | Frontend Server (SSR shell) | Interactive filter, collapse, hotkeys; layout shell can be RSC wrapping client sidebar |
| Deep-link routes (`/`, `/c/[id]`) | Frontend Server (SSR) | Browser / Client | App Router file routes; active state from `params` / `usePathname` |
| Fixture HTML delivery `/preview/[id]` | Frontend Server (Route Handler) | CDN / Static | Bare HTML Response; no gallery layout; fixtures live on disk under library/ |
| Library index + meta provenance | Database / Storage (filesystem) | Frontend Server | Read `library/index.json` + fixture folders; no DB |
| ⌘K command palette | Browser / Client | — | Keyboard overlay + navigate |
| Extract / sync / clone | API / Backend (CLI) | — | Out of phase — skill scripts only |
| Playwright probes | — | — | Unrelated; must not enter Next bundle |

## Project Constraints (from .cursor/rules/)

From workspace graphify rule (`graphify.mdc`):

- Before architecture answers, consult `graphify-out/GRAPH_REPORT.md` (done — graph is demo-centric and thin; not a Next architecture map).
- After modifying code files, rebuild graph via `python3 -c "from graphify.watch import _rebuild_code; from pathlib import Path; _rebuild_code(Path('.'))"`.
- Prefer `graphify-out/wiki/index.md` when present (not present for this research).

No project-local `.cursor/rules/` directory and no project skills under `.claude/skills/` or `.agents/skills/`.

## Standard Stack

### Core

| Library | Version (npm, 2026-07-19) | Purpose | Why Standard |
|---------|---------------------------|---------|--------------|
| `next` | `16.2.10` | App Router gallery + `/preview` Route Handler | Locked STACK override + GAL-06 `[VERIFIED: npm registry]` `[CITED: nextjs.org/docs]` |
| `react` / `react-dom` | `19.2.7` | UI | Peers of Next 16; matches demo `[VERIFIED: npm registry]` |
| `typescript` | `7.0.2` | Types | STACK `@latest` policy `[VERIFIED: npm registry]` |
| `tailwindcss` | `4.3.3` | Utility CSS + `@theme` OKLCH tokens | UI-SPEC / demo DNA `[VERIFIED: npm registry]` `[CITED: tailwindcss.com/docs/installation/framework-guides/nextjs]` |
| `@tailwindcss/postcss` | `4.3.3` | Tailwind v4 PostCSS plugin for Next | Official Next install path (not `@tailwindcss/vite`) `[VERIFIED: npm registry]` `[CITED: tailwindcss.com]` |
| `postcss` | `8.5.19` | PostCSS host for Tailwind plugin | Required by Tailwind Next guide `[VERIFIED: npm registry]` |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `lucide-react` | `1.25.0` | Sidebar icons | Port `demo/src/lib/icons.ts` `[VERIFIED: npm registry]` |
| `clsx` | `2.1.1` | `cn()` helper | Port `demo/src/lib/cn.ts` (demo uses clsx only) `[VERIFIED: npm registry]` |
| `tailwind-merge` | `3.6.0` | Optional `cn()` upgrade | Only if conflicting utility classes appear; not required to match demo `[VERIFIED: npm registry]` |
| `cmdk` | `1.1.1` | Optional command palette primitives | Acceptable if a11y keyboard list needed; prefer hand-roll first (discretion) `[VERIFIED: npm registry]` |
| `zod` | `4.4.3` | Optional `index.json` schema | Thin Phase-1 fixture index foreshadowing Phase 3 — optional not blocking `[VERIFIED: npm registry]` |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Route Handler `/preview/[id]` | `public/library/.../preview.html` + iframe `src` | Static is simpler but breaks locked URL shape unless rewritten; Route Handler keeps `/preview/[id]` and foreshadows dynamic extracts |
| Route Handler | React `page.tsx` with empty layout | **Reject** — root `globals.css` still applies; isolation fails |
| Hand-rolled ⌘K | `cmdk` | cmdk wins for listbox a11y; hand-roll wins for zero new surface / DNA match |
| Typed `taxonomy.ts` handport | Runtime markdown parse of `components.md` | Parse loses icon map; handport + label count assert is safer for Phase 1 |
| Tailwind PostCSS | Keep Vite demo | Locked product path is Next root — Vite is port source only |

**Installation (after scaffold files exist at repo root):**

```bash
npm install next@latest react@latest react-dom@latest
npm install lucide-react clsx
npm install -D typescript@latest @types/react @types/react-dom @types/node \
  tailwindcss@latest @tailwindcss/postcss@latest postcss
# optional:
npm install cmdk zod
npm install -D tailwind-merge
```

**create-next-app note:** Repo root is **non-empty** (skill `scripts/`, `demo/`, `.planning/`, existing `CLAUDE.md`). Do **not** expect `npx create-next-app@latest .` to succeed without an empty target. Recommended:

```bash
# 1) Scaffold to a temp folder (protect existing git + CLAUDE.md)
npx create-next-app@latest .tmp-gallery \
  --typescript --tailwind --eslint --app --src-dir \
  --use-npm --disable-git --no-agents-md --yes

# 2) Move package.json, lockfile, configs, src/ into repo root
# 3) Delete .tmp-gallery
# 4) Rename/add script: "next": "next dev"  (keep "dev" if generate left it)
```

`[CITED: nextjs.org/docs/app/api-reference/cli/create-next-app]` — flags: `--src-dir`, `--app`, `--tailwind`, `--disable-git`, `--yes`; negate defaults with `--no-*` (use `--no-agents-md` so scaffold does not overwrite repo `CLAUDE.md`).

**Version verification:** npm view on 2026-07-19 — next `16.2.10`, react `19.2.7`, typescript `7.0.2`, tailwindcss/`@tailwindcss/postcss` `4.3.3`, lucide-react `1.25.0`, cmdk `1.1.1`, zod `4.4.3`.

## Package Legitimacy Audit

> slopcheck v0.6.1 with `--ecosystem npm` — all packages `[OK]`. (First accidental PyPI pass is invalid for Node packages; discarded.)

| Package | Registry | Age / source | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|--------------|-----------|-------------|-----------|-------------|
| next | npm | long-standing | high | github.com/vercel/next.js | OK | Approved |
| react | npm | long-standing | high | facebook/react | OK | Approved |
| react-dom | npm | long-standing | high | facebook/react | OK | Approved |
| typescript | npm | long-standing | high | microsoft/TypeScript | OK | Approved |
| tailwindcss | npm | long-standing | high | github.com/tailwindlabs/tailwindcss | OK | Approved |
| @tailwindcss/postcss | npm | Tailwind v4 era | high | github.com/tailwindlabs/tailwindcss | OK | Approved |
| postcss | npm | long-standing | high | postcss/postcss | OK | Approved |
| lucide-react | npm | established | high | github.com/lucide-icons/lucide | OK | Approved |
| clsx | npm | long-standing | high | lukeed/clsx | OK | Approved |
| tailwind-merge | npm | established | high | dcastil/tailwind-merge | OK | Approved (optional) |
| cmdk | npm | since 2020-10 | high | github.com/pacocoursey/cmdk | OK | Approved (optional) |
| zod | npm | long-standing | high | colinhacks/zod | OK | Approved (optional) |

**Packages removed due to slopcheck [SLOP] verdict:** none (npm ecosystem)
**Packages flagged as suspicious [SUS]:** none

**Postinstall scripts:** `next`, `lucide-react`, `cmdk` — no suspicious network/filesystem postinstall observed via `npm view … scripts.postinstall` (empty/absent).

## Architecture Patterns

### System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Operator / browser                                                         │
│  npm install && npm run next  →  localhost Gallery                         │
└───────────────┬──────────────────────────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ Next.js App Router (repo root)                                             │
│                                                                            │
│  (gallery) layout ──► GallerySidebar (client)                             │
│       │                   │ filterSections + / hotkey                      │
│       │                   │ onNavigate → router.push(/c/[id])             │
│       │                   └─ CommandPalette (⌘K)                          │
│       ▼                                                                    │
│  /  home          /c/[id] detail                                           │
│                     │                                                      │
│                     ├─ PreviewFrame <iframe src="/preview/[id]">           │
│                     └─ provenance: id, taxonomy, source=fixture            │
│                                                                            │
│  /preview/[id] ── Route Handler GET ──► text/html fixture (NO layout)      │
└───────────────┬──────────────────────────────────────────────────────────┘
                │ reads
                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ Filesystem library (Phase 1 fixtures)                                      │
│  library/index.json                                                        │
│  library/fixtures/<id>/preview.html   (+ optional local CSS)               │
│  src/data/taxonomy.ts  ← aligned to components.md labels + demo icons      │
└──────────────────────────────────────────────────────────────────────────┘

demo/  = port REFERENCE only (Vite never product path)
scripts/*.mjs = untouched this phase (no Playwright in Next deps)
```

### Recommended Project Structure

```
claude-skill-web-clone/
├── package.json                 # Next gallery + "next": "next dev"
├── next.config.ts
├── postcss.config.mjs           # @tailwindcss/postcss
├── tsconfig.json
├── components.md                # taxonomy SoT (labels)
├── library/                     # Phase-1 fixtures (commit stubs)
│   ├── index.json
│   └── fixtures/
│       └── <id>/
│           └── preview.html
├── src/
│   ├── app/
│   │   ├── globals.css          # port demo OKLCH @theme + motion
│   │   ├── layout.tsx           # html/body shell ONLY
│   │   ├── (gallery)/
│   │   │   ├── layout.tsx       # sidebar + main column
│   │   │   ├── page.tsx         # home (Featured default)
│   │   │   └── c/[id]/page.tsx # detail + iframe
│   │   └── preview/[id]/
│   │       └── route.ts         # bare HTML Response — no page.tsx
│   ├── components/
│   │   ├── gallery-sidebar/     # ported ComponentsSidebar
│   │   ├── sidebar-*/           # leaf ports
│   │   ├── command-palette/
│   │   ├── preview-frame/
│   │   ├── component-detail/
│   │   └── gallery-header/
│   ├── data/
│   │   ├── taxonomy.ts          # typed menu (ids, icons, sections)
│   │   └── library.ts           # load/validate index.json
│   └── lib/
│       ├── cn.ts
│       └── icons.ts
├── demo/                        # IGNORE as runtime
└── scripts/                     # skill CLIs — do not bundle
```

### Pattern 1: Bare HTML preview via Route Handler

**What:** `/preview/[id]` is `route.ts` only; returns fixture file bytes as `text/html`.
**When to use:** Always for GAL-03 / D-06 (prevents gallery CSS bleed).
**Example:**

```typescript
// Source: https://nextjs.org/docs/app/getting-started/route-handlers
// "They do not participate in layouts or client-side navigations like page."
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params
  // validate id against allowlist from index.json — never path-join raw user input blindly
  const file = path.join(process.cwd(), 'library', 'fixtures', id, 'preview.html')
  try {
    const html = await readFile(file, 'utf8')
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse(
      '<!doctype html><title>Preview unavailable</title><p>Preview unavailable.</p>',
      { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    )
  }
}
```

### Pattern 2: Gallery route group + client sidebar

**What:** `(gallery)/layout.tsx` hosts `GallerySidebar` (`'use client'`) + children; root layout only sets fonts/tokens.
**When to use:** All chrome routes; `/preview` stays **outside** the group (still fine — Route Handler ignores layouts).
**Example:**

```tsx
// Source: Next.js App Router layouts (official pattern)
// src/app/(gallery)/layout.tsx
import { GalleryShell } from '@/components/gallery-shell'

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <GalleryShell>{children}</GalleryShell>
}
```

Sidebar port must mark interactive leaves `'use client'` (hooks, listeners). Use `useRouter` / `usePathname` from `next/navigation` instead of demo’s local `activeId` state for deep links — or controlled `activeId` derived from pathname.

### Pattern 3: Taxonomy data without runtime markdown parse

**What:** Author `src/data/taxonomy.ts` from demo `categories.ts` + `components.md` labels; fixtures for every id.
**When to use:** Phase 1 default.
**Coverage count:** Top nav 3 + Marketing Blocks 29 + UI Components 49 = **81** fixture entries `[VERIFIED: components.md + demo/src/data/categories.ts]`.
**Href remapping:** Replace `/community/...` with Gallery routes: `/c/[id]` (or `/` for Featured home). Icons stay from `demo/src/lib/icons.ts`.

Optional guardrail (discretion): a one-shot Node script that asserts `components.md` bullet labels ⊆ taxonomy labels (CI/dev only) — do **not** parse markdown in the browser.

### Pattern 4: Minimal ⌘K palette (no shadcn)

**What:** Client overlay listening for `metaKey|ctrlKey + k`; flat list of taxonomy items filtered by query; Enter navigates to `/c/[id]`; Esc closes.
**When to use:** D-10 / UI-SPEC CommandPalette.
**Recommendation:** Hand-roll (~one file) reusing the same filter predicate as sidebar — avoids Dialog/Popover/shadcn stack. Use `cmdk` only if keyboard roving+ARIA becomes painful.

### Anti-Patterns to Avoid

- **`page.tsx` for `/preview/[id]`:** inherits gallery CSS → isolation failure.
- **`srcdoc` as primary path:** contradicts D-06 (srcdoc-only); may use as fallback later, not Phase 1 primary.
- **Hiding zero-count taxonomy rows:** violates D-08 / GAL-01.
- **Mounting fixture CSS into gallery document:** defeats iframe boundary.
- **Pulling Playwright / cheerio into root Next deps:** skill-only; keep out of gallery bundle.
- **Running Vite `demo/` as product:** violates D-02.
- **`shadcn init` / redesign:** UI-SPEC forbids (`shadcn_initialized: false`).
- **Scaffold with default `--agents-md` into `.`:** risks overwriting existing `CLAUDE.md`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| App Router bootstrap | Custom webpack/Vite-in-disguise | `create-next-app@latest` + Tailwind PostCSS guide | Official Next+Tailwind v4 path |
| Class merging for ports | Ad-hoc string concat | `clsx` (+ optional `tailwind-merge`) | Matches demo; avoids class bugs |
| Icons | Custom SVG sprite system | `lucide-react` + existing icon map | Already proven in demo |
| HTML preview isolation | Shadow DOM for extracts | iframe + Route Handler HTML | Shadow DOM does not isolate JS; STACK prefers iframe |
| Path traversal on `id` | Raw `join(userId)` | Allowlist ids from `index.json` | Fixture served from FS |
| Full command palette OS | Linear/Spotlight clone | Minimal overlay or `cmdk` | Scope is local taxonomy jump |

**Key insight:** Isolation is a **serving** problem (raw HTML Response), not a CSS-trick problem. Get `/preview/[id]` right before styling stub fixtures.

## Common Pitfalls

### Pitfall 1: Preview route inherits gallery Tailwind
**What goes wrong:** Fixture HTML looks like Gallery chrome / tokens bleed.
**Why it happens:** `/preview/[id]/page.tsx` under root layout importing `globals.css`.
**How to avoid:** Use `route.ts` only; verify View Source / iframe document has no Gallery sidebar CSS.
**Warning signs:** iframe body background matches `oklch(0.141…)` gallery token unexpectedly.

### Pitfall 2: create-next-app into non-empty skill repo
**What goes wrong:** CLI aborts or fights existing `.git` / files.
**Why it happens:** create-next-app expects empty project dir `[ASSUMED: common CLI behavior; verified issues for non-empty dirs]`.
**How to avoid:** Temp-dir scaffold + move; `--disable-git`; `--no-agents-md`.
**Warning signs:** Immediate “directory not empty” / EACCES / unexpected new `CLAUDE.md`.

### Pitfall 3: `sandbox` + `allow-same-origin` + `allow-scripts`
**What goes wrong:** Sandboxed same-origin iframe can remove sandbox (MDN warning).
**Why it happens:** Combining both tokens for same-origin fixtures.
**How to avoid:** Phase 1 stubs are static HTML — prefer **no sandbox scripts**, or sandbox **without** both tokens together. UI-SPEC: tighter sandbox unless fixtures need scripts.
**Warning signs:** Interactive stub “breaks out” or console warnings about sandbox.

### Pitfall 4: Incomplete fixture coverage
**What goes wrong:** Menu item 404s or slots disappear.
**Why it happens:** Hand-authoring 81 entries drifts from `components.md`.
**How to avoid:** Generate stubs from taxonomy list in one script; assert counts; never hide missing rows.
**Warning signs:** Count of `index.json` items ≠ 81.

### Pitfall 5: Hotkey collisions (`/` and ⌘K)
**What goes wrong:** `/` types into inputs or ⌘K stolen by browser extensions.
**Why it happens:** Missing `typing` guards (demo already handles `/`).
**How to avoid:** Port demo’s INPUT/TEXTAREA/contentEditable guard; register ⌘K with same guard; Esc priority: palette → clear query → blur.
**Warning signs:** Slash inserted into search field unexpectedly.

### Pitfall 6: Windows path + script assumptions
**What goes wrong:** Scaffold scripts written for bash fail in PowerShell.
**Why it happens:** Team on win32 PowerShell.
**How to avoid:** Prefer Node (`fs`) for fixture generation; document `npm` scripts only; avoid `&&` hinging on bash where possible (npm scripts OK cross-platform).
**Warning signs:** `command not found` / heredoc failures in plan tasks.

### Pitfall 7: `#root` height vs Next `body`
**What goes wrong:** Sidebar not full viewport height.
**Why it happens:** Demo CSS targets `#root`; Next has no `#root`.
**How to avoid:** Port height rules to `html, body { height: 100% }` + `min-h-svh` on shell (already partially in demo body rules).

### Pitfall 8: General Sans missing
**What goes wrong:** Font falls back silently.
**Why it happens:** Demo names General Sans but ships no font files `[VERIFIED: no GeneralSans files under demo/]`.
**How to avoid:** Keep stack as UI-SPEC (system fallbacks OK for Phase 1) or add a licensed/self-hosted file later — do not block on webfont CDN.

## Code Examples

### Tailwind v4 Next PostCSS (official)

```js
// Source: https://tailwindcss.com/docs/installation/framework-guides/nextjs
// postcss.config.mjs
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
export default config
```

```css
/* src/app/globals.css — start from Tailwind import, then port demo @theme */
@import 'tailwindcss';

@theme {
  --font-sans: 'General Sans', system-ui, -apple-system, sans-serif;
  --color-background: oklch(0.141 0.004 285.824);
  --color-foreground: oklch(0.968 0.001 286.375);
  --color-muted: oklch(0.213 0 0);
  --color-muted-foreground: oklch(0.623 0 0);
  --color-border: oklch(0.274 0.005 286.033);
  --color-card: oklch(0.141 0.004 285.824);
  --color-card-foreground: oklch(0.968 0.001 286.375);
}
```

### PreviewFrame + detail provenance

```tsx
// Pattern aligned to UI-SPEC GAL-03 / GAL-04
export function PreviewFrame({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      title={title}
      src={`/preview/${id}`}
      className="h-full min-h-[480px] w-full rounded-md border border-border bg-muted"
      // Prefer no scripts for stubs; tighten further if needed
      sandbox=""
    />
  )
}
```

### Run script naming (locked product path)

```json
{
  "scripts": {
    "dev": "next dev",
    "next": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

Success criterion and ROADMAP: `npm install && npm run next`. Keep `"dev"` for create-next-app familiarity; document **`npm run next`** as the Gallery path. (Phase 4 DOC-02 wording historically said `npm run dev` — reconcile in Phase 4; Phase 1 follows ROADMAP/CONTEXT.)

### Sidebar rename surface (port checklist)

From `demo/src/components/components-sidebar/index.tsx` + leaves:

| Demo | Gallery |
|------|---------|
| `ComponentsSidebar` | `GallerySidebar` |
| label “Components” | “Gallery” |
| Search placeholder “Search components” | “Search gallery” |
| `SidebarAgentsCard` 21st MCP copy | “Shortcuts” + Focus search (UI-SPEC) |
| Header Sign-in | **Omit** |
| `activeId` local state | Sync with `/c/[id]` |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Vite SPA gallery (`demo/`) | Next.js App Router at repo root | 2026-07-18 user override | Product path + docs must not mention Vite as run path |
| Preview via `srcdoc` (research STACK default) | iframe `src` → `/preview/[id]` Route Handler | Phase 1 CONTEXT D-06 | Stronger same-origin static serving; still no layout CSS |
| Tailwind v3 + config JS | Tailwind v4 `@import` + `@theme` + PostCSS plugin | Tailwind 4 | Port demo tokens into `globals.css` |
| react-router-dom SPA | Next file routes + route groups | Phase 1 | Deep links native; no RR dependency |

**Deprecated/outdated for this phase:**

- Vite as gallery runtime
- Full shadcn initialization for chrome
- Scoring / clone UI patterns from 21st marketing card

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | create-next-app will refuse or fight a non-empty repo root without temp-dir workaround | Pitfalls / Installation | Plan Wave 0 wasted if `.` works with `--yes` — still safe to temp-dir |
| A2 | Hand-rolled ⌘K is enough vs `cmdk` for GAL-05 | Standard Stack / Patterns | May need cmdk if a11y keyboard nav fails UAT |
| A3 | `library/` at repo root (not `public/`) is fine for Route Handler `fs.readFile` | Architecture | If static export is later required, fixtures must move under `public/` |
| A4 | Phase 4 will reconcile `npm run next` vs DOC-02 `npm run dev` wording | Run scripts | Docs drift until Phase 4 |
| A5 | Graphify rebuild after code changes remains required by workspace rule | Project Constraints | Graph staleness only — not a functional Gallery risk |

## Open Questions

1. **Library path final name (`library/` vs `public/library/`)?**
   - What we know: Route Handler can read either; Phase 3 sync will write a central library.
   - What's unclear: Whether Phase 3 wants `public/` for static hosting.
   - Recommendation: Use `library/` at repo root for Phase 1 (clear ownership); Route Handler serves it. Revisit in Phase 3 if sync prefers `public/`.

2. **Should Featured / Newest / Top Authors share one stub template vs unique stubs?**
   - What we know: All must have fixture entries (D-07).
   - Recommendation: Shared minimal stub HTML with distinct `<title>`/`h1` = label — enough for isolation proof.

3. **ESLint vs oxlint?**
   - What we know: create-next-app defaults ESLint; demo used oxlint.
   - Recommendation: Accept ESLint from scaffold for Next parity; do not spend Phase 1 migrating to oxlint.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next gallery | ✓ | v25.2.1 | — |
| npm | install/run | ✓ | 11.6.2 | — |
| create-next-app (npx) | scaffold | ✓ | 16.2.10 | Hand-write package.json + configs |
| Python / graphify | post-edit graph rebuild | ✓ (workspace rule) | — | Note only; not Gallery runtime |
| Playwright | Gallery Phase 1 | N/A — must **not** install into gallery | — | Keep in skill scripts only |
| General Sans font files | Typography | ✗ in demo | — | system-ui fallback (UI-SPEC) |

**Missing dependencies with no fallback:** none for Phase 1 Gallery.

**Missing dependencies with fallback:** General Sans → system stack; create-next-app into `.` → temp-dir / hand scaffold.

## Validation Architecture

> **Skipped.** `.planning/config.json` has `workflow.nyquist_validation: false`. No Nyquist test-map section required for this research.

Planner should still include **manual/smoke verification** in plan success checks (run `npm run next`, open `/c/button`, confirm iframe document has no sidebar, ⌘K navigates, all 81 taxonomy rows visible). Automated Vitest/Playwright Test for the gallery is optional and not gated by config.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | No auth in Phase 1 (omit Sign-in) |
| V3 Session Management | no | — |
| V4 Access Control | no | Local personal tool; no multi-user |
| V5 Input Validation | yes | Allowlist `id` against `index.json` before FS read; Zod optional |
| V6 Cryptography | no | — |

### Known Threat Patterns for Next.js local gallery + iframe fixtures

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via `/preview/[id]` | Tampering | Allowlist ids; reject `..`, absolute paths |
| Gallery CSS/JS injection into fixture | Tampering | Route Handler bare HTML; iframe boundary |
| Fixture script escapes sandbox | Elevation | Avoid `allow-scripts`+`allow-same-origin` combo; stubs without scripts |
| XSS if fixtures later become untrusted extracts | Tampering | Phase 2+ only — still serve in iframe; sanitize later if needed |
| Accidental Playwright in browser bundle | Information | Separate deps; never import `scripts/` from `src/` |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/01-next-js-gallery-shell-isolated-preview/01-CONTEXT.md` — locked decisions
- `.planning/phases/01-next-js-gallery-shell-isolated-preview/01-UI-SPEC.md` — tokens, copy, routes
- `.planning/REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`, `research/SUMMARY.md`, `research/STACK.md` DECISION OVERRIDE
- `PRODUCT.md`, `components.md`, `demo/src/components/**`, `demo/src/index.css`, `demo/src/data/categories.ts`
- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) — do not participate in layouts
- [Next.js route.js API](https://nextjs.org/docs/app/api-reference/file-conventions/route) — Response patterns
- [create-next-app CLI](https://nextjs.org/docs/app/api-reference/cli/create-next-app)
- [Install Tailwind CSS with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
- [MDN iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe#sandbox)
- npm registry versions + slopcheck `--ecosystem npm` (2026-07-19)

### Secondary (MEDIUM confidence)

- create-next-app non-empty directory issues (GitHub/community) — informs temp-dir scaffold strategy
- Project ARCHITECTURE.md Vite layout — superseded by Next override; library shape still informative

### Tertiary (LOW confidence)

- graphify-out/GRAPH_REPORT.md — demo-only thin graph; low signal for Next phase

## Metadata

**Confidence breakdown:**

- Standard stack: **HIGH** — npm versions + official Next/Tailwind docs + locked STACK override
- Architecture: **HIGH** — Route Handler isolation verified in official docs; port surface inspected in demo
- Pitfalls: **HIGH** for isolation/scaffold/hotkeys; **MEDIUM** for create-next-app non-empty edge cases on latest CLI

**Research date:** 2026-07-19  
**Valid until:** ~2026-08-18 (Next/Tailwind move quickly — re-check `@latest` at execute time)

## RESEARCH COMPLETE

**Phase:** 01 - next-js-gallery-shell-isolated-preview  
**Confidence:** HIGH  

### Key Findings for Planner

1. Scaffold Next at **repo root `src/`** via temp-dir `create-next-app` (non-empty repo); add `"next": "next dev"`; never use Vite `demo/` as runtime.
2. Implement `/preview/[id]` as **`route.ts` HTML Response** — not a page — so Gallery CSS cannot bleed into fixtures.
3. Port sidebar DNA as Client Components; rename to Gallery; full **81** taxonomy fixtures from `components.md` + demo icons.
4. Deep link `/c/[id]` + sidebar `/` filter + minimal ⌘K; detail = iframe + provenance only.
5. Do not add Playwright/shadcn/scores/clone UI; Nyquist validation disabled — use smoke checks in plan verification.
