---
phase: 02-component-extraction-pipeline
plan: 02
subsystem: extract-cli
tags: [cheerio, zod, closed-package, asset-rewrite, manifest, COMPONENTS, EXT-02]

requires:
  - phase: 02-component-extraction-pipeline
    provides: Offline extract-components.mjs + Zod ComponentMetaSchema + smoke-extract fixture hub
provides:
  - Closed COMPONENTS packages (meta + preview + styles + assets rewrite)
  - Hub COMPONENTS/manifest.json for Phase 3 sync readers
  - Smoke assertions for Zod meta, rewritten ./assets/, and manifest parity
affects:
  - 02-component-extraction-pipeline (plan 03 needs-review polish)
  - Phase 3 library sync

tech-stack:
  added: []
  patterns:
    - Resolve/copy hub site/ binaries under COMPONENTS package assets/ via safeName
    - Unresolved asset URLs → meta.notes + WARN (never silent open graph)
    - Hub manifest.json thin items[] (no scores) after each extract run

key-files:
  created:
    - scripts/fixtures/extract-hub/site/assets/sample.png
  modified:
    - scripts/extract-components.mjs
    - scripts/lib/component-meta.mjs
    - scripts/smoke-extract.mjs
    - scripts/fixtures/extract-hub/site/index.html

key-decisions:
  - "Nav/page link[href] without asset extensions skipped for rewrite — only packageable binaries/CSS URLs map to ./assets/"
  - "CSS harvest prefers style rules matching slice classes/ids; empty harvest writes UI-SPEC stub comment + notes"
  - "Tracker script hosts stripped lightly during rewrite (gtag/GA/facebook/hotjar/segment/clarity)"

patterns-established:
  - "Pattern: assertMeta before every meta.json write; .strict() rejects score/audit/rating"
  - "Pattern: path.copy only when resolved file is inside hub site/ (T-02-05)"
  - "Pattern: smoke:extract proves closed package + manifest, not Gallery HTTP"

requirements-completed: [EXT-02]

duration: 3min
completed: 2026-07-19
---

# Phase 02 Plan 02: Closed Package Writer Summary

**Zod-gated closed extract packages rewrite local hub assets into `./assets/`, collect or stub CSS honestly, and emit hub `COMPONENTS/manifest.json` for Phase 3.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-07-19T04:07:13Z
- **Completed:** 2026-07-19T04:10:04Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- Smoke RED→GREEN for EXT-02: closed files, Zod meta, rewritten fixture PNG, manifest items
- Asset rewrite with path-escape rejection + `safeName` copy under package `assets/`
- Relevant CSS harvest (or stub + notes); light tracker script strip; no `library/` writes

## Task Commits

Each task was committed atomically:

1. **Task 1: Expand smoke for closed-package contracts** - `cf3a06b` (test)
2. **Task 2: Closed package writer — rewrite, CSS, Zod, manifest** - `4f9e6d8` (feat)

**Plan metadata:** `4f1168d` (docs: complete plan)

## Files Created/Modified

- `scripts/smoke-extract.mjs` — EXT-02 assertions (Zod, `./assets/`, manifest)
- `scripts/fixtures/extract-hub/site/index.html` — hero region references `/assets/sample.png`
- `scripts/fixtures/extract-hub/site/assets/sample.png` — minimal PNG for rewrite proof
- `scripts/extract-components.mjs` — rewrite/CSS/manifest closed package writer
- `scripts/lib/component-meta.mjs` — D-05 schema defaults for `preview.entry`

## Decisions Made

- Only rewrite URLs that look like packagable assets (extension or `/assets/`) so nav routes stay in markup without false unresolved WARNs
- Empty CSS → exact UI-SPEC stub comment plus non-empty `meta.notes`
- Continue scripts-workspace-only deps; no cheerio/zod at Next root

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] Asset-shape gate for link[href]**
- **Found during:** Task 2 (nav package would WARN on `/`, `/pricing`)
- **Issue:** Treating every absolute href as a missing asset flooded notes/WARN without aiding closed packages
- **Fix:** `requireAssetShape` for non-stylesheet `link[href]`; still rewrite/copy real binaries and CSS `url(...)`
- **Files modified:** `scripts/extract-components.mjs`
- **Verification:** smoke-extract green; hero package contains rewritten PNG only
- **Committed in:** `4f9e6d8`

**Total deviations:** 1 auto-fixed (Rule 2)
**Impact on plan:** Correctness/honesty for residuals; no architectural scope change.

## Issues Encountered

None beyond the navigational-href noise fixed above.

## Known Stubs

- Packages whose slice has no matching `<style>` rules still use `/* styles deferred or empty — see meta.notes */` with an explicit notes sentence — intentional closed-package honesty (D-04/D-14), not a Gallery stub.

## Threat Flags

None beyond plan register — asset copy stays under `site/` (T-02-05); Zod `.strict()` (T-02-06); tracker strip (T-02-07); no new root deps (T-02-SC).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

EXT-02 closed packaging is smoke-proven. Plan 03 can polish needs-review / docs / operator notes without reopening the rewrite pipeline. Phase 3 can read `COMPONENTS/manifest.json`.

## Self-Check: PASSED

- FOUND: scripts/extract-components.mjs
- FOUND: scripts/lib/component-meta.mjs
- FOUND: scripts/smoke-extract.mjs
- FOUND: scripts/fixtures/extract-hub/site/assets/sample.png
- FOUND commits: cf3a06b, 4f9e6d8
- smoke:extract and smoke:gallery exit 0
- library/ untouched by extract

---
*Phase: 02-component-extraction-pipeline*
*Completed: 2026-07-19*
