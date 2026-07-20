---
phase: 02-component-extraction-pipeline
plan: 01
subsystem: extract-cli
tags: [cheerio, zod, commander, fast-glob, taxonomy, COMPONENTS, offline-extract]

requires:
  - phase: 01-next-js-gallery-shell-isolated-preview
    provides: Gallery taxonomy.ts 81 ids + smoke-gallery cheerio/playwright ban
provides:
  - Offline extract-components.mjs writing typed hub COMPONENTS/ packages
  - Shared taxonomy-catalog.json (81 ids) + taxonomy.mjs API
  - scripts/ workspace deps isolated from Next root
  - smoke:extract fixture-hub acceptance
affects:
  - 02-component-extraction-pipeline (plans 02+)
  - Phase 3 library sync

tech-stack:
  added: [cheerio@^1.2.0, zod@^4.4.3, commander@^15.0.0, fast-glob@^3.3.3]
  patterns:
    - scripts/package.json workspace for CLI-only deps
    - committed taxonomy-catalog.json generated from taxonomy.ts
    - COMPONENTS/{bucket}/{taxonomyId}--{slug}/ closed package layout

key-files:
  created:
    - scripts/extract-components.mjs
    - scripts/smoke-extract.mjs
    - scripts/lib/taxonomy-catalog.json
    - scripts/lib/taxonomy.mjs
    - scripts/lib/component-meta.mjs
    - scripts/package.json
    - scripts/fixtures/extract-hub/site/index.html
    - scripts/generate-taxonomy-catalog.mjs
  modified:
    - package.json
    - .gitignore

key-decisions:
  - "Install cheerio/zod/commander/fast-glob only under scripts/ so root Next package.json stays banned-deps clean"
  - "Runtime taxonomy from committed taxonomy-catalog.json (generated from taxonomy.ts), not a third ad-hoc id list"
  - "Landmark/tag classifications win alone to avoid button+cta keyword collisions"

patterns-established:
  - "Pattern: resolve CLI deps via scripts/node_modules when running node scripts/*.mjs from repo root"
  - "Pattern: stdout PASS/WARN/INFO/FAIL prefixes aligned with smoke-gallery and 02-UI-SPEC"
  - "Pattern: never write extract output into repo-root library/"

requirements-completed: [EXT-01]

duration: 3min
completed: 2026-07-19
---

# Phase 02 Plan 01: Typed Offline Extract Slice Summary

**Offline `extract-components` CLI writes Zod-validated taxonomy-typed packages under hub `COMPONENTS/` using a shared 81-id catalog, with cheerio isolated in the scripts workspace.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-07-19T04:02:22Z
- **Completed:** 2026-07-19T04:05:01Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- Failing E2E smoke + fixture hub with nav/button/hero landmarks (TDD RED)
- Scripts workspace deps + committed `taxonomy-catalog.json` (81 ids, set-equal to `taxonomy.ts`)
- Green offline extract producing typed `COMPONENTS/{bucket}/{id}--{slug}/` packages without touching `library/`

## Task Commits

Each task was committed atomically:

1. **Task 1: Failing smoke + fixture hub for typed extract** - `fdd6f4b` (test)
2. **Task 2: Scripts workspace + shared taxonomy catalog + green typed extract** - `c55a3d5` (feat)

**Plan metadata:** `8ce2a5a` (docs: complete plan)

## Files Created/Modified

- `scripts/smoke-extract.mjs` — fixture-hub E2E; catalog parity; library/ untouched; root bans
- `scripts/fixtures/extract-hub/**` — offline clone hub fixture
- `scripts/extract-components.mjs` — commander CLI; cheerio offline slice; COMPONENTS writer
- `scripts/lib/taxonomy-catalog.json` — committed 81-id catalog
- `scripts/lib/taxonomy.mjs` — `loadCatalog` / `isKnownId` / `bucketForId` / `labelForId`
- `scripts/lib/component-meta.mjs` — Zod 4 `.strict()` ComponentMetaSchema
- `scripts/package.json` + `package-lock.json` — isolated CLI deps
- `scripts/generate-taxonomy-catalog.mjs` — regenerates catalog from `taxonomy.ts`
- `package.json` — `smoke:extract` script
- `.gitignore` — `scripts/node_modules/`, fixture `COMPONENTS/`

## Decisions Made

- Scripts workspace for extract deps (D-09 discretion / RESEARCH) so `smoke:gallery` banned-deps stay green
- Generate catalog JSON from `taxonomy.ts` rather than importing TypeScript at CLI runtime
- Strong landmark/tag hits (button, nav, footer, aside) skip secondary keyword collisions

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] JSDoc `**/` closed block comment early**
- **Found during:** Task 2 (extract CLI import)
- **Issue:** Comment `COMPONENTS/**/meta.json` terminated the block at `*/`, leaving `meta.json` as invalid Strict Mode source
- **Fix:** Rewrote comment without nested `*/`
- **Files modified:** `scripts/lib/component-meta.mjs`
- **Verification:** Extract + smoke-extract exit 0
- **Committed in:** `c55a3d5`

**2. [Rule 1 - Bug] Overlapping selectors duplicated packages**
- **Found during:** Task 2 (first extract on fixture)
- **Issue:** Same hero/button HTML matched multiple selectors → 8 near-duplicate typed packages
- **Fix:** HTML digest dedupe + tighter hero selectors
- **Files modified:** `scripts/extract-components.mjs`
- **Verification:** Smoke reports 3 typed packages (nav, button, hero)
- **Committed in:** `c55a3d5`

**3. [Rule 2 - Missing critical] Gitignore fixture extract output**
- **Found during:** Task 2
- **Issue:** Smoke regenerates `scripts/fixtures/extract-hub/COMPONENTS/` which must not pollute git
- **Fix:** Ignore that path (+ `scripts/node_modules/`)
- **Files modified:** `.gitignore`
- **Verification:** COMPONENTS not staged after smoke
- **Committed in:** `c55a3d5`

**Total deviations:** 3 auto-fixed (2× Rule 1, 1× Rule 2)
**Impact on plan:** Correctness/hygiene only; no architectural scope change. Also added `generate-taxonomy-catalog.mjs` (not listed in plan `files_modified`) so catalog stays regenerable from `taxonomy.ts`.

## Issues Encountered

None beyond the auto-fixed comment parse error and candidate duplication.

## Known Stubs

- `styles.css` in packages is a deferred stub comment (`/* styles deferred or empty — see meta.notes */`) — intentional for Plan 01; closed asset rewrite is Plan 02.
- `--live` path uses existing `playwright-loader` and errors clearly when Playwright is absent; offline path is the acceptance path.

## User Setup Required

None - no external service configuration required. Operators need `cd scripts && npm install` once for CLI deps.

## Next Phase Readiness

EXT-01 thin slice is green. Plan 02 can deepen closed packaging (asset rewrite, CSS collect) and needs-review polish without changing Gallery/`library/`.

## Self-Check: PASSED

- FOUND: scripts/extract-components.mjs
- FOUND: scripts/lib/taxonomy-catalog.json
- FOUND: scripts/lib/taxonomy.mjs
- FOUND: scripts/lib/component-meta.mjs
- FOUND: scripts/smoke-extract.mjs
- FOUND: scripts/package.json
- FOUND: scripts/fixtures/extract-hub/site/index.html
- FOUND commits: fdd6f4b, c55a3d5
- Root package.json has no cheerio/playwright
- smoke:extract and smoke:gallery exit 0

---
*Phase: 02-component-extraction-pipeline*
*Completed: 2026-07-19*
