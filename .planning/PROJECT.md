# galleryshit

## What This Is

A same-repo product with two tracks: (1) a **display-only Next.js gallery** (`src/`) for browsing the full `components.md` taxonomy and previewing extracted components, and (2) a **skill CLI pipeline** (`skills/scripts/` + `references/`) that extracts taxonomy-typed component packages from clone hubs and syncs them into a central library. Cloning never runs from the website — the skill/CLI owns clone, extract, and sync; the site reads library data only.

## Core Value

Open the site, navigate the full component menu, and **preview** components the skill extracted from clones — reliably, without scores or clone UI.

## Current State (v1.0 — shipped 2026-07-22)

**Shipped:**
- Next.js App Router gallery at repo root (`src/app/`) with 81-id taxonomy sidebar, isolated `/preview/[id]` Route Handler, search + ⌘K palette
- Offline `extract-components` CLI with Zod-validated closed packages and `needs-review` gate
- `sync-library` CLI promoting extracts into `library/items/` with idempotent re-sync and catch-all preview assets

**Tech stack:** Next.js 16, React 19, TypeScript 5.9, Tailwind 4 — `galleryshit` package name, `src/` layout only.

**Known gaps (override closeout):**
- GAL-02: Cross-clone browse grid UI (03-03 not executed)
- DOC-01/02/03: Skill docs + Next.js-only run path (Phase 4 not started)
- Phase verification reports never run for Phases 1–2

## Requirements

### Validated

- ✓ Website cloning methodology + Playwright probes (`SKILL.md`, `skills/scripts/*`, `references/*`) — existing skill
- ✓ Complexity assessment / deliverables templates — existing skill
- ✓ Component taxonomy (`components.md`) — existing
- ✓ GAL-01, GAL-03, GAL-04, GAL-05, GAL-06 — Phase 1 — v1.0
- ✓ EXT-01, EXT-02, EXT-03 — Phase 2 — v1.0
- ✓ SYN-01, SYN-02 — Phase 3 (partial) — v1.0

### Active (next milestone)

- [ ] GAL-02: Library gallery browses extracted components across clones
- [ ] DOC-01: `SKILL.md` + `references/` document extract → sync (CLI-owned)
- [ ] DOC-02: Post-clone run path is Next.js (`npm install && npm run dev`)
- [ ] DOC-03: Rebuild path scaffolds Next.js (not Vite)

### Out of Scope

- Component scoring / audit scores — preview only for v1
- Clone / recon actions in the website UI — skill/CLI only
- Public multi-user SaaS / marketplace — personal/local library
- Auto npm publish / Storybook deploy — wrong maturity for extracts
- Prop knobs / Controls on raw DOM extracts — extracts are not a React prop API
- Vite / CRA / static HTML as default run path — Next.js mandate

## Context

- Built on `galleryshit`: real-source-first clone methodology, recon/mirror/route/interaction scripts, design-dna for visual/rebrand modes.
- Data flow: skill writes per-clone `COMPONENTS/` → `sync-library` promotes to `library/items/` + `index.json` → gallery reads library.
- `demo/` Vite app remains a visual reference only — product runtime is Next.js.
- ~5,600 LOC in `src/`; extract/sync scripts in `skills/scripts/`.

## Constraints

- **Repo**: Same git repo as the web-clone skill
- **Separation of concerns**: Website = show; Skill = clone + extract + sync
- **Taxonomy**: Full `components.md` menu in v1
- **No scores**: Do not build component scoring for v1
- **Stack**: Next.js App Router + React + TypeScript + Tailwind in `src/`
- **Skill docs**: Must document `npm run dev` after clone work (Phase 4)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Same repo as web-clone skill | Skill + viewer share taxonomy and artifacts | ✓ Good |
| Website display-only (no clone UI) | Clone jobs belong in skill/scripts | ✓ Good |
| Full `components.md` complex menu | Complete catalog while cloning sites | ✓ Good |
| Per-clone artifacts + sync to site library | Keep clone hubs honest; site gets clean library | ✓ Good |
| Preview only (no component scores) | Scores not useful yet | ✓ Good |
| Next.js (not Vite/HTML) for gallery | User mandate | ✓ Good |
| Preview via Route Handler only | Iframe isolation from gallery chrome | ✓ Good |
| Cheerio/zod isolated in scripts workspace | Keep root Next deps clean | ✓ Good |
| Catch-all `[[...asset]]` preview route | Sibling CSS under `/preview/{id}/` | ✓ Good |
| Override closeout at v1.0 | Ship gallery + extract + sync core; defer browse UX + docs | ⚠️ Revisit in v1.1 |

## Next Milestone Goals

1. Finish **03-03**: cross-clone browse grid with provenance (GAL-02)
2. Execute **Phase 4**: skill docs + Next.js-only run/rebuild path (DOC-01/02/03)
3. Run phase verification for Phases 1–2 if verifier enabled

---
*Last updated: 2026-07-22 after v1.0 milestone (override closeout)*
