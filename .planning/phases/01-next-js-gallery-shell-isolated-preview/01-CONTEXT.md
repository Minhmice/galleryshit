# Phase 1: Next.js Gallery Shell & Isolated Preview - Context

**Gathered:** 2026-07-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver a display-only **Next.js App Router** gallery at the **repo root** (`src/`) that ports the demo sidebar chrome (renamed **Gallery**), drives the menu from the full taxonomy in `components.md`, provides **full-sidebar fixture coverage**, isolated previews via **`/preview/[id]`** iframe routes, and **sidebar search + ⌘K**. No extract/sync, no scores, no clone UI (later phases).

</domain>

<decisions>
## Implementation Decisions

### App package location
- **D-01:** Gallery is a normal Next.js app at the **repository root** with `src/` layout (`src/app/…`).
- **D-02:** Do **not** treat the Vite `demo/` app as the product path — port sidebar UI/behavior into Next `src/`; ignore demo as the runtime.

### Sidebar look & data
- **D-03:** Keep the demo `ComponentsSidebar` visual language and behavior (sticky chrome, sections, category items, search, agents card if present) — **do not redesign**.
- **D-04:** Rename product chrome to **Gallery** (e.g. “Components” → “Gallery”); drop 21st marketing branding where it conflicts.
- **D-05:** Sidebar **content/data** comes from `components.md` — full Top nav + Marketing Blocks + UI Components lists (written from demo `categories.ts` into `components.md`).

### Preview delivery
- **D-06:** Previews use an **iframe** whose `src` is a **Next.js route** `/preview/[id]` that serves the fixture HTML document (not `srcdoc`-only).

### Fixture library
- **D-07:** Phase 1 includes **full sidebar coverage** — every taxonomy item in `components.md` has a library/fixture entry; stub/minimal HTML is OK where no real extract exists yet.
- **D-08:** Empty/stub slots remain visible in the menu; do not hide unused taxonomy types.

### Search UX
- **D-09:** Keep the existing **sidebar search** (including `/` focus behavior from the demo).
- **D-10:** Also add a **⌘K / Ctrl+K command palette** on top of sidebar search.

### Claude's Discretion
- Exact Next.js App Router folder layout under `src/app` (route groups, layout nesting) as long as D-01/D-06 hold.
- Stub fixture visual style (minimal HTML/CSS) as long as isolation and routing work.
- Whether agents card stays, is renamed, or is lightly rewired for Gallery — keep chrome unless it hard-codes 21st clone CTAs; no clone actions.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product & requirements
- `.planning/PROJECT.md` — core value, display-only, Next.js stack, no scores/clone UI
- `.planning/REQUIREMENTS.md` — GAL-01, GAL-03, GAL-04, GAL-05, GAL-06 for this phase
- `.planning/ROADMAP.md` — Phase 1 goal, success criteria, UI hint
- `.planning/research/SUMMARY.md` — stack override (Next.js), iframe isolation guidance (route-based preview locked here)
- `.planning/research/STACK.md` — DECISION OVERRIDE: Next.js `@latest`, not Vite

### Taxonomy & sidebar
- `components.md` — **canonical Gallery menu taxonomy** (full sidebar content)
- `docs/superpowers/specs/2026-07-18-21st-sidebar-design.md` — sidebar behavior/props contract (visual DNA)
- `demo/src/components/components-sidebar/index.tsx` — reference implementation to port (chrome/behavior)
- `demo/src/data/categories.ts` — original data shape; superseded as product taxonomy by `components.md`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `demo/src/components/components-sidebar` + leaf folders (`sidebar-logo`, `sidebar-search`, `sidebar-nav-item`, `sidebar-category-item`, `sidebar-section`, `sidebar-agents-card`) — port into Next `src/` (not run via Vite)
- `demo/src/lib/cn.ts`, `demo/src/lib/icons.ts` — reusable helpers when porting
- `demo/src/data/categories.ts` — types (`CategoryItem`, `CategorySection`) useful; **data** must be regenerated from `components.md`

### Established Patterns
- Client-side filter in sidebar (`filterSections` + query state + `/` hotkey)
- Controlled `activeId` + `onNavigate` for selection
- Dark shell / Tailwind utility chrome in demo CSS

### Integration Points
- New root `package.json` / Next app coexists with skill `scripts/*.mjs` (Playwright stays out of the Next bundle)
- Fixture library + `/preview/[id]` foreshadow Phase 3 `index.json` shape — keep `meta` fields compatible with later sync

</code_context>

<specifics>
## Specific Ideas

- User: “live on src/ normal nextjs (dont worry or dont read the demo app)” — then clarified to **keep that sidebar** and change content to taxonomy; port chrome from demo, don’t run Vite demo as product.
- User: “take all that navbar and change the name to gallery, dont change a shit i kinda love that sidebar… change the components @components.md follow the sidebar”
- User: “full content that on the sidebar, write it down to @components.md” — done; fixtures = full coverage.
- Preview = Next route `/preview/[id]` (option 2).
- Search = sidebar + ⌘K (option 2).

</specifics>

<deferred>
## Deferred Ideas

- Real extract/sync pipelines — Phases 2–3
- Replacing stub fixtures with extracted packages — Phase 3
- Skill docs / post-clone Next run path hardening — Phase 4 (partially already in skill docs)
- Interaction-state previews, scoring, clone UI — out of scope / later

None — discussion stayed within phase scope for v1 gallery shell.

</deferred>

---

*Phase: 1-Next.js Gallery Shell & Isolated Preview*
*Context gathered: 2026-07-18*
