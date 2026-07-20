---
phase: 01-next-js-gallery-shell-isolated-preview
plan: 01
subsystem: ui
tags: [nextjs, app-router, iframe, preview, tailwind, smoking-test]

requires: []
provides:
  - Next.js App Router gallery at repo root with npm run next
  - /preview/[id] Route Handler serving bare fixture HTML
  - /c/[id] detail page with sandboxed iframe
  - library/index.json + button fixture allowlist
  - scripts/smoke-gallery.mjs walking-skeleton contract
affects:
  - 01-02 sidebar taxonomy port
  - 01-03 full fixture coverage

tech-stack:
  added: [next@16.2.10, react@19.2.4, react-dom@19.2.4, typescript@5.9.3, tailwindcss@4, @tailwindcss/postcss, clsx, postcss]
  patterns:
    - Preview isolation via Route Handler (no page.tsx under /preview)
    - Gallery chrome in (gallery) route group with data-gallery-shell
    - Allowlisted filesystem reads from library/index.json

key-files:
  created:
    - package.json
    - src/app/preview/[id]/route.ts
    - src/app/(gallery)/layout.tsx
    - src/app/(gallery)/page.tsx
    - src/app/(gallery)/c/[id]/page.tsx
    - src/data/library.ts
    - library/index.json
    - library/fixtures/button/preview.html
    - scripts/smoke-gallery.mjs
  modified:
    - .gitignore
    - README.md
    - .planning/phases/01-next-js-gallery-shell-isolated-preview/01-SKELETON.md
    - next.config.ts
    - tsconfig.json

key-decisions:
  - "Scaffold via tmp-gallery create-next-app (not .tmp-gallery — npm name rejects leading dot)"
  - "Pin TypeScript 5.9.x instead of TS 7 for eslint-config-next peer range"
  - "turbopack.root = process.cwd() to avoid parent ChatBotPencilAi lockfile workspace confusion"
  - "Exclude demo/ from root tsconfig so Vite demo does not typecheck in Next build"

patterns-established:
  - "Pattern 1: /preview/[id]/route.ts returns bare text/html; never add page.tsx under preview"
  - "Pattern 2: Gallery chrome lives in src/app/(gallery)/* with data-gallery-shell"
  - "Pattern 3: Preview ids allowlisted via library/index.json + path-traversal rejection"

requirements-completed: [GAL-06, GAL-03]

duration: 12min
completed: 2026-07-19
---

# Phase 01 Plan 01: Walking Skeleton Summary

**Next.js gallery at repo root with allowlisted `/preview/button` Route Handler and sandboxed iframe on `/c/button`, proven by smoke RED→GREEN**

## Performance

- **Duration:** 12 min
- **Started:** 2026-07-19T03:00:22Z
- **Completed:** 2026-07-19T03:12:00Z
- **Tasks:** 3
- **Files modified:** 25+

## Accomplishments

- Runnable Next.js App Router gallery (`npm run next`) at repository root — Vite `demo/` is not the product path
- Isolated fixture preview: `/preview/button` serves bare HTML without `data-gallery-shell` / Sidebar chrome
- Walking Skeleton smoke harness: filesystem contract + optional HTTP via `SMOKE_START_SERVER=1` / `NEXT_SMOKE_URL`

## Task Commits

Each task was committed atomically:

1. **Task 1: Failing gallery smoke script** - `cafd4f8` (test)
2. **Task 2: Scaffold Next root app + fixture + Route Handler** - `d73b09d` (feat)
3. **Task 3: Wire /c/[id] iframe detail + home + smoke GREEN** - `3ee9f21` (feat)

**Plan metadata:** `e476570` (docs: complete plan)

## Files Created/Modified

- `package.json` / `package-lock.json` — Next scripts (`next`/`dev`/`build`/`start`/`smoke:gallery`)
- `src/app/preview/[id]/route.ts` — allowlisted bare HTML Response
- `src/data/library.ts` — `getLibraryIndex` / `getEntry` / `isAllowedPreviewId`
- `library/index.json` + `library/fixtures/button/preview.html` — first fixture
- `src/app/(gallery)/*` — shell wordmark, home link to Buttons, iframe detail
- `scripts/smoke-gallery.mjs` — walking-skeleton contract
- `README.md` — Gallery run instructions (`npm install && npm run next`)
- `01-SKELETON.md` — stack checklist marked proven

## Decisions Made

- Used `tmp-gallery` (not `.tmp-gallery`) for create-next-app because npm package names cannot start with `.`
- Kept TypeScript on 5.9.x: `typescript@latest` (7.x) breaks `eslint-config-next` peer range and Next typecheck
- Set `turbopack.root` to the gallery cwd so a parent-folder `package-lock.json` does not steal the workspace root
- Excluded `demo/` from root `tsconfig.json` so the Vite app does not fail Next builds

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] create-next-app rejected `.tmp-gallery` name**
- **Found during:** Task 2
- **Issue:** npm naming restrictions — name cannot start with a period
- **Fix:** Scaffolded into `tmp-gallery` then moved files to repo root
- **Files modified:** (temp dir only; final files as planned)
- **Verification:** Files present at root; `CLAUDE.md` preserved
- **Committed in:** `d73b09d`

**2. [Rule 3 - Blocking] TypeScript 7 peer / typecheck failure**
- **Found during:** Task 2
- **Issue:** `typescript@latest` (7.0.2) conflicts with `eslint-config-next` peers; Next build failed
- **Fix:** Pinned `typescript@^5.9.3`
- **Files modified:** `package.json`, `package-lock.json`
- **Verification:** `npm run build` exits 0
- **Committed in:** `d73b09d`

**3. [Rule 3 - Blocking] Turbopack picked parent repo as workspace root**
- **Found during:** Task 2
- **Issue:** Warning/incorrect root from `ChatBotPencilAi/package-lock.json`
- **Fix:** `turbopack.root = path.resolve(process.cwd())` in `next.config.ts`
- **Files modified:** `next.config.ts`
- **Verification:** Build no longer mis-roots; compile succeeds
- **Committed in:** `d73b09d`

**4. [Rule 3 - Blocking] demo/ Vite sources failed Next typecheck**
- **Found during:** Task 2
- **Issue:** Root `tsconfig` included `demo/src/main.tsx` (`.tsx` import extension)
- **Fix:** Exclude `demo`, `scripts`, `graphify-out` from `tsconfig.json`
- **Files modified:** `tsconfig.json`
- **Verification:** `npm run build` exits 0
- **Committed in:** `d73b09d`

**5. [Rule 1 - Bug] Windows smoke server spawn + cleanup**
- **Found during:** Task 3
- **Issue:** `spawn('npm.cmd')` → EINVAL; cleanup referenced `spawn` out of scope
- **Fix:** Spawn `node …/next/dist/bin/next start`; import `spawn` at module top; `taskkill` on Windows
- **Files modified:** `scripts/smoke-gallery.mjs`
- **Verification:** `SMOKE_START_SERVER=1 node scripts/smoke-gallery.mjs` exits 0
- **Committed in:** `3ee9f21`

---

**Total deviations:** 5 auto-fixed (4 blocking, 1 bug)
**Impact on plan:** Required for Windows + non-empty monorepo parent layout. No scope creep; Walking Skeleton goals unchanged.

## Issues Encountered

- Parent directory lockfile interferes with Next Turbopack root detection — mitigated via config.
- Node v25 + Windows `spawn` quirks for `.cmd` wrappers — mitigated by invoking Next binary with `process.execPath`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for plan 01-02 (sidebar taxonomy port) on top of `(gallery)` shell
- Preview isolation pattern locked; full fixture catalog can reuse `library/` + Route Handler

## Self-Check: PASSED

- FOUND: `package.json`, `src/app/preview/[id]/route.ts`, `library/fixtures/button/preview.html`, `scripts/smoke-gallery.mjs`, gallery routes
- FOUND commits: `cafd4f8`, `d73b09d`, `3ee9f21`
- Smoke GREEN verified with HTTP checks

---
*Phase: 01-next-js-gallery-shell-isolated-preview*
*Completed: 2026-07-19*
