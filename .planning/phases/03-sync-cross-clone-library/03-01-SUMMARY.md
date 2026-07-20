---
phase: 03-sync-cross-clone-library
plan: 01
subsystem: sync
tags: [sync-library, library-index, smoke-sync, fixtures, commander, SYN-01]

requires:
  - phase: 02-component-extraction-pipeline
    provides: hub COMPONENTS/ packages + manifest.json + assertMeta
provides:
  - CLI sync promote into library/items/{cloneSlug}--{hubLocalId}/
  - Merged library/index.json (fixtures ∪ extracts)
  - smoke:sync acceptance harness
  - Fixture generator that preserves source:extract rows
affects:
  - 03-02 orphan/idempotent polish
  - 03-03 Gallery browse/preview for extracts

tech-stack:
  added: []
  patterns:
    - Composite library ids `${cloneSlug}--${hubLocalId}`
    - Replace-by-id fs.rm + fs.cp under library/items only
    - Index upsert by id; never wipe fixtures or other clones
    - Fixture regen merges preserved extracts

key-files:
  created:
    - scripts/sync-library.mjs
    - scripts/lib/library-index.mjs
    - scripts/smoke-sync.mjs
  modified:
    - scripts/generate-gallery-fixtures.mjs
    - package.json

key-decisions:
  - "Orphan purge implemented in Wave 1 so Done {o} is honest (Plan 02 still owns full orphan smoke)"
  - "Index schema bumped to version 2 with taxonomyId + cloneSlug on fixture/extract rows"
  - "library/items left uncommitted — operator chooses when to commit promoted packages"

patterns-established:
  - "Pattern: sync CLI writes library/; Gallery remains read-only"
  - "Pattern: generate-gallery-fixtures refreshes fixtures only and re-merges source:extract"
  - "Pattern: smoke:sync asserts promote + fixture regen safety; never starts Next.js"

requirements-completed: [SYN-01]

duration: 16min
completed: 2026-07-19
---

# Phase 3 Plan 01: Sync Promote + Fixture Preserve Summary

**CLI `sync-library.mjs` promotes extract-hub packages into `library/items/{clone}--{id}/` with merged `index.json`, plus fixture-regen that cannot wipe extracts**

## Performance

- **Duration:** 16 min
- **Started:** 2026-07-19T06:45:40Z
- **Completed:** 2026-07-19T07:01:00Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- Shipping `npm run smoke:sync` RED→GREEN for first promote (SYN-01)
- Promoting hub packages with composite ids, needs-review included, fixtures preserved
- Fixing fixture generator wipe anti-pattern so extracts survive regen
- Confirming `smoke:extract` still PASS after sync changes

## Task Commits

Each task was committed atomically:

1. **Task 1: Failing smoke:sync for first promote** - `c79f489` (test)
2. **Task 2: sync-library.mjs promote + index merge** - `4f36a94` (feat)
3. **Task 3: Fixture generator preserves extracts** - `744376c` (fix)

**Plan metadata:** `1309af7` (docs: complete plan)

## Files Created/Modified

- `scripts/smoke-sync.mjs` — PASS/FAIL promote + fixture-regen harness
- `scripts/sync-library.mjs` — CLI promote / replace / orphan purge / index merge
- `scripts/lib/library-index.mjs` — read/write/upsert/purge helpers
- `scripts/generate-gallery-fixtures.mjs` — preserve `source:extract`; schema v2 fixture fields
- `package.json` — `smoke:sync` script

## Decisions Made

- Implemented D-11 orphan purge in this plan (recommended in PLAN) so Done-line orphan count is real; Plan 02 still owns dedicated orphan scenario smoke
- Bumped `library/index.json` writer to `version: 2` with `taxonomyId` / `cloneSlug` on fixtures
- Did not commit `library/items/` artifacts — runtime promote output for operators

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `main().catch` on non-Promise main**
- **Found during:** Task 2 (sync CLI first run)
- **Issue:** Sync completed but process exited 1 because sync `main()` was sync void and `.catch` threw `Cannot read properties of undefined`
- **Fix:** Marked `main` as `async` (same pattern as extract-components)
- **Files modified:** `scripts/sync-library.mjs`
- **Verification:** `node scripts/sync-library.mjs …` exit 0; `npm run smoke:sync` PASS
- **Committed in:** `4f36a94` (Task 2)

**2. [Rule 2 - Missing Critical] Reject `--` in cloneSlug before cleanSlug**
- **Found during:** Task 2 (threat T-03-02)
- **Issue:** `cleanSlug` collapses `--` to `-`, so a post-clean `--` check never fired
- **Fix:** Reject raw slug containing `--` before kebab normalize
- **Files modified:** `scripts/sync-library.mjs`
- **Verification:** Path containment + slug validation present; smoke promote uses `extract-hub`
- **Committed in:** `4f36a94` (Task 2)

---

**Total deviations:** 2 auto-fixed (1 bug, 1 missing critical)
**Impact on plan:** Required for correct CLI exit and slug threat mitigation. No scope creep.

## Issues Encountered

None beyond the auto-fixes above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- SYN-01 promote path ready for Plan 02 (idempotent re-sync / orphan smoke) and Plan 03 (Gallery browse of extracts)
- Run `node scripts/sync-library.mjs <hub>` then Gallery can read merged index (browse UI still Plan 03)

## Self-Check: PASSED

- FOUND: `scripts/sync-library.mjs`
- FOUND: `scripts/smoke-sync.mjs`
- FOUND: `scripts/lib/library-index.mjs`
- FOUND: `scripts/generate-gallery-fixtures.mjs`
- FOUND: commits `c79f489`, `4f36a94`, `744376c`

---
*Phase: 03-sync-cross-clone-library*
*Completed: 2026-07-19*
