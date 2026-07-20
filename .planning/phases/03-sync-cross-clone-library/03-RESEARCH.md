# Phase 3: Sync & Cross-Clone Library - Research

**Researched:** 2026-07-19
**Domain:** CLI sync promotion + Next.js Gallery browse/preview for cross-clone extracts
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Library ids (SYN-01 / multi-clone)
- **D-01:** Central library ids are **clone-scoped composites**: `{cloneSlug}--{hubLocalId}` (e.g. `acme--button--get-started`). Hub-local id stays the package folder basename from Phase 2.
- **D-02:** Gallery deep links and iframe preview use the **composite id** (`/c/[id]`, `/preview/[id]`). Taxonomy id is a **filter/metadata field**, not the only primary key.
- **D-03:** `cloneSlug` comes from hub `COMPONENTS/manifest.json` (or CLI override); must be filesystem-safe kebab-case.

#### Fixtures policy
- **D-04:** **Supersede fixtures:** Keep Phase 1 taxonomy stubs (`source: "fixture"`) until at least one **typed** synced extract exists for that `taxonomyId`. When extracts exist for a type, browse/detail for that type prefer extracts; fixture remains available only as fallback when no typed extract exists for that slot.
- **D-05:** Do not hard-delete fixture files from disk unless planner finds a clean regeneration path; index presentation is the truth for GAL-02.

#### Browse UX (GAL-02)
- **D-06:** Keep Phase 1 **taxonomy sidebar**. Selecting a taxonomy type shows a **list/grid of all synced extracts** with that `taxonomyId` (multi-clone cards). If none, show the fixture stub detail as today.
- **D-07:** Provenance on detail continues: Id / Taxonomy / Source (+ cloneSlug). No scores. No clone CTAs.
- **D-08:** Sidebar search + ⌘K must include **synced extract labels/ids** (not taxonomy-only), without removing taxonomy navigation.

#### Sync CLI (SYN-01, SYN-02)
- **D-09:** New `scripts/sync-library.mjs`: `sync <hubPath...> [--clone slug]`. Discovers hubs from CLI args (not Gallery). Output only under repo-root `library/` + `index.json`.
- **D-10:** **Replace-by-id:** Re-sync overwrites the same composite id’s folder and index entry.
- **D-11:** **Orphan purge per clone:** After syncing a clone, remove central library items for that `cloneSlug` whose ids are absent from the new hub manifest (idempotent; no duplicates).
- **D-12:** Sync **includes `needs-review`** packages (composite ids; `taxonomyId: null`; Needs review chip in Gallery). They do not fill taxonomy slots for “supersede fixture” logic.

#### Preview serving
- **D-13:** Preview Route Handler **honors `entry.path`** from `index.json` (stop hardcoding only `library/fixtures/${taxonomyId}/preview.html`).
- **D-14:** Serve package **sibling static assets** (`styles.css`, `assets/*`) so closed packages render with CSS/images — prefer routes under `/preview/[id]/…` or equivalent mapped from the package directory; do not require inlining at sync (inline is out).

### Claude's Discretion
- Exact index schema migration (`version`/`entries` extend vs `items` rename) as long as Gallery loaders and allowlist stay coherent.
- Card layout visual density within Phase 1 Gallery DNA (do not redesign chrome).
- Whether sync lives in `scripts/` workspace package.json alongside extract.
- Git policy for committing `library/items` — recommend document in README; default commit extracts the operator chooses.

### Deferred Ideas (OUT OF SCOPE)
- Phase 4 DOC-* full skill narrative
- EXT-04/05, favorites, viewport toggles
- Config-file hub registry (user preferred CLI args)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SYN-01 | Sync promotes per-clone artifacts into a central site library + `index.json` | `sync-library.mjs` copies hub packages → `library/items/{compositeId}/`, merges `library/index.json`; repo-root `library/` (not `gallery/library/`) |
| SYN-02 | Re-sync after re-extract is idempotent | Replace-by-id (D-10) + per-clone orphan purge (D-11); smoke asserts no duplicate ids after second sync |
| GAL-02 | User lands on a library gallery that browses extracted components across clones | Taxonomy sidebar retained; type browse → typed extract grid; fixture fallback when typed count = 0; search/⌘K include extracts; preview honors `entry.path` + siblings |
</phase_requirements>

## Summary

Phase 3 connects Phase 2 hub packages to the already-shipped Next Gallery by adding a **CLI-only writer** (`scripts/sync-library.mjs`) that promotes `COMPONENTS/` into **repo-root** `library/items/` + merges `library/index.json`, and by evolving the Gallery to **read** those extracts for browsing (GAL-02) while keeping fixtures as taxonomy fallbacks. The architectural boundary stays hard: Skill/CLI writes; Gallery never walks clone hubs and never gains sync/clone UI. [VERIFIED: codebase — Phase 1 `library.ts` / `preview/[id]/route.ts`; Phase 2 extract never writes `library/`]

Critical implementation facts discovered in-repo:

1. Preview today **ignores** `entry.path` and hardcodes `library/fixtures/${id}/preview.html` — D-13 is a hard switch. [VERIFIED: `src/app/preview/[id]/route.ts`]
2. Closed packages already link `./styles.css` / `./assets/*`. Serving HTML at `/preview/{id}` **without** a trailing slash resolves `./styles.css` → `/preview/styles.css` (wrong). Catch-all sibling routes alone are insufficient unless the document base URL resolves relatives under the package id. [VERIFIED: Node `URL` resolution against `/preview/foo` vs `/preview/foo/`]
3. `scripts/generate-gallery-fixtures.mjs` **rewrites the entire** `index.json` — sync merge will be wiped if fixture regen runs naively after sync. [VERIFIED: `generate-gallery-fixtures.mjs` lines ~171–190]
4. Phase 1 `smoke-gallery.mjs` asserts `entries.length === 81` and bans `\bclone\b` in `ComponentDetail` — both break Phase 3 (extract entries inflate count; UI-SPEC requires provenance label **Clone**). Smokes must be updated in the same plan wave. [VERIFIED: `scripts/smoke-gallery.mjs`]

**Primary recommendation:** Ship `sync-library.mjs` (commander, scripts workspace deps only) promoting to `library/items/{compositeId}/` with extended `entries[]` schema; evolve Gallery loaders + `/c/[id]` branch (grid vs fixture); replace preview Route Handler with `entry.path` + optional catch-all asset segment and a `<base href="/preview/{id}/">` (or equivalent URL base) so package relatives work; add `smoke:sync` + fix gallery smoke; never add Playwright/cheerio to root Next `package.json`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Discover hub + read `COMPONENTS/manifest.json` | API / Backend (CLI Node process) | — | Operator-invoked; not request path |
| Copy packages → `library/items/` + merge `index.json` | API / Backend (CLI) | Database / Storage (filesystem) | Sync is sole writer of promoted extracts (fixtures writer coexists carefully) |
| Orphan purge per `cloneSlug` | API / Backend (CLI) | — | DeleteFS + index rewrite; no Gallery UI confirm |
| Taxonomy sidebar + type counts | Browser / Client | Frontend Server (SSR data props) | Phase 1 client sidebar; counts from index load |
| Type browse → extract card grid | Frontend Server (SSR) | Browser / Client | `/c/{taxonomyId}` server page chooses grid vs fixture |
| Extract detail + provenance | Frontend Server (SSR) | — | `/c/{compositeId}` reads index allowlist |
| Search / ⌘K extract catalog | Browser / Client | Frontend Server (pass index subset) | Client filter; allowlist navigation only |
| Serve preview HTML + siblings | Frontend Server (Route Handler) | CDN / Static (filesystem artifacts) | Isolation boundary; never run extract/Playwright |
| Fixture stub HTML on disk | CDN / Static | CLI (fixture generator) | Keep files (D-05); presentation via index |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js (ESM scripts) | v25.2.1 local / LTS-ok | Sync CLI runtime | Same family as `extract-components.mjs` [VERIFIED: `node --version`] |
| `commander` | 15.0.0 (scripts workspace) | `sync <hubPath...> [--clone]` argv | Phase 2 pattern; already installed under `scripts/` [VERIFIED: npm registry + `scripts/package.json`] |
| `zod` | 4.4.3 (scripts workspace) | Optional validate hub meta / index entries at sync | Phase 2 `component-meta.mjs` already uses it [VERIFIED: npm registry] |
| Next.js App Router Route Handlers | 16.2.10 (root) | Serve preview HTML + sibling assets | Already ships isolation path [VERIFIED: `package.json` + Next docs] |
| React / TypeScript / Tailwind v4 | existing pins | Gallery UX extensions | Phase 1 DNA; UI-SPEC inherits tokens [VERIFIED: repo] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `fast-glob` | 3.3.3 (scripts) | Optional package discovery under hub | Only if manifest missing / recovery path — prefer manifest as source of truth [VERIFIED: npm registry] |
| `node:fs` / `node:path` | builtin | Copy + purge + path containment | Always for sync I/O |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Extend `entries[]` schema | Rename to ARCHITECTURE `items[]` | Rename forces larger Gallery/smoke churn for no user value — **reject for v1** |
| Absolute URL rewrite at sync | Keep `./` relatives + `<base>` / serve under `/preview/{id}/…` | Rewrite duplicates extract work; D-14 prefers mapped routes over inlining; base/serve-path is cheaper |
| New npm deps for sync | fs-extra / rimraf / chalk | Unnecessary; Node builtins + existing commander suffice |
| `public/` static export of items | Route Handler allowlist | Static public bypasses allowlist / path checks; weaker for untrusted extract trees |

**Installation:**

```bash
# No new packages required if scripts workspace already installed:
cd scripts && npm install
# Root Next package.json: do NOT add playwright, cheerio, zod, commander
```

**Version verification (2026-07-19):** `commander@15.0.0`, `zod@4.4.3`, `fast-glob@3.3.3`, `next@16.2.10` via `npm view`. [VERIFIED: npm registry]

## Package Legitimacy Audit

> No **new** external packages recommended for this phase. Reused scripts-workspace packages audited below.

| Package | Registry | Age | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|-----|-----------|-------------|-----------|-------------|
| commander | npm | since 2011 | high (established CLI) | github.com/tj/commander.js | [OK] | Approved — already in `scripts/` |
| zod | npm | established | high | github.com/colinhacks/zod | [OK] | Approved — already in `scripts/` |
| fast-glob | npm | established | high | github.com/mrmlnc/fast-glob | [OK] (name note) | Approved — already in `scripts/`; optional for sync |

**Packages removed due to slopcheck [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none  

**postinstall:** No network/filesystem `postinstall` scripts on commander / zod / fast-glob (scripts objects are test/build only). [VERIFIED: `npm view <pkg> scripts`]

**Root Next ban list (enforce in smoke):** do not add `playwright` or `cheerio` to root `package.json` (existing smoke-gallery contract). Sync stays in Node CLI under `scripts/`.

## Architecture Patterns

### System Architecture Diagram

```text
[Operator CLI]
     │  node scripts/sync-library.mjs <hubPath...> [--clone slug]
     ▼
[Read hub COMPONENTS/manifest.json + package dirs]
     │
     ├─► compose id = cloneSlug + "--" + hubLocalId
     ├─► copy tree → library/items/<compositeId>/  (replace-by-id)
     ├─► purge orphans for this cloneSlug not in new manifest
     └─► merge library/index.json entries (fixtures preserved)
              │
              ▼
[Gallery Next app — read only]
     │
     ├─ taxonomy.ts ──► Sidebar (always full menu)
     ├─ library/index.json ──► filter typed extracts / search catalog
     │
     ├─ /c/{taxonomyId} ──► if typed extracts≥1 → ExtractCardGrid
     │                      else → fixture ComponentDetail (Phase 1)
     ├─ /c/{compositeId} ──► extract ComponentDetail + Needs review chip?
     │
     └─ iframe /preview/{id} ──► Route Handler
            │  allowlist id ∈ index
            │  HTML from entry.path (+ base for relatives)
            └─ /preview/{id}/styles.css|assets/* ──► same package dir
```

### Recommended Project Structure

```text
scripts/
├── sync-library.mjs              # NEW — CLI entry (D-09)
├── smoke-sync.mjs                # NEW — idempotent + orphan + path assertions
├── smoke-gallery.mjs             # UPDATE — ≥81 fixtures; Clone provenance; asset check
├── generate-gallery-fixtures.mjs # UPDATE — merge or fixtures-only write (preserve extracts)
└── lib/
    └── library-index.mjs         # OPTIONAL shared read/merge helpers (sync + smokes)

library/
├── index.json                    # fixtures + extracts (sync merges)
├── fixtures/<taxonomyId>/…       # Phase 1 stubs — keep on disk (D-05)
└── items/<compositeId>/          # promoted packages (preview.html, styles.css, assets/, meta.json)

src/
├── data/library.ts               # extend LibraryEntry; helpers listByTaxonomyId / extracts
├── app/preview/[id]/[[...asset]]/route.ts   # honor entry.path + siblings (D-13/14)
├── app/(gallery)/c/[id]/page.tsx # branch: taxonomy grid vs extract/fixture detail
└── components/
    ├── extract-card/             # NEW — UI-SPEC card
    ├── extract-card-grid/        # NEW
    ├── component-detail/         # + Clone + Needs review chip
    ├── command-palette/          # + extract catalog (D-08)
    └── gallery-sidebar/          # + extract-aware search; optional typed counts
```

Path name note: early research docs say `gallery/library/` — **locked override is repo-root `library/`**. [CITED: 03-CONTEXT.md]

### Pattern 1: Promote then merge index (not wipe)

**What:** For each hub item, `fs.cp` package dir → `library/items/{compositeId}/` (recursive, force). Upsert one index entry by composite id. Preserve all `source: "fixture"` entries and other clones’ extract entries.

**When to use:** Always for SYN-01/02.

**Example:**

```javascript
// Conceptual — sync-library.mjs
const compositeId = `${cloneSlug}--${hubLocalId}`; // D-01
const dest = path.join(repoRoot, "library", "items", compositeId);
await fs.rm(dest, { recursive: true, force: true }); // replace-by-id D-10
await fs.cp(srcPkgDir, dest, { recursive: true });
upsertEntry(index, {
  id: compositeId,
  label: meta.label || hubLocalId,
  taxonomy: meta.category,          // bucket: ui | marketing | needs-review
  taxonomyId: meta.taxonomyId,      // nullable — filter key for D-06/D-12
  source: "extract",
  cloneSlug,
  path: path.posix.join("library", "items", compositeId, meta.preview?.entry || "preview.html"),
});
```

### Pattern 2: Composite id compose/parse

**What:** Compose `${cloneSlug}--${hubLocalId}`. Parse by splitting on the **first** `--` only (`cloneSlug` must not contain `--`; single hyphens like `extract-hub` OK — D-03).

**When to use:** Sync write, orphan listing, optional smoke. Gallery preferably uses explicit `cloneSlug` field (do not re-parse for display).

### Pattern 3: Taxonomy browse supersede (presentation)

**What:** On `/c/{taxonomyId}` where `taxonomyId` is a known taxonomy row:  
`typed = entries.filter(e => e.source==="extract" && e.taxonomyId===taxonomyId)`  
If `typed.length ≥ 1` → render `ExtractCardGrid`; else → Phase 1 fixture detail for that id. Needs-review (`taxonomyId: null`) never contributes to this count (D-12).

**When to use:** GAL-02 main-pane type selection.

### Pattern 4: Preview path + sibling assets (D-13/14)

**What:** Replace hardcoded fixtures path with resolve `entry.path` under repo root after allowlist. Serve siblings via optional catch-all Route Handler under `/preview/[id]/[[...asset]]` per Next dynamic segments. [CITED: nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes]

**Relative URL fix (required):** Inject `<base href="/preview/{encodeURI(id)}/">` into served HTML (if missing) **or** point iframe at `/preview/{id}/preview.html`. Verified: `new URL('./styles.css','http://x/preview/foo')` → `/preview/styles.css`. [VERIFIED: Node URL]

**Content-Type map:** `.html` → `text/html`, `.css` → `text/css`, images by extension; always `X-Content-Type-Options: nosniff`. Soft-fail missing assets (404 body for that request only — no Gallery toast). [CITED: 03-UI-SPEC.md]

### Pattern 5: CLI stdout contract

Match 03-UI-SPEC lines exactly (`Syncing…`, `↑`/`↻`, `[needs-review]`, `✗ removed orphan`, `Done…`). No interactive prompts.

### Anti-Patterns to Avoid

- **Extract/sync from Gallery HTTP routes** — PITFALLS #5; keeps Playwright out of Next request path. [CITED: `.planning/research/PITFALLS.md`]
- **Wipe `index.json` on fixture regen** — destroys sync merge; update generator to merge/preserve `source:"extract"`.
- **Use taxonomy id as primary key for extracts** — multi-clone collisions (D-01/D-02).
- **Count needs-review as typed supersede** — hides honest fixture slots (D-12).
- **Hand-edit promoted items** — treat as disposable; re-extract + re-sync (PITFALLS #6).
- **Put cheerio/playwright in root `package.json`** — existing smoke ban + Phase 2 decision. [VERIFIED: smoke-gallery + STATE.md]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CLI argv parsing | Custom process.argv | `commander` (scripts) | Flags/`--clone` already consistent with extract |
| Meta validation | Ad-hoc field checks | Reuse `assertMeta` / Zod schema | Same packages Phase 2 wrote |
| Recursive copy/replace | Partial file merge | `fs.rm` + `fs.cp` replace-by-id | Guarantees no stale asset orphans inside package |
| Preview MIME / streaming | Custom static server | Next Route Handler `NextResponse` | Already isolation pattern |
| Command palette lib | cmdk/shadcn | Hand-rolled Phase 1 palette | STACK/UI forbid shadcn chrome |
| Path traversal guards | String startsWith only | `path.resolve` + `path.relative` containment (extract pattern) | Prevents `../` escapes via asset segment |

**Key insight:** Sync is a thin promote/merge; complexity is index presentation rules + preview URL base — not a new framework.

## Common Pitfalls

### Pitfall 1: Relative CSS/asset 404 under `/preview/{id}`
**What goes wrong:** Preview HTML loads; styles/images 404 at `/preview/styles.css`.  
**Why it happens:** Document URL has no trailing directory segment.  
**How to avoid:** `<base href="/preview/{id}/">` and/or serve HTML as `/preview/{id}/preview.html` + catch-all assets; smoke GET `styles.css` under id.  
**Warning signs:** Unstyled button extracts that look fine when opened as `file://` package dir.

### Pitfall 2: Fixture generator / smoke assume exactly 81 index rows
**What goes wrong:** Sync succeeds; CI/smoke fails or next fixture regen deletes extracts.  
**Why it happens:** Phase 1 contracts assumed fixtures-only catalog.  
**How to avoid:** Smoke: assert ≥81 fixture entries covering all taxonomy ids; allow additional extracts. Generator: preserve/merge extract entries.  
**Warning signs:** `entries.length === 81` assertion; generator writes `{ version, entries: [] }` from scratch.

### Pitfall 3: Smoke forbids word “clone” vs provenance **Clone**
**What goes wrong:** Adding D-07 Clone field fails `smoke-gallery`.  
**Why it happens:** Over-broad `\b(clone|recon)\b` CTA ban.  
**How to avoid:** Ban CTA patterns (`Clone this`, `/clone`, `Re-extract`) not the provenance label `>Clone</` / `Clone` dt.  
**Warning signs:** Detail UI-SPEC vs smoke conflict on first plan verify.

### Pitfall 4: Sync drift / lingering orphans
**What goes wrong:** Deleted hub packages remain in Gallery after re-sync.  
**Why it happens:** Replace without purge.  
**How to avoid:** After writing hub set for `cloneSlug`, delete index entries + `library/items/{id}` where `cloneSlug` matches and id ∉ new set (D-11). Do not purge other clones or fixtures.  
**Warning signs:** Duplicate labels; files in `items/` not in index or vice versa.

### Pitfall 5: Active sidebar highlight breaks on composite ids
**What goes wrong:** Viewing extract detail highlights nothing / wrong row.  
**Why it happens:** `activeIdFromPath` returns full composite; taxonomy rows use short ids.  
**How to avoid:** Derive highlight from entry.`taxonomyId` when present; needs-review may highlight none or a virtual state — discretion, keep taxonomy rows always visible.  
**Warning signs:** Sidebar active styles mismatch breadcrumb title.

### Pitfall 6: Path traversal via asset catch-all
**What goes wrong:** `/preview/{id}/../../.env` reads outside package.  
**Why it happens:** Naïve `path.join(pkgDir, ...asset)`.  
**How to avoid:** Resolve + require `relative` stays inside package root (same guard as extract `assertUnderRoot`). Reject absolute segments / `..`.  
**Warning signs:** 200 responses for paths outside `library/items|fixtures`.

## Code Examples

### Index entry shapes (recommended extend — Claude discretion)

```json
{
  "version": 2,
  "entries": [
    {
      "id": "button",
      "label": "Buttons",
      "taxonomy": "ui",
      "taxonomyId": "button",
      "source": "fixture",
      "cloneSlug": null,
      "path": "library/fixtures/button/preview.html"
    },
    {
      "id": "extract-hub--button--get-started",
      "label": "Buttons",
      "taxonomy": "ui",
      "taxonomyId": "button",
      "source": "extract",
      "cloneSlug": "extract-hub",
      "path": "library/items/extract-hub--button--get-started/preview.html"
    },
    {
      "id": "extract-hub--header",
      "label": "header",
      "taxonomy": "needs-review",
      "taxonomyId": null,
      "source": "extract",
      "cloneSlug": "extract-hub",
      "path": "library/items/extract-hub--header/preview.html"
    }
  ]
}
```

Keep key name `entries` (Phase 1 shipped). Bump `version` to `2` when optional fields land. Loaders treat missing `taxonomyId` on fixtures as `id` for filter compatibility. [ASSUMED: version bump convention — coherent either way if loaders tolerate]

### Preview Route Handler sketch

```typescript
// Source: Next.js Route Handler + catch-all params pattern
// https://nextjs.org/docs/app/api-reference/file-conventions/route
// https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string; asset?: string[] }> },
) {
  const { id, asset } = await ctx.params;
  if (!(await isAllowedPreviewId(id))) return html404();
  const entry = await getEntry(id);
  const pkgDir = path.dirname(path.join(process.cwd(), entry!.path));

  if (!asset || asset.length === 0) {
    let html = await readFile(path.join(process.cwd(), entry!.path), "utf8");
    if (!/<base\s/i.test(html)) {
      html = html.replace(
        /<head([^>]*)>/i,
        `<head$1><base href="/preview/${encodeURIComponent(id)}/" />`,
      );
    }
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const rel = asset.join("/");
  const filePath = path.resolve(pkgDir, rel);
  if (!isInsideRoot(filePath, pkgDir)) return new NextResponse(null, { status: 404 });
  // read + content-type…
}
```

### Typed extract query for GAL-02

```typescript
export function typedExtractsFor(
  index: LibraryIndex,
  taxonomyId: string,
): LibraryEntry[] {
  return index.entries.filter(
    (e) => e.source === "extract" && e.taxonomyId === taxonomyId,
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| ARCHITECTURE `gallery/library/` + Vite gallery | Repo-root `library/` + Next App Router | Project override Phase 1–2 | Sync/output paths must not follow stale research paths |
| Hardcoded fixture preview path | `entry.path` + sibling catch-all | Phase 3 (this) | Real closed packages render |
| Taxonomy id = library primary key | Composite `{clone}--{local}` + `taxonomyId` filter | Phase 3 D-01/D-02 | Multi-clone cards |
| Fixtures-only index (81 rows) | Fixtures ∪ extracts merge | Phase 3 | Smokes/generators must stop assuming exact length |

**Deprecated/outdated:**
- Writing extracts straight into Gallery without hub promote — anti-pattern (ARCHITECTURE #2).
- Website-triggered sync — forbidden (PITFALLS #5).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Bumping `index.json` `version` to `2` is preferred but not mandatory if loaders accept optional fields on v1 | Index migration | Minor — planner may keep `version: 1` with extended fields |
| A2 | Injecting `<base href>` is preferred over rewriting every relative URL at sync | Preview assets | If packages set their own `<base>`, need skip/detect logic |
| A3 | Sidebar typed-extract count badge is optional metadata (UI-SPEC) | Browse UX | No requirement failure if omitted |
| A4 | Operators commit `library/items` optionally; README note sufficient for v1 | Git policy | Operator surprise only — not a functional break |

**If empty table was required:** Not empty — A1–A4 need planner awareness; none block planning.

## Open Questions

1. **Should `/c/{taxonomyId}` still deep-link the fixture somehow when typed extracts exist?**  
   - What we know: D-04/D-06 prefer extract grid; fixture remains in index for empty typed slots.  
   - What's unclear: operator desire to preview stub while extracts exist.  
   - Recommendation: No dedicated UI in v1; fixture hidden from type browse when typed≥1; still allowlisted if somehow navigated only if product wants — prefer not expose once superseded.

2. **CommandPalette data loading for extracts**  
   - What we know: palette is a client component; taxonomy is imported statically.  
   - What's unclear: best way to feed extract catalog without bundling entire index as client secret.  
   - Recommendation: Server-pass serialized extract search rows via layout/shell props or tiny `/api` is overkill — prefer inject JSON from server parent / `gallery-shell` server wrapper reading `getLibraryIndex()` into client props. Avoid free-typed segments (keep allowlist).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | sync + smoke CLI | ✓ | v25.2.1 | — |
| npm | scripts install | ✓ | 11.6.2 | — |
| `scripts/node_modules` (commander/zod) | sync CLI | ✓ (after `cd scripts && npm i`) | per package.json | Install in Wave 0 task |
| Next.js app root | Gallery preview | ✓ | 16.2.10 | — |
| Playwright | Phase 3 sync/preview | ✗ not required | — | Must **not** add to Gallery path |
| Graphify `.planning/graphs/graph.json` | research cross-links | ✗ absent | — | Proceeded without graph |

**Missing dependencies with no fallback:** none for Phase 3 scope.

**Missing dependencies with fallback:** graph context — N/A.

## Project Constraints (from .cursor/rules/)

No `.cursor/rules/` directory found in the project root at research time. Constraints instead come from locked CONTEXT, Phase 1 smoke bans (no Playwright/cheerio in root Next deps), and UI-SPEC (no shadcn init).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Local personal gallery — no auth |
| V3 Session Management | no | — |
| V4 Access Control | partial | Preview allowlist = ids in `index.json` only; no free path browse |
| V5 Input Validation | yes | Reject traversal in `[id]` and asset segments; kebab slug validation for `--clone` |
| V6 Cryptography | no | — |

### Known Threat Patterns for sync + preview filesystem serve

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via id/asset | Tampering | `hasTraversal` + resolve-inside-package root |
| Sync writing outside `library/` | Tampering | Resolve dest under `library/items/` only |
| XSS from extract HTML into Gallery chrome | Elevation | Keep sandboxed iframe; never `dangerouslySetInnerHTML` extract into chrome |
| Accidental Playwright in web server | Denial / scope | CLI-only sync; smoke banned deps on root package.json |
| Serving unintended repo files | Info disclosure | Allowlist by index id before any read |

## Sources

### Primary (HIGH confidence)
- Repo: `03-CONTEXT.md`, `03-UI-SPEC.md`, `REQUIREMENTS.md`, `ROADMAP.md`
- Repo: `scripts/extract-components.mjs`, `scripts/lib/component-meta.mjs`, `scripts/fixtures/extract-hub/COMPONENTS/manifest.json`
- Repo: `src/data/library.ts`, `src/app/preview/[id]/route.ts`, `src/components/*`, `library/index.json`, `scripts/smoke-gallery.mjs`, `scripts/generate-gallery-fixtures.mjs`
- [Next.js Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route) — HTTP handlers, `params` Promise
- [Next.js Dynamic Routes / catch-all](https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes) — `[...slug]` / `[[...slug]]`
- npm registry: `commander@15.0.0`, `zod@4.4.3`, `fast-glob@3.3.3`, `next@16.2.10`
- slopcheck install scan: commander, zod, fast-glob → [OK]

### Secondary (MEDIUM confidence)
- `.planning/research/ARCHITECTURE.md` — promote flow / replace-by-id (path names stale: use repo-root `library/`)
- `.planning/research/PITFALLS.md` — Pitfall 5 (CLI vs UI), Pitfall 6 (sync drift)

### Tertiary (LOW confidence)
- None material beyond Assumptions Log A1–A4

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — reuse verified scripts workspace + existing Next; no new deps
- Architecture: HIGH — locked D-01…D-14 + concrete code gaps verified
- Pitfalls: HIGH — URL base, smoke conflicts, fixture regen wipe confirmed in-repo

**Research date:** 2026-07-19  
**Valid until:** 2026-08-18 (30 days — stack stable; Next minor churn possible)

---

*Nyquist Validation Architecture section omitted: `workflow.nyquist_validation` is `false` in `.planning/config.json`. Still plan `smoke:sync` + gallery smoke updates as phase acceptance (operator/CI scripts), not Nyquist gates.*
