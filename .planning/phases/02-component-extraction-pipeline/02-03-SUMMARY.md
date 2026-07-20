---
phase: 02-component-extraction-pipeline
plan: 03
subsystem: extract-cli
tags: [needs-review, confidence-gate, COMPONENTS, deliverables, EXT-03, D-15]

requires:
  - phase: 02-component-extraction-pipeline
    provides: Closed COMPONENTS packages + smoke-extract + taxonomy catalog
provides:
  - EXT-03 confidence → needs-review gate with explanatory notes
  - Amber Needs review placard on untyped package preview chrome
  - Operator docs for COMPONENTS/ (deliverables.md + init-clone)
affects:
  - Phase 3 library sync (reads needs-review honesty + manifest)
  - Phase 4 DOC-* skill narrative

tech-stack:
  added: []
  patterns:
    - Explicit ambiguous/mashup + multi-hit + composite-medium → needs-review (never invent ids)
    - Wipe COMPONENTS/ each extract run so manifest equals packages on disk
    - Extract-owned amber placard CSS scoped to .extract-needs-review-placard only

key-files:
  created: []
  modified:
    - scripts/extract-components.mjs
    - scripts/smoke-extract.mjs
    - scripts/fixtures/extract-hub/site/index.html
    - references/deliverables.md
    - scripts/init-clone.mjs

key-decisions:
  - "Explicit #ambiguous-mashup / data-extract=ambiguous always needs-review — refuse force-fit"
  - "Fresh COMPONENTS/ wipe each run prevents stale packages desyncing manifest.json"
  - "D-15 docs only in deliverables.md + init-clone — no full SKILL.md rewrite"

patterns-established:
  - "Pattern: stdout WARN needs-review ← {slug}: {reason} + partial success summary"
  - "Pattern: needs-review path COMPONENTS/needs-review/{localSlug}/ with taxonomyId null"
  - "Pattern: placard chrome uses UI-SPEC amber oklch; harvested body styles untouched"

requirements-completed: [EXT-03]

duration: 12min
completed: 2026-07-19
---

# Phase 02 Plan 03: Needs-Review Gate + COMPONENTS Docs Summary

**Low-confidence and ambiguous slices land under `COMPONENTS/needs-review/<slug>/` with null `taxonomyId`, amber preview placard, and operator docs that keep extract away from `library/`.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-07-19T04:12:04Z
- **Completed:** 2026-07-19T04:24:00Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- Fixture + smoke contract for intentional card/button/nav mashup (typed + needs-review both required)
- Confidence gate: multi-hit, explicit ambiguity, and composite-medium layouts → needs-review with notes
- Amber Needs review placard + WARN stdout; D-15 COMPONENTS docs in deliverables + init-clone

## Task Commits

Each task was committed atomically:

1. **Task 1: Fixture ambiguity + smoke needs-review assertions** - `439da63` (test)
2. **Task 2: Confidence gate, needs-review packages, placard** - `8590254` (feat)
3. **Task 3: Document COMPONENTS/ for operators (D-15)** - `a32eb18` (docs)

**Plan metadata:** `e4c8fc8` (docs: complete plan)

## Files Created/Modified

- `scripts/fixtures/extract-hub/site/index.html` — `#ambiguous-mashup` composite soup region
- `scripts/smoke-extract.mjs` — EXT-03 assertions (null taxonomyId, notes, no force-fit, placard)
- `scripts/extract-components.mjs` — Pattern 4 gate, placard chrome, COMPONENTS wipe
- `references/deliverables.md` — `## COMPONENTS/` layout + Phase 3 sync boundary
- `scripts/init-clone.mjs` — usage tip + NOTES COMPONENTS tip with extract command

## Decisions Made

- Prefer wipe-and-rewrite of hub `COMPONENTS/` over leaving stale packages when selectors change
- Explicit fixture markers (`id` / `data-extract`) short-circuit classification before keyword force-fit
- Keep D-15 scope to deliverables + init-clone; full extract→sync skill narrative stays Phase 4

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `[class*='mashup']` over-matched child elements**
- **Found during:** Task 2
- **Issue:** Child classes like `mashup-kicker` / `mashup-action` matched mashup selectors and produced spurious needs-review packages (`p`, `a`, `ul`)
- **Fix:** Select only `#ambiguous-mashup` / `[data-extract='ambiguous']`; rename child classes to `composite-*`; tighten explicit-ambiguous checks to id/data-extract only
- **Files modified:** `scripts/extract-components.mjs`, `scripts/fixtures/extract-hub/site/index.html`
- **Verification:** smoke-extract → typed=3 needs-review=2 (header + ambiguous-mashup)
- **Committed in:** `8590254`

**2. [Rule 1 - Bug] Stale COMPONENTS packages desynced manifest**
- **Found during:** Task 2 (after fixing over-match)
- **Issue:** Prior-run folders (`needs-review/a|p|ul`) remained on disk while new manifest listed only current packages
- **Fix:** Remove and recreate hub `COMPONENTS/` at start of each extract run
- **Files modified:** `scripts/extract-components.mjs`
- **Verification:** manifest `items.length` equals package dirs; smoke green
- **Committed in:** `8590254`

---

**Total deviations:** 2 auto-fixed (2× Rule 1)
**Impact on plan:** Correctness for honesty/manifest parity; no architectural scope change. No `library/` writes.

## Issues Encountered

None beyond the over-match / stale-package fixes above. Task 1 smoke went green immediately — multi-hit gate already routed the mashup to needs-review before Task 2 placard/composite polish.

## Known Stubs

- Typed/needs-review packages may still use CSS stub comment when harvest empty — intentional closed-package honesty from 02-02, not a Gallery stub.
- Bare `<header>` wrappers without taxonomy match continue as needs-review (honest, not force-fit to navigation-menu).

## Threat Flags

None beyond plan register — localSlug via `cleanSlug` under `needs-review/` (T-02-08); notes required (T-02-09); placard XSS accept for standalone preview (T-02-03).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 2 EXT-01..03 success criteria met via Plans 01–03. Phase 3 can sync typed packages and deliberately skip or quarantine `needs-review/` until reclassified. Do not write extract output into `library/` from this CLI.

## Self-Check: PASSED

- FOUND: scripts/extract-components.mjs
- FOUND: scripts/smoke-extract.mjs
- FOUND: scripts/fixtures/extract-hub/site/index.html
- FOUND: references/deliverables.md
- FOUND: scripts/init-clone.mjs
- FOUND: 02-03-SUMMARY.md
- FOUND commits: 439da63, 8590254, a32eb18
- deliverables.md + init-clone COMPONENTS/extract-components markers present
- smoke:extract green (typed + needs-review + library untouched)

---
*Phase: 02-component-extraction-pipeline*
*Completed: 2026-07-19*
