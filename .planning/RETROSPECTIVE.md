# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MVP

**Shipped:** 2026-07-22 (override closeout)
**Phases:** 3 (partial) | **Plans:** 8/9 executed

### What Was Built

- Next.js gallery with 81-id taxonomy sidebar, isolated preview Route Handler, search + ⌘K palette
- Offline extract CLI with Zod-validated closed packages and needs-review gate
- Sync CLI promoting extracts to central library with idempotent re-sync and asset preview

### What Worked

- Walking-skeleton smoke contracts (RED→GREEN) kept phases honest
- Route Handler isolation pattern prevented gallery chrome leaking into previews
- Scripts workspace isolation kept cheerio/zod out of Next.js deps
- Shared taxonomy catalog (`taxonomy.ts` → `taxonomy-catalog.json`) kept gallery and extract aligned

### What Was Inefficient

- Phase verification never ran — closeout required override
- Duplicate root-level `app/` and `components/` folders caused confusion until cleaned to `src/` only
- Phase 3 browse UX (GAL-02) left for next milestone while sync backend shipped

### Patterns Established

- Preview via `src/app/preview/[id]/[[...asset]]/route.ts` only — no `page.tsx` under preview
- Gallery chrome in `src/app/(gallery)/` route group with `data-gallery-shell`
- Extract packages under hub `COMPONENTS/`; sync promotes to `library/items/{clone}--{id}/`
- Smoke scripts as filesystem contracts without requiring live HTTP

### Key Lessons

1. Ship the pipeline (extract → sync → preview) before browse UX — backend was ready when UI lagged
2. Enforce `src/` layout early — duplicate root trees are costly to untangle
3. Override closeout is viable when core value (preview + extract) ships but docs/browse lag

### Cost Observations

- 8 plans executed across ~2 days
- Average plan duration ~8 min per STATE metrics
- Override closeout accepted 4 open v1 requirements as v1.1 tech debt

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Plans | Phases | Key Change |
|-----------|-------|--------|------------|
| v1.0 | 8/9 | 3 partial | Override closeout; src-only cleanup post-ship |

### Cumulative Quality

| Milestone | Smoke Scripts | Phase Verification |
|-----------|---------------|-------------------|
| v1.0 | gallery, extract, sync | Missing (Phases 1–2) |

### Top Lessons (Verified Across Milestones)

1. Smoke contracts catch regressions without live server dependency
2. Taxonomy catalog as single source of truth prevents gallery/extract drift
