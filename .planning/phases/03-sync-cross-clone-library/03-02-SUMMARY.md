---
phase: 03-sync-cross-clone-library
plan: 02
subsystem: sync
tags: [sync-library, orphan-purge, preview-route, entry-path, smoke-sync, SYN-02]

requires:
  - phase: 03-sync-cross-clone-library
    provides: sync-library promote + index upsert + orphan purge from 03-01
provides:
  - SYN-02 smoke for idempotent re-sync and per-clone orphan purge
  - Preview Route Handler that honors entry.path
  - Sibling static asset catch-all under /preview/[id]/[[...asset]]
  - LibraryEntry taxonomyId/cloneSlug + typedExtractsFor
affects:
  - 03-03 Gallery browse/preview for extracts (GAL-02)

tech-stack:
  added: []
  patterns:
    - Temp-hub orphan scenarios in smoke (never mutate committed extract-hub permanently)
    - Preview base href injection for relative CSS/assets
    - Path containment (isInsideRoot) on catch-all asset segments

key-files:
  created:
    - src/app/preview/[id]/[[...asset]]/route.ts
  modified:
    - scripts/smoke-sync.mjs
    - scripts/sync-library.mjs
    - scripts/lib/library-index.mjs
    - src/data/library.ts
  deleted:
    - src/app/preview/[id]/route.ts

key-decisions:
  - "Catch-all [[...asset]] replaces legacy [id]/route.ts so sibling CSS resolves under /preview/{id}/"
  - "typedExtractsFor shipped now for Plan 03 reuse (extract source && taxonomyId match)"
  - "Optional NEXT_SMOKE_URL HTTP checks; default CI stays disk + route contract asserts"

patterns-established:
  - "Pattern: inject <base href=/preview/{id}/> when package HTML lacks <base>"
  - "Pattern: smoke plants other-clone extract to prove purge scoped by cloneSlug"
  - "Pattern: refuse library index write if duplicate ids after upsert/purge"

requirements-completed: [SYN-02]

duration: 4min
completed: 2026-07-19
---

# Phase 3 Plan 02: Idempotent Re-Sync + Preview Path Summary

**SYN-02 re-sync/orphan smoke plus preview Route Handler that serves `entry.path` HTML and contained sibling assets with base-href resolution**

## Performance

- **Duration:** 4 min
- **Started:** 2026-07-19T06:50:28Z
- **Completed:** 2026-07-19T06:53:56Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- Extending `smoke:sync` with SYN-02 dual-sync uniqueness and temp-hub orphan purge assertions
- Guarding index writes against duplicate ids after upsert/purge
- Replacing fixtures-hardcoded preview with catch-all `entry.path` + sibling asset serving (D-13/D-14)

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend smoke:sync for re-sync and orphans** - `3b8dd08` (test)
2. **Task 2: Orphan purge + idempotent replace completeness** - `beaa34e` (feat)
3. **Task 3: Preview honors entry.path + sibling assets** - `51792c0` (test RED) → `2d82d1f` (feat GREEN)

**Plan metadata:** `fe8dd7c` (docs: complete plan)

## Files Created/Modified

- `scripts/smoke-sync.mjs` — SYN-02 re-sync/orphan + D-13/D-14 route contract checks
- `scripts/sync-library.mjs` — duplicate-id refuse before index write
- `scripts/lib/library-index.mjs` — D-11 purge contract docs
- `src/data/library.ts` — `taxonomyId`/`cloneSlug` + `typedExtractsFor`
- `src/app/preview/[id]/[[...asset]]/route.ts` — allowlist → `entry.path` HTML + contained assets
- `src/app/preview/[id]/route.ts` — **deleted** (intentional; catch-all wins)

## Decisions Made

- Shipped `typedExtractsFor` in this plan so 03-03 can import instead of reimplementing
- Preview HTML missing `<base>` gets injected `/preview/{encodeURIComponent(id)}/`; packages that already set `<base>` are left alone
- Live HTTP preview checks opt-in via `NEXT_SMOKE_URL`; CI relies on disk + source contract asserts

## TDD Gate Compliance

- **Task 1 RED:** SYN-02 smoke assertions passed immediately — orphan purge + replace-by-id already shipped in 03-01. Documented per fail-fast rule (feature pre-existed); did not weaken tests.
- **Task 2 GREEN:** Completeness hardening (duplicate-id refuse + purge contract comments) rather than greenfield purge.
- **Task 3:** Proper RED (`51792c0`) → GREEN (`2d82d1f`) for preview catch-all + library fields.

## Deviations from Plan

### Auto-fixed Issues

None - plan executed as written; Task 1/2 RED short-circuit is prior-plan continuity (see TDD Gate Compliance), not a Rule 1–3 code fix.

---

**Total deviations:** 0 auto-fixed
**Impact on plan:** None. Pre-existing purge from 03-01 let SYN-02 smoke go green without re-implementing D-11 from scratch.

## Issues Encountered

None beyond TDD RED short-circuit for Tasks 1–2 (expected given 03-01 orphan purge).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- SYN-02 operator contract covered by `npm run smoke:sync`
- Preview isolator ready for composite extract ids; Plan 03 can wire Gallery browse/grid + iframe to `/preview/{compositeId}`
- `typedExtractsFor` available for GAL-02 typed supersede logic

## Self-Check: PASSED

- FOUND: `scripts/smoke-sync.mjs`
- FOUND: `scripts/sync-library.mjs`
- FOUND: `scripts/lib/library-index.mjs`
- FOUND: `src/data/library.ts`
- FOUND: `src/app/preview/[id]/[[...asset]]/route.ts`
- ABSENT (expected): `src/app/preview/[id]/route.ts`
- FOUND: commits `3b8dd08`, `beaa34e`, `51792c0`, `2d82d1f`

---
*Phase: 03-sync-cross-clone-library*
*Completed: 2026-07-19*
