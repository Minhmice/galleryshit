# Project Research Summary

**Project:** Component Library Viewer + Clone Skill Extraction
**Domain:** Local/personal component-library gallery + Node extraction/sync for website-clone artifacts
**Researched:** 2026-07-18
**Confidence:** HIGH

## Executive Summary

This product is a **two-track, same-repo system**: (1) extend the existing Playwright web-clone skill so clones can be split into taxonomy-typed component artifacts, and (2) a **display-only** Vite gallery that browses a synced central library. Experts build this class of system as a one-way pipeline — write-side extractors → per-source manifests → flat catalog index → read-only viewer — the same shape as shadcn registries and Storybook manifests, without adopting Storybook’s authoring runtime or a SaaS marketplace.

The recommended approach is clear: **extend `demo/` into a Vite 8 + React 19 + Tailwind 4 gallery** with `react-router-dom` SPA routes and **iframe-isolated previews**; keep extract/sync as **Node ESM CLIs** (Playwright + cheerio + Zod + fast-glob) beside existing `scripts/*.mjs`. Data flow is locked: clone hub `COMPONENTS/` → sync → `gallery/library/index.json` → gallery reads only. Taxonomy comes from `components.md` (full menu, empty slots visible). Preview + provenance only — no scores, no clone UI, no npm/Storybook product in v1.

Key risks are preview CSS bleed, incomplete asset packaging, taxonomy force-fit, and sync drift. Mitigate by shipping iframe isolation and closed asset packages with the first extract, requiring a `needs-review` bucket instead of forced labels, and making sync the sole writer of the central library. Scope creep into design-system SaaS is the roadmap-level failure mode — gate every phase against PROJECT.md out-of-scope.

## Key Findings

### Recommended Stack

**Next.js App Router gallery** (not Vite, not Storybook) — user override 2026-07-18. Skill extract/sync stay plain ESM scripts; do not pull Playwright into the Next app. Preview isolation defaults to iframe `srcdoc`/static URL. Post-clone run: `npm install && npm run next`. Details: [STACK.md](./STACK.md) DECISION OVERRIDE.

**Core technologies:**
- **Next.js `@latest` + React `@latest` + TypeScript `@latest` + Tailwind `@latest`** — gallery App Router (snapshot: next 16.2.10, react 19.2.7, ts 7.0.2, tailwind 4.3.3)
- **App Router file routes** — nested sidebar layout + category/component deep links
- **Playwright ^1.61 + cheerio + Zod 4 + fast-glob + commander** — extract/sync CLIs; same family as existing skill scripts
- **iframe preview (not Sandpack)** — hard CSS/JS isolation for heterogeneous clone artifacts
- **lucide-react + clsx/tailwind-merge** — sidebar chrome; avoid full shadcn/CVA unless needed later

### Expected Features

Two surfaces share `components.md`: a viewer (browse/preview) and an extraction pipeline (split + sync). Gallery must not scrape clone hubs. Details: [FEATURES.md](./FEATURES.md).

**Must have (table stakes):**
- Taxonomy-typed extract → per-clone component folders
- Sync → central library index (viewer reads library only)
- Full `components.md` complex sidebar + library gallery home
- Isolated component preview + metadata/provenance (no scores, no clone actions)
- Client-side search/filter + deep-linkable routes
- Skill docs for extract → sync workflow

**Should have (competitive):**
- Cross-clone reusable gallery (collection of extractions, not one design system)
- Honest empty taxonomy slots (coverage gaps guide next clones)
- Source-evidence links + design-dna/token side-car (P2)
- Viewport toggles, local favorites (v1.x)

**Defer (v2+):**
- Interaction-state previews from probes
- Dedup of repeating primitives
- React rewrite / shadcn registry export / Storybook export
- Visual-diff vs live source

**Do not build:** component scoring, clone/recon buttons in website, public marketplace, prop Controls on raw extracts, npm publish

### Architecture Approach

Canonical pipeline is one-way and filesystem-backed — no server, no gallery→extract path. Gallery loads taxonomy ∪ `index.json` only; preview uses an isolation boundary. Thin `meta.json` (id, taxonomy, preview entry, assets, provenance) — no scores. Details: [ARCHITECTURE.md](./ARCHITECTURE.md).

**Major components:**
1. **Taxonomy (`components.md`)** — shared vocabulary for extract tags, full menu, empty states
2. **Extract script** — writes only under clone hub `COMPONENTS/` + `manifest.json`
3. **Sync script** — promotes to `gallery/library/items/` + rebuilds `index.json`
4. **Central library** — flat, gallery-ready artifact store
5. **Gallery shell** — Vite React: taxonomy menu → gallery grid → detail preview
6. **Preview runtime** — iframe/`srcdoc` (or static preview URL) isolation boundary

### Critical Pitfalls

Top risks that must gate phases. Details: [PITFALLS.md](./PITFALLS.md).

1. **Preview isolation failure** — never mount extracted CSS/JS in the gallery document; iframe per component; verify gallery vs standalone HTML match
2. **Asset graph not closed** — closed packages with rewritten relative paths + self-hosted fonts; ship with first extract, not as a later fix
3. **Taxonomy force-fit** — require `needs-review` / unclassified; empty slots OK; no fake fillers
4. **Sync drift** — sync is sole writer of library; idempotent replace-by-id; never hand-edit promoted files
5. **CLI/UI mix + scope creep** — skill writes, site reads; no scores/clone UI/npm/SaaS in v1

## Implications for Roadmap

Based on research, suggested phase structure (8 phases aligned with architecture build order + MVP features):

### Phase 1: Taxonomy Module + Contracts
**Rationale:** Shared vocabulary must exist before extract tags, menu, or schema diverge.
**Delivers:** `scripts/lib/taxonomy.mjs` (+ gallery taxonomy data); thin `meta.json` / manifest schema with Zod; document `COMPONENTS/` in deliverables.
**Addresses:** Taxonomy typing foundation; skill/docs contract
**Avoids:** Ad-hoc dual parsers of `components.md`; over-engineered schema (scores, props tables)

### Phase 2: Gallery Shell + Full Taxonomy Menu
**Rationale:** Prove display-only UX and full `components.md` menu before extract quality exists.
**Delivers:** Vite app (extend `demo/` → `gallery/`), complex sidebar with all categories/types, empty gallery + empty-state slots, deep-linkable routes scaffold.
**Addresses:** Full taxonomy sidebar; library gallery home (empty); deep links
**Avoids:** Hiding empty nodes; clone UI routes; Storybook as product UI
**Uses:** Vite 8, React 19, Tailwind 4, react-router-dom, lucide-react

### Phase 3: Library Contract + Fixture Items
**Rationale:** Unblocks browse/detail without waiting on extract heuristics.
**Delivers:** `gallery/library/index.json` + 1–2 hand-made fixture components with closed assets.
**Addresses:** Central library contract; provenance metadata shape
**Avoids:** Gallery reading clone hubs directly

### Phase 4: Isolated Preview Renderer
**Rationale:** Hardest UI risk — validate early with fixtures before real extracts.
**Delivers:** `PreviewFrame` (iframe/`src` preferred); detail page = preview + metadata only; side-by-side fidelity check vs standalone HTML.
**Addresses:** Isolated component preview; component detail (preview-only)
**Avoids:** Preview isolation failure; scoring UI; parent-document CSS injection
**Uses:** iframe isolation pattern from STACK

### Phase 5: Extract Pipeline + Packaging
**Rationale:** Without typed, self-contained artifacts there is nothing real to show.
**Delivers:** `extract-components.mjs` writing hub `COMPONENTS/`; asset harvest + path rewrite; `needs-review` bucket; quality bar (CSS + custom properties, not computed-only dump).
**Addresses:** Taxonomy-typed extraction; per-clone artifact folders
**Avoids:** Open asset graphs; taxonomy force-fit; first-paint theater (define acceptance now)
**Needs research:** Heuristic/DOM-region classification quality (MEDIUM confidence area)

### Phase 6: Sync Promotion
**Rationale:** Connects hubs to gallery; enforces one-way boundary and idempotent index.
**Delivers:** `sync-library.mjs` → `gallery/library/items/` + index rebuild; replace-by-id; orphan handling; `--clone` filter.
**Addresses:** Sync into central library
**Avoids:** Sync drift; extract-straight-to-gallery anti-pattern

### Phase 7: Wire Gallery to Real Library + Search
**Rationale:** End-to-end value — browse real extracts across clones.
**Delivers:** Replace fixtures; filter by category/type/clone; client-side search; counts on taxonomy nodes; provenance on detail.
**Addresses:** Library gallery; search/filter; empty-slot honesty; cross-clone browse
**Avoids:** Mega-menu with live iframes per card (thumbs + iframe on detail only)

### Phase 8: Skill Docs + Workflow Hardening
**Rationale:** Agents/operators must run extract → sync without website involvement.
**Delivers:** `SKILL.md` / references for component-split; verify no Playwright in gallery package; last-sync/provenance surfacing only.
**Addresses:** Skill/CLI-owned clone + extract docs
**Avoids:** Mixing CLI into gallery UI; scope creep into DS product

### Phase Ordering Rationale

- Taxonomy → shell → fixtures → preview → extract → sync → wire → docs follows architecture dependencies and front-loads isolation risk.
- Extract and sync are separate so hub honesty and library promotion stay distinct (PROJECT.md).
- Gallery polish (search, counts) comes after real data path exists, but shell/menu come early so UX constraints stay visible.
- P2 items (evidence links, token panel, favorites) stay out of these phases unless a phase finishes early.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 5 (Extract):** DOM-region → taxonomy mapping heuristics; asset closure edge cases (fonts, lazy media, Typekit) — MEDIUM confidence in research
- **Phase 4 (Preview):** iframe `src` vs `srcdoc`, sandbox allowlist, same-origin static serving — MEDIUM on isolation details

Phases with standard patterns (skip research-phase):
- **Phase 1–3, 6–8:** Vite/React gallery, Zod schemas, sync/copy + JSON index, skill docs — well-documented; follow STACK/ARCHITECTURE as written
- **Phase 2 routing/sidebar:** 21st-sidebar design spec + `demo/` already prototyped

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified against `demo/package.json`, npm peers (2026-07-18), official Vite/Tailwind/RR docs; preview isolation details MEDIUM |
| Features | HIGH | Grounded in Storybook/21st/shadcn docs + PROJECT.md anti-features; extraction competitor claims MEDIUM |
| Architecture | HIGH | Boundaries/data flow from PROJECT.md + shadcn/Storybook manifest analogs; preview isolation MEDIUM |
| Pitfalls | HIGH | Isolation/assets/CLI-UI from project + clone skill lessons; taxonomy automation MEDIUM |

**Overall confidence:** HIGH

### Gaps to Address

- **Extract classification quality:** How much heuristic vs operator-assisted for v1 — plan Phase 5 with explicit `needs-review` path; do not block gallery on 100% auto-typing
- **Preview delivery mode:** Prefer same-origin static preview files under `library/items/`; validate `srcdoc` only if asset URLs rewrite cleanly
- **Library git policy:** Commit vs gitignore `gallery/library/` — decide in Phase 3 (fixtures committed; large assets may be local-only)
- **demo/ vs gallery/ rename:** Architecture prefers `gallery/`; STACK says extend `demo/` — resolve naming in Phase 2 without greenfielding Next
- **Interaction-state previews:** Valuable but P3 — do not expand Phase 4/5 scope unless extract already emits state hooks

## Sources

### Primary (HIGH confidence)
- `.planning/PROJECT.md`, `components.md`, `docs/superpowers/specs/2026-07-18-21st-sidebar-design.md` — product constraints
- `demo/package.json` — existing Vite/React/Tailwind pins
- [Tailwind CSS — Install with Vite](https://tailwindcss.com/docs/installation/using-vite)
- [Vite Getting Started](https://vite.dev/guide/) — Vite 8, Node engines
- [React Router home / modes](https://reactrouter.com/home) — SPA vs Framework
- [Zod v4](https://zod.dev/v4)
- [shadcn registry.json](https://ui.shadcn.com/docs/registry/registry-json) — manifest + flatten pattern
- [Storybook — Browse Stories / Sidebar & URLs](https://storybook.js.org/docs/get-started/browse-stories.md)
- [21st.dev Community Components help](https://help.21st.dev/community/components)
- Clone skill: `SKILL.md`, `references/static-mirror.md`, `references/deliverables.md`

### Secondary (MEDIUM confidence)
- [Storybook Manifests](https://storybook.js.org/docs/ai/manifests) — catalog-as-JSON inspiration only
- [ui.rip](https://ui.rip/convert/website-to-components/) / [extraktor](https://www.npmjs.com/package/extraktor) — extract pipeline patterns (vendor claims)
- Ladle / Histoire — lightweight local catalogs
- Storybook CSS isolation issues (#35168, #20600, #12855)
- Component sprawl / taxonomy naming literature

### Tertiary (LOW confidence)
- Sandpack as preview — deferred; not v1 path
- TypeScript 7 bump — optional mid-milestone after toolchain support

---
*Research completed: 2026-07-18*
*Ready for roadmap: yes*
