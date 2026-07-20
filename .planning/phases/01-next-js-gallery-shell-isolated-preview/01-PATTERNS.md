# Phase 1: Next.js Gallery Shell & Isolated Preview - Pattern Map

**Mapped:** 2026-07-19
**Files analyzed:** 28
**Analogs found:** 22 / 28

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `package.json` | config | request-response | `demo/package.json` | partial — deps/scripts shape only; Vite → Next override |
| `next.config.ts` | config | request-response | — | none (no Next app in repo) |
| `postcss.config.mjs` | config | transform | RESEARCH Tailwind Next guide (+ empty `demo/postcss.config.mjs`) | research-primary |
| `tsconfig.json` | config | — | `demo/tsconfig.json` / `demo/tsconfig.app.json` | partial |
| `src/app/globals.css` | config | — | `demo/src/index.css` | exact |
| `src/app/layout.tsx` | route | request-response | `demo/src/main.tsx` + body rules in `index.css` | role-match |
| `src/app/(gallery)/layout.tsx` | route | request-response | `demo/src/App.tsx` shell flex row | exact |
| `src/app/(gallery)/page.tsx` | route | request-response | `demo/src/App.tsx` main pane home | role-match |
| `src/app/(gallery)/c/[id]/page.tsx` | route | request-response | `demo/src/App.tsx` main pane + `resolveTitle` | role-match |
| `src/app/preview/[id]/route.ts` | controller | file-I/O | RESEARCH Pattern 1 + `scripts/compare-recon.mjs` JSON read | research + partial FS |
| `src/components/gallery-sidebar/index.tsx` | component | event-driven | `demo/src/components/components-sidebar/index.tsx` | exact |
| `src/components/sidebar-logo/index.tsx` | component | request-response | `demo/src/components/sidebar-logo/index.tsx` | exact |
| `src/components/sidebar-search/index.tsx` | component | event-driven | `demo/src/components/sidebar-search/index.tsx` | exact |
| `src/components/sidebar-nav-item/index.tsx` | component | event-driven | `demo/src/components/sidebar-nav-item/index.tsx` | exact |
| `src/components/sidebar-category-item/index.tsx` | component | event-driven | `demo/src/components/sidebar-category-item/index.tsx` | exact |
| `src/components/sidebar-section/index.tsx` | component | request-response | Usage in `components-sidebar` (file **missing** in demo) | partial — reconstruct from call site |
| `src/components/sidebar-agents-card/index.tsx` | component | event-driven | `demo/src/components/sidebar-agents-card/index.tsx` | exact (rewire copy) |
| `src/components/command-palette/index.tsx` | component | event-driven | Hotkey + filter in `components-sidebar` | partial — no palette yet |
| `src/components/preview-frame/index.tsx` | component | request-response | RESEARCH PreviewFrame excerpt | research-primary |
| `src/components/component-detail/index.tsx` | component | request-response | `demo/src/App.tsx` main content block | partial |
| `src/components/gallery-header/index.tsx` | component | request-response | `demo/src/App.tsx` header (lines 37–51) | exact |
| `src/components/gallery-shell.tsx` (optional composer) | component | request-response | `demo/src/App.tsx` | exact |
| `src/data/taxonomy.ts` | model | transform | `demo/src/data/categories.ts` | exact |
| `src/data/library.ts` | service | file-I/O | `scripts/compare-recon.mjs` `readJson` | role-match |
| `src/lib/cn.ts` | utility | transform | `demo/src/lib/cn.ts` | exact |
| `src/lib/icons.ts` | utility | transform | `demo/src/lib/icons.ts` | exact |
| `library/index.json` | model | file-I/O | — | none (Phase-1 foreshadows Phase 3) |
| `library/fixtures/<id>/preview.html` | config | file-I/O | `scripts/init-clone.mjs` stub file writes | partial |
| `src/components/index.ts` (optional barrel) | utility | — | `demo/src/components/index.ts` | exact |

## Pattern Assignments

### `src/components/gallery-sidebar/index.tsx` (component, event-driven)

**Analog:** `demo/src/components/components-sidebar/index.tsx`

**Imports pattern** (lines 1–16):
```tsx
import { ChevronLeft, PanelLeft, PanelLeftClose } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  categorySections as defaultSections,
  topNavItems as defaultTopNav,
  type CategorySection,
  type CategoryItem,
} from '../../data/categories'
import { getCategoryIcon } from '../../lib/icons'
import { cn } from '../../lib/cn'
import { SidebarAgentsCard } from '../sidebar-agents-card'
// ... leaf imports
```

**Port deltas:** Rename `ComponentsSidebar` → `GallerySidebar`; default data from `@/data/taxonomy`; wire `onNavigate` → `router.push(`/c/${id}`)` (or home `/` for Featured); label “Components” → “Gallery”; placeholder via `SidebarSearch` defaults; drop `onGetStarted` clone CTA — tip card focuses search instead.

**Core filter pattern** (lines 31–44):
```tsx
function filterSections(sections: CategorySection[], query: string): CategorySection[] {
  const q = query.trim().toLowerCase()
  if (!q) return sections
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q),
      ),
    }))
    .filter((section) => section.items.length > 0)
}
```

**Hotkey pattern** (`/` focus + Esc clear) — lines 70–98 — **copy as-is**; extend same typing guard for ⌘K in command palette:
```tsx
useEffect(() => {
  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    const typing =
      target?.tagName === 'INPUT' ||
      target?.tagName === 'TEXTAREA' ||
      target?.isContentEditable

    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      if (!open) setOpen(true)
      requestAnimationFrame(() => searchRef.current?.focus())
      return
    }

    if (e.key === 'Escape') {
      if (query) {
        setQuery('')
        return
      }
      if (document.activeElement === searchRef.current) {
        searchRef.current?.blur()
      }
    }
  }
  window.addEventListener('keydown', onKeyDown)
  return () => window.removeEventListener('keydown', onKeyDown)
}, [open, query])
```

**Shell layout pattern** (open panel + collapsed rail) — lines 100–209: `w-[240px]` / `w-12`, sticky header block, `sidebar-scroll` list, agents card when `!query`.

**Controlled selection:** Keep `activeId` prop; derive from `usePathname()` in parent instead of only local `useState` (demo App lines 24–34).

**Next.js adapter:** Mark file `'use client'`. Prefer `next/link` only if nav items stop using `preventDefault` — current leaf pattern uses `<a onClick preventDefault>`; either keep + `router.push` or switch leaves to `Link`.

---

### `src/components/sidebar-logo/index.tsx` (component, request-response)

**Analog:** `demo/src/components/sidebar-logo/index.tsx`

**Core pattern** (lines 9–46): Wordmark span + optional `<a href>` vs `<button>`; `cn()` for classes.

**Port deltas (UI-SPEC):**
- Text `21ST` → `Gallery`
- `aria-label` → `"Gallery home"`
- Keep `text-[15px] font-semibold tracking-[0.08em]` Display role

---

### `src/components/sidebar-search/index.tsx` (component, event-driven)

**Analog:** `demo/src/components/sidebar-search/index.tsx`

**Core pattern** (lines 14–57): `forwardRef` controlled input; Search icon; clear `X` vs shortcut `<kbd>/`.

**Port deltas:** Default `placeholder = 'Search gallery'` (UI-SPEC). Keep `h-8`, `bg-muted`, focus ring `ring-foreground/20`.

---

### `src/components/sidebar-nav-item/index.tsx` (component, event-driven)

**Analog:** `demo/src/components/sidebar-nav-item/index.tsx`

**Core pattern** (lines 16–57): `<a>` with `preventDefault` + `onClick(id)`; active `bg-foreground/5`; `nav-item-enter` + `--i` stagger; `aria-current="page"`.

**Copy class contract verbatim** — UI-SPEC forbids redesign.

---

### `src/components/sidebar-category-item/index.tsx` (component, event-driven)

**Analog:** `demo/src/components/sidebar-category-item/index.tsx`

**Core pattern** (lines 12–41): Resolve icon via `getCategoryIcon`; trailing badge (`bg-blue-500/15 text-blue-300`) or count; wrap `SidebarNavItem`.

**Note:** Badge is optional accent only (UI-SPEC). Do not hide items without count (D-08).

---

### `src/components/sidebar-section/index.tsx` (component, request-response)

**Analog:** Call site only — `demo/src/components/sidebar-section` is **imported but missing from disk** (`demo/src/components/index.ts` line 6 exports it; no folder found).

**Usage contract** from `components-sidebar` lines 189–202:
```tsx
<SidebarSection key={section.id} title={section.title}>
  {section.items.map((item, index) => (
    <SidebarCategoryItem ... />
  ))}
</SidebarSection>
```

**Reconstruct minimal API:**
```tsx
// Expected props: { title: string; children: React.ReactNode; className?: string }
// Section title: text-xs font-medium text-muted-foreground (UI-SPEC Label role)
// Children stack: flex flex-col gap-0.5
```

Planner must **author** this leaf (not byte-port). Match UI-SPEC Label 12px / section title `mb-1`.

---

### `src/components/sidebar-agents-card/index.tsx` (component, event-driven)

**Analog:** `demo/src/components/sidebar-agents-card/index.tsx`

**Core chrome pattern** (lines 24–67): Collapsible card at sidebar footer; grid-rows expand; CTA full-width button.

**Port deltas (UI-SPEC copy — do not redesign chrome):**
| Prop default | Demo | Gallery |
|---|---|---|
| `title` | Using agents | Shortcuts |
| `description` | 21st MCP… | Press `/` to focus… or ⌘K… |
| `ctaLabel` | Get started | Focus search |
| `onGetStarted` | navigate marketing | `searchRef.focus()` / open sidebar |

Keep collapse animation + border/card utilities.

---

### `src/components/gallery-header/index.tsx` (component, request-response)

**Analog:** `demo/src/App.tsx` lines 37–51

```tsx
<header className="flex h-12 items-center justify-between border-b border-border px-4">
  <div className="flex items-center gap-2 text-sm text-muted-foreground">
    <span>Components</span>
    <span>/</span>
    <span className="text-foreground capitalize transition-colors duration-200">
      {resolveTitle(activeId)}
    </span>
  </div>
  {/* DROP Sign-in button (UI-SPEC / D-04) */}
</header>
```

**Port deltas:** Breadcrumb root label → `Gallery`; omit Sign-in entirely; `resolveTitle` moves to shared helper or taxonomy lookup.

---

### `src/app/(gallery)/layout.tsx` + optional `gallery-shell` (route / component)

**Analog:** `demo/src/App.tsx` lines 27–35

```tsx
<div className="flex h-full min-h-svh bg-background text-foreground">
  <ComponentsSidebar
    activeId={activeId}
    open={sidebarOpen}
    onOpenChange={setSidebarOpen}
    onNavigate={setActiveId}
  />
  <main className="flex min-w-0 flex-1 flex-col">
    {/* header + children */}
  </main>
</div>
```

**Next pattern (from RESEARCH):** Root `layout.tsx` = html/body + `globals.css` only; `(gallery)/layout.tsx` hosts shell. Interactive shell → Client Component wrapper (`'use client'`) owning sidebar open state; `activeId` from `usePathname()` (`/c/[id]` → id, `/` → `featured`).

---

### `src/app/(gallery)/page.tsx` + `c/[id]/page.tsx` (route)

**Analog:** `demo/src/App.tsx` main pane (lines 52–70) for home; detail is **new**.

**Title resolution** (lines 13–21) — reuse for breadcrumb/detail heading:
```tsx
function resolveTitle(activeId: string) {
  if (titles[activeId]) return titles[activeId]
  for (const section of categorySections) {
    const hit = section.items.find((i) => i.id === activeId)
    if (hit) return hit.label
  }
  const top = topNavItems.find((i) => i.id === activeId)
  return top?.label ?? activeId.replace(/-/g, ' ')
}
```

**Home:** Keep `main-enter`, `text-2xl font-medium` heading; replace fake card grid with Featured intro (no clone CTAs). Default active: Featured (D / UI-SPEC).

**Detail `/c/[id]`:** Compose `ComponentDetail` = `PreviewFrame` + provenance (Id / Taxonomy / Source=`fixture`). No scores.

---

### `src/components/preview-frame/index.tsx` (component, request-response)

**Analog:** RESEARCH.md PreviewFrame (no demo analog)

```tsx
export function PreviewFrame({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      title={title}
      src={`/preview/${id}`}
      className="h-full min-h-[480px] w-full rounded-md border border-border bg-muted"
      sandbox=""
    />
  )
}
```

**Constraints:** D-06 — `src` route, not `srcdoc`-only. Prefer empty/tight `sandbox` for static stubs (avoid `allow-scripts` + `allow-same-origin` together).

---

### `src/components/component-detail/index.tsx` (component, request-response)

**Analog:** Partial — `App.tsx` title + prose stack; provenance fields are new (UI-SPEC GAL-04).

**Structure to implement:**
```tsx
// Heading (resolveTitle)
// PreviewFrame
// dl/meta: Id | Taxonomy | Source = "fixture"
// Stub copy when fixture is placeholder: "Stub preview" …
// Error copy when missing: "Preview unavailable." …
```

No clone/recon/score widgets.

---

### `src/components/command-palette/index.tsx` (component, event-driven)

**Analog:** Partial — reuse `filterSections` / flat item list + typing guard from `components-sidebar` lines 31–44 and 70–77.

**New surface (RESEARCH Pattern 4 / UI-SPEC):**
- Listen `metaKey|ctrlKey + k` (same typing guard)
- Overlay; placeholder `Search categories…`
- Flat list of all taxonomy items; Enter → `router.push(`/c/${id}`)`; Esc closes (priority over sidebar Esc when open)
- Hand-roll first; optional `cmdk` only if ARIA listbox becomes painful
- No shadcn Dialog

---

### `src/app/preview/[id]/route.ts` (controller, file-I/O)

**Analog:** RESEARCH Pattern 1 (primary). FS read style akin to `scripts/compare-recon.mjs`:

```javascript
// scripts/compare-recon.mjs ~line 39
return JSON.parse(fs.readFileSync(file, "utf8"));
```

**Required shape (RESEARCH — copy into plan actions):**
```typescript
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params
  // allowlist id against library/index.json — never raw path-join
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

**Anti-pattern:** Do **not** create `preview/[id]/page.tsx` — layout/`globals.css` bleed kills GAL-03.

---

### `src/data/taxonomy.ts` (model, transform)

**Analog:** `demo/src/data/categories.ts`

**Types** (lines 1–14):
```ts
export type CategoryItem = {
  id: string
  label: string
  href: string
  count?: number
  badge?: 'New'
  icon: string
}

export type CategorySection = {
  id: string
  title: string
  items: CategoryItem[]
}
```

**Port deltas:**
- Keep ids + icons from demo; labels must match `components.md`
- Remap `href` from `/community/...` → `/c/[id]` (Featured home may be `/`)
- Coverage: top nav 3 + marketing 29 + UI 49 = **81** ids
- Do not runtime-parse `components.md` in the browser

---

### `src/data/library.ts` (service, file-I/O)

**Analog:** `scripts/compare-recon.mjs` sync JSON read pattern; no Next library loader exists yet.

**Expected responsibilities:**
- Read/validate `library/index.json` (Zod optional)
- Export `getEntry(id)`, `listIds()`, allowlist for preview route
- Meta shape foreshadow Phase 3: `{ id, taxonomy, source: 'fixture', path }`

Server-only import from Route Handler / RSC — do not bundle FS into client sidebar.

---

### `src/lib/cn.ts` + `src/lib/icons.ts` (utility)

**Analogs:** Exact ports.

`cn.ts` (full file):
```ts
import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
```

`icons.ts`: Preserve `iconMap` + `getCategoryIcon` fallback to `Component` (lines 153–155). Optional later: `tailwind-merge` inside `cn` — not required to match demo.

---

### `src/app/globals.css` (config)

**Analog:** `demo/src/index.css` (full file ≈ 138 lines)

**Copy:**
- `@import "tailwindcss"` + `@theme` OKLCH tokens (lines 1–12)
- body font-weight 500, antialiased (lines 25–31)
- `.sidebar-scroll`, motion classes (`sidebar-panel`, `sidebar-rail`, `nav-item-enter`, `empty-fade`, `main-enter`), `.writing-vertical`
- `@media (prefers-reduced-motion: reduce)` block (lines 124–137)

**Port deltas for Next (Pitfall 7):**
```css
/* Replace #root with Next body shell */
html,
body {
  height: 100%;
  margin: 0;
}
```

---

### `postcss.config.mjs` (config)

**Analog:** RESEARCH official Next + Tailwind v4 (demo’s file is empty Vite leftover — **do not copy** empty plugins).

```js
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
export default config
```

Use `@tailwindcss/postcss`, **not** `@tailwindcss/vite`.

---

### `package.json` (config)

**Analog:** `demo/package.json` for dependency names (`clsx`, `lucide-react`, `react`); scripts/stack from RESEARCH:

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

Success path: `npm install && npm run next`. Keep Playwright **out** of root gallery deps.

**Scaffold hazard:** Non-empty repo — temp-dir `create-next-app` then move (RESEARCH); `--no-agents-md` to protect `CLAUDE.md`.

---

### `library/index.json` + `library/fixtures/<id>/preview.html` (model / file-I/O)

**Analog:** Partial — `scripts/init-clone.mjs` stub write pattern (mkdir + writeFileSync); no existing fixture library.

```javascript
// scripts/init-clone.mjs lines 122–132 — generation style
fs.mkdirSync(path.join(project, "RECON", "screenshots"), { recursive: true });
fs.writeFileSync(path.join(project, "NOTES.md"), notesTemplate(...));
```

**Phase 1 generation:** One Node script (or plan task) that iterates taxonomy ids → writes minimal HTML with distinct `<title>`/`h1` = label; index.json lists all 81. Prefer Node FS over bash/PowerShell for Windows.

---

### Optional barrel `src/components/index.ts`

**Analog:** `demo/src/components/index.ts` — re-export sidebar leaves + rename composer export to `GallerySidebar`.

## Shared Patterns

### Client interactivity boundary
**Source:** Demo sidebar (hooks) vs Next App Router  
**Apply to:** `gallery-sidebar`, search, agents card, command palette, gallery shell  
**Rule:** Any file using `useState` / `useEffect` / `useRef` / window listeners must start with `'use client'`. RSC layouts import the client shell as a child.

### Controlled navigation (replace local-only activeId)
**Source:** `demo/src/App.tsx` controlled `activeId` + `onNavigate`  
**Apply to:** Gallery layout + sidebar  
```tsx
// Demo:
onNavigate={setActiveId}
// Next:
onNavigate={(id) => router.push(id === 'featured' ? '/' : `/c/${id}`)}
// activeId from usePathname()
```

### Class merging
**Source:** `demo/src/lib/cn.ts`  
**Apply to:** All ported chrome components  
```ts
import { cn } from '@/lib/cn' // or relative ../../lib/cn matching demo style
```

### Hotkey typing guard
**Source:** `components-sidebar` lines 73–76  
**Apply to:** Sidebar `/` and CommandPalette ⌘K  
```tsx
const typing =
  target?.tagName === 'INPUT' ||
  target?.tagName === 'TEXTAREA' ||
  target?.isContentEditable
```

### Visual DNA (do not redesign)
**Source:** Leaf class strings + `globals.css` tokens/motion  
**Apply to:** All sidebar ports + header  
**Copy:** Widths `240px`/`48px`, heights `h-8`/`h-12`, OKLCH theme, motion class names, reduced-motion media query.

### Preview isolation
**Source:** RESEARCH + ASVS V5 note  
**Apply to:** `route.ts` + `PreviewFrame`  
- Route Handler only for `/preview/[id]`  
- Allowlist ids before FS read  
- iframe `src={`/preview/${id}`}`  
- Stub HTML is self-contained; never inject fixture CSS into gallery document

### Product rename surface
**Source:** CONTEXT D-04 + UI-SPEC copy table  
**Apply to:** Logo, back label, search placeholder, breadcrumb, agents card  
| Demo | Gallery |
|------|---------|
| Components / 21ST | Gallery |
| Search components | Search gallery |
| Using agents / Get started | Shortcuts / Focus search |
| Sign-in | omit |

### Error / empty copy
**Source:** UI-SPEC + sidebar empty state  
**Apply to:** Sidebar filter empty, detail missing fixture, preview 404 HTML  
- Sidebar: `No matches for “{query}”` (demo lines 182–185; optional UI-SPEC body sentence)  
- Preview HTML 404: `Preview unavailable.`  
- Detail stub banner: `Stub preview` …

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `next.config.ts` | config | request-response | No Next.js app in repo yet — use create-next-app defaults |
| `src/app/preview/[id]/route.ts` | controller | file-I/O | No Route Handlers exist; RESEARCH Pattern 1 is authoritative |
| `src/components/preview-frame/index.tsx` | component | request-response | No iframe preview in demo; RESEARCH + UI-SPEC only |
| `src/components/command-palette/index.tsx` | component | event-driven | New ⌘K surface; only filter/hotkey fragments exist |
| `library/index.json` | model | file-I/O | Phase-1 fixture catalog; foreshadows Phase 3 sync shape |
| `src/components/sidebar-section/index.tsx` | component | request-response | Referenced by demo but **file missing on disk** — reconstruct from call site + UI-SPEC |

## Metadata

**Analog search scope:** `demo/src/**`, `demo/package.json`, `demo/postcss.config.mjs`, `scripts/*.mjs` (FS write/read patterns), `components.md`, phase `01-RESEARCH.md` / `01-UI-SPEC.md`  
**Files scanned:** ~25 source files + phase docs  
**Pattern extraction date:** 2026-07-19  

**Strongest port cluster (copy first):**  
1. `components-sidebar` + leaves (`logo`, `search`, `nav-item`, `category-item`, `agents-card`)  
2. `categories.ts` → `taxonomy.ts` + `icons.ts` + `cn.ts`  
3. `index.css` → `globals.css` (minus `#root`)  
4. `App.tsx` shell/header → `(gallery)` layout + `GalleryHeader`  

**Author from RESEARCH (no demo DNA):**  
`preview/[id]/route.ts`, `PreviewFrame`, `CommandPalette`, `library/*` fixtures, Next scaffold configs
