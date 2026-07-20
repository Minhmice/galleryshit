# Roadmap: Component Library Viewer + Clone Skill Extraction

## Overview

Build a same-repo MVP with two tracks: a **display-only Next.js App Router gallery** (full `components.md` menu, isolated preview, search) and a **skill CLI pipeline** (extract → sync) that feeds a central library. Cloning never lives in the website. Existing `demo/` 21st-sidebar work is a starting point — migrate/rebuild into Next.js. Finish by documenting the CLI workflow and locking post-clone run to Next.js (`npm install && npm run next`).

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Next.js Gallery Shell & Isolated Preview** - Full taxonomy menu, fixture library, sandboxed preview, search/deep-links (completed 2026-07-19)
- [x] **Phase 2: Component Extraction Pipeline** - Skill extracts closed, taxonomy-typed packages into per-clone folders (completed 2026-07-19)
- [ ] **Phase 3: Sync & Cross-Clone Library** - Promote extracts to central library; gallery browses real components across clones
- [ ] **Phase 4: Skill Docs & Next.js Run Path** - Document extract→sync CLI; Next.js-only post-clone and rebuild path

## Phase Details

### Phase 1: Next.js Gallery Shell & Isolated Preview
**Goal:** Users can open a Next.js gallery, navigate the full component taxonomy, and preview fixture components in isolation — no scores, no clone UI
**Mode:** mvp
**Depends on:** Nothing (first phase)
**Requirements:** GAL-01, GAL-03, GAL-04, GAL-05, GAL-06
**Success Criteria** (what must be TRUE):
  1. User can scaffold/install and run the gallery as a Next.js App Router app (`npm install && npm run next`) — not Vite
  2. User can navigate a complex sidebar covering all `components.md` categories and types, with empty slots still visible
  3. User can open an isolated component preview (iframe sandboxed from gallery chrome) for a fixture item
  4. Component detail shows preview + provenance metadata only — no scores, no clone/recon CTAs
  5. User can search/filter the library and deep-link to a component route
**Plans:** 3/3 plans complete
Plans:
- [x] 01-01-PLAN.md — Walking Skeleton: Next root scaffold, `/preview/[id]` Route Handler, one fixture iframe path
- [x] 01-02-PLAN.md — Full taxonomy sidebar + 81 fixtures + provenance-only detail
- [x] 01-03-PLAN.md — Sidebar filter + `/` hotkey + ⌘K command palette (GAL-05)
**UI hint:** yes

### Phase 2: Component Extraction Pipeline
**Goal:** Operators can extract taxonomy-typed, self-contained component packages from a clone hub via the skill CLI
**Mode:** mvp
**Depends on:** Phase 1 (taxonomy/contracts shared with gallery; fixtures prove preview shape)
**Requirements:** EXT-01, EXT-02, EXT-03
**Success Criteria** (what must be TRUE):
  1. Operator runs extract and gets per-clone component folders typed against `components.md`
  2. Each extracted component is a closed package (markup/CSS/assets + `meta.json`) that can load standalone
  3. Uncertain classifications land in an explicit `needs-review` / untyped bucket — not force-fit into taxonomy
**Plans:** 3/3 plans complete
Plans:
- [x] 02-01-PLAN.md — Typed offline extract E2E: scripts workspace, taxonomy catalog, smoke + CLI (EXT-01)
- [x] 02-02-PLAN.md — Closed packages: Zod meta, asset rewrite, styles, hub manifest (EXT-02)
- [x] 02-03-PLAN.md — needs-review gate + operator COMPONENTS docs (EXT-03, D-15)

### Phase 3: Sync & Cross-Clone Library
**Goal:** Operators promote per-clone extracts into the central site library and browse real components across clones in the gallery
**Mode:** mvp
**Depends on:** Phase 2
**Requirements:** SYN-01, SYN-02, GAL-02
**Success Criteria** (what must be TRUE):
  1. Operator runs sync and sees per-clone artifacts promoted into the central site library plus `index.json`
  2. Re-sync after re-extract is idempotent (replace-by-id; no duplicate library entries)
  3. User lands on a library gallery that browses real extracted components across clones (fixtures replaced or superseded)
  4. Gallery remains display-only — it reads the library only; no clone/extract actions in the UI
**Plans:** 2/3 plans executed
Plans:
- [x] 03-01-PLAN.md — Sync promote E2E: smoke:sync + sync-library CLI + fixture generator preserve extracts (SYN-01)
- [x] 03-02-PLAN.md — Idempotent re-sync/orphan purge + preview entry.path + sibling assets (SYN-02)
- [ ] 03-03-PLAN.md — Gallery cross-clone browse grid, provenance, search/⌘K + human UX check (GAL-02)
**UI hint:** yes

### Phase 4: Skill Docs & Next.js Run Path
**Goal:** Skill docs teach extract→sync as CLI-owned work and lock post-clone / rebuild run paths to Next.js
**Mode:** mvp
**Depends on:** Phase 3
**Requirements:** DOC-01, DOC-02, DOC-03
**Success Criteria** (what must be TRUE):
  1. Operator following `SKILL.md` + `references/` can run extract → sync without using the website to clone
  2. NOTES templates, deliverables, and init-clone prescribe `npm install && npm run next` — not Vite or static HTML servers
  3. Content/framework rebuild path scaffolds or targets a Next.js app with latest deps at scaffold time — not Vite
**Plans:** TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Next.js Gallery Shell & Isolated Preview | 3/3 | Complete   | 2026-07-19 |
| 2. Component Extraction Pipeline | 3/3 | Complete   | 2026-07-19 |
| 3. Sync & Cross-Clone Library | 2/3 | In Progress|  |
| 4. Skill Docs & Next.js Run Path | 0/TBD | Not started | - |

## Coverage Map

| Requirement | Phase |
|-------------|-------|
| GAL-01 | 1 |
| GAL-02 | 3 |
| GAL-03 | 1 |
| GAL-04 | 1 |
| GAL-05 | 1 |
| GAL-06 | 1 |
| EXT-01 | 2 |
| EXT-02 | 2 |
| EXT-03 | 2 |
| SYN-01 | 3 |
| SYN-02 | 3 |
| DOC-01 | 4 |
| DOC-02 | 4 |
| DOC-03 | 4 |

**Coverage:** 14/14 v1 requirements mapped ✓
