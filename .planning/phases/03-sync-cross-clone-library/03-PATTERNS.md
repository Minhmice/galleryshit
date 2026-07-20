# Phase 3: Sync & Cross-Clone Library - Pattern Map

**Mapped:** 2026-07-19
**Files analyzed:** 15
**Analogs found:** 14 / 15

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/sync-library.mjs` | controller (CLI) | file-I/O + transform | `scripts/extract-components.mjs` | exact — commander, hub slug, replace-by-id `fs.rm`+write, stdout |
| `scripts/lib/library-index.mjs` (optional) | utility | file-I/O + transform | `scripts/lib/component-meta.mjs` + `generate-gallery-fixtures.mjs` index write | role-match — Zod/read helpers + JSON merge |
| `scripts/smoke-sync.mjs` | test | file-I/O + batch | `scripts/smoke-extract.mjs` | exact — PASS/FAIL, spawn CLI, library snapshot |
| `scripts/generate-gallery-fixtures.mjs` | utility | file-I/O | self (lines 171–190 wipe) | exact — must change wipe → merge extracts |
| `scripts/smoke-gallery.mjs` | test | request-response + file-I/O | self (entries===81, `\bclone\b` ban) | exact — update contracts for GAL-02 |
| `package.json` (`smoke:sync`) | config | — | root `smoke:gallery` / `smoke:extract` | exact |
| `src/data/library.ts` | model / data | file-I/O + CRUD-read | self | exact — extend type + typedExtractsFor |
| `src/app/preview/[id]/[[...asset]]/route.ts` | route | request-response + file-I/O | `src/app/preview/[id]/route.ts` | exact — allowlist + NextResponse; add path/assets |
| `src/app/(gallery)/c/[id]/page.tsx` | route / page | request-response | self + `ComponentDetail` | exact — branch grid vs detail |
| `src/components/extract-card/index.tsx` | component | event-driven (nav) | `sidebar-category-item` badge + `component-detail` stub callout | role-match — card is nav affordance (UI-SPEC) |
| `src/components/extract-card-grid/index.tsx` | component | request-response (SSR props) | `gallery-sidebar` section map + UI-SPEC grid | partial — no existing card grid |
| `src/components/component-detail/index.tsx` | component | request-response | self (provenance dl) | exact — + Clone + Needs review chip |
| `src/components/command-palette/index.tsx` | component | event-driven | self (taxonomy allowlist) | exact — extend catalog via server props |
| `src/components/gallery-sidebar/index.tsx` | component | event-driven | self (filterSections) | exact — extract-aware search |
| `src/components/gallery-shell.tsx` | component / provider | event-driven | self (`activeIdFromPath`) | exact — taxonomy highlight from `taxonomyId` |

## Pattern Assignments

### `scripts/sync-library.mjs` (controller, file-I/O + transform)

**Analog:** `scripts/extract-components.mjs`

**Imports / scripts-workspace deps** (lines 9–33):
```javascript
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { assertMeta } from "./lib/component-meta.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, "package.json"));
const { Command } = require("commander");
// Sync: NO cheerio/playwright — commander (+ optional zod via component-meta) only
```

**Path containment** (lines 86–101) — apply to `library/items/{id}` dest and orphan deletes:
```javascript
function assertUnderRoot(targetPath, rootPath) {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Refusing write outside …: ${resolved}`);
  }
  return resolved;
}

function isInsideRoot(candidatePath, rootPath) {
  const resolved = path.resolve(candidatePath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}
```

**Slug + commander CLI** (lines 76–84, 779–808) — adapt to `sync <hubPath...> [--clone slug]`:
```javascript
function cleanSlug(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const program = new Command();
program
  .name("sync-library")
  .description("Promote hub COMPONENTS/ packages into repo-root library/ + index.json.")
  .argument("<hubPath...>", "One or more clone hub paths containing COMPONENTS/manifest.json")
  .option("--clone <slug>", "Override cloneSlug (kebab-case); default from hub manifest")
  .parse(process.argv);
```

**Replace-by-id package write** (extract lines 618 / 849–853 pattern — rm then rewrite):
```javascript
// extract uses: fs.rmSync(pkgDir, { recursive: true, force: true });
// sync should:
const dest = path.join(repoRoot, "library", "items", compositeId);
assertUnderRoot(dest, path.join(repoRoot, "library", "items"));
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(srcPkgDir, dest, { recursive: true });
```

**Hub manifest read source of truth** — shape from `scripts/fixtures/extract-hub/COMPONENTS/manifest.json`:
```json
{
  "schemaVersion": 1,
  "cloneSlug": "extract-hub",
  "items": [
    { "id": "button--get-started", "path": "ui/button--get-started", "taxonomyId": "button", "category": "ui" },
    { "id": "header", "path": "needs-review/header", "taxonomyId": null, "category": "needs-review" }
  ]
}
```
Composite id: `` `${cloneSlug}--${item.id}` `` (D-01). Parse clones by splitting on **first** `--` only.

**Package meta validate** — reuse `assertMeta` from `scripts/lib/component-meta.mjs` (lines 13–48) before promoting; honor `meta.preview.entry` default `preview.html`.

**Stdout contract** — follow `03-UI-SPEC.md` Sync CLI table (`Syncing…`, `↑`/`↻`, `[needs-review]`, `✗ removed orphan`, `Done…`), not extract’s `INFO`/`PASS`/`WARN` prefixes (different surface; extract pattern only for exit/`main().catch`).

**Error exit** (extract lines 935–938):
```javascript
main().catch((error) => {
  console.error(`Error: ${error.message}. Fix hub path or --clone slug (kebab-case).`);
  process.exit(1);
});
```

**Critical merge rule:** Never rewrite `index.json` from fixtures only. Upsert extracts by composite id; preserve `source: "fixture"` and other clones’ extracts; orphan-purge only matching `cloneSlug`.

---

### `scripts/lib/library-index.mjs` (optional utility, file-I/O)

**Analogs:** `scripts/lib/component-meta.mjs` (Zod helpers); `scripts/generate-gallery-fixtures.mjs` (index shape)

**Index write shape today** (generate-gallery-fixtures lines 171–190) — extend, do not rename `entries`:
```javascript
const index = { version: 1, entries: [] };
// … push fixtures …
fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");
```

**Recommended shared helpers (if extracted):**
- `readLibraryIndex(repoRoot)` / `writeLibraryIndex(repoRoot, index)`
- `upsertEntry(entries, entry)` by `id`
- `purgeOrphansForClone(entries, cloneSlug, keepIds: Set)`
- Optional Zod for sync entry: `id`, `label`, `taxonomy`, `taxonomyId` nullable, `source` enum `fixture|extract`, `cloneSlug` nullable, `path`

If skipped, keep these helpers inline in `sync-library.mjs` (same as extract keeping write logic local).

---

### `scripts/smoke-sync.mjs` (test, file-I/O + batch)

**Analog:** `scripts/smoke-extract.mjs`

**PASS/FAIL harness** (lines 21–38):
```javascript
let failed = 0;
function pass(msg) { console.log(`PASS  ${msg}`); }
function fail(msg) { console.error(`FAIL  ${msg}`); failed += 1; }
function info(msg) { console.log(`INFO  ${msg}`); }
function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}
```

**Library snapshot before/after** (smoke-extract lines 51–70) — adapt to assert sync **does** change `library/items` + index (invert Phase 2 “library untouched”):
```javascript
function listLibrarySnapshot(dir) {
  // walk files → { count, mtimes }
}
```

**Spawn CLI pattern** — same as smoke-extract spawning `extract-components.mjs`:
```javascript
const result = spawnSync(process.execPath, [syncCli, hubPath], {
  cwd: root,
  encoding: "utf8",
});
```

**Assert SYN-02:**
1. First sync → composite ids + `library/items/{id}/preview.html` (+ styles if present)
2. Second sync → same ids, no duplicates in `index.entries`
3. Remove a hub package / re-extract smaller set → orphan id gone from index **and** disk
4. Fixtures (`source: "fixture"`) still present after sync
5. Needs-review packages appear with `taxonomyId: null`

**Fixture hub:** reuse `scripts/fixtures/extract-hub` after extract (or pre-populated COMPONENTS/).

---

### `scripts/generate-gallery-fixtures.mjs` (utility, file-I/O) — MODIFY

**Analog:** self

**Anti-pattern to fix** (lines 171–190) — currently wipes entire index:
```javascript
const index = { version: 1, entries: [] };
for (const entry of CATALOG) {
  // write fixture HTML…
  index.entries.push({ id, label, taxonomy, source: "fixture", path: relPath });
}
fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");
```

**Target pattern:** Read existing index if present; rebuild/refresh only `source: "fixture"` rows (and fixture files); preserve `source: "extract"` entries (and leave `library/items/` untouched). Bump `version` to `2` only if discretionary schema fields are added consistently with Gallery loaders.

---

### `scripts/smoke-gallery.mjs` (test) — MODIFY

**Analog:** self

**Update entries assertion** (lines 114–120) — change exact 81 to “≥81 fixtures covering all taxonomy ids”:
```javascript
// OLD (breaks Phase 3):
if (entries.length === EXPECTED_FIXTURES) { … }
// NEW:
const fixtures = entries.filter((e) => e.source === "fixture" || !e.source);
// assert fixtures.length >= EXPECTED_FIXTURES OR every taxonomy id has a fixture entry
// allow additional source==="extract" rows
```

**Clone provenance ban** (lines 182–198) — tighten so label **Clone** is allowed:
```javascript
// OLD (conflicts with D-07 / UI-SPEC):
if (/\b(clone|recon)\b/i.test(detailSrc)) { fail(…); }
// NEW: ban CTA patterns only, e.g. /Clone this|\/clone|Re-extract|\brecon\b/i
// Require provenance labels: Id, Taxonomy, Source, Clone
```

**Preview route path** — when catch-all moves/renames, update existence check that currently requires `src/app/preview/[id]/route.ts` (lines 61–66). Assert sibling asset GET in HTTP section when `NEXT_SMOKE_URL` set (e.g. `/preview/{extractId}/styles.css` after sync fixture is available, or document optional).

**Root dep ban** — keep existing playwright/cheerio root ban; sync must not add them to root `package.json`.

---

### `package.json` (config) — MODIFY

**Analog:** existing scripts (root `package.json` lines 11–12):
```json
"smoke:gallery": "node scripts/smoke-gallery.mjs",
"smoke:extract": "node scripts/smoke-extract.mjs"
```
Add `"smoke:sync": "node scripts/smoke-sync.mjs"`. Optional `"sync:library": "node scripts/sync-library.mjs"` — Claude’s discretion (same family as extract being invoked via `node scripts/...`).

---

### `src/data/library.ts` (model, file-I/O + CRUD-read) — MODIFY

**Analog:** self (entire file)

**Extend type** (lines 3–15) — keep `entries` key:
```typescript
export type LibraryEntry = {
  id: string;
  label: string;
  taxonomy: string;
  source: string;
  path: string;
  // Phase 3:
  taxonomyId?: string | null;
  cloneSlug?: string | null;
};

export type LibraryIndex = {
  version: number;
  entries: LibraryEntry[];
};
```

**Allowlist / traversal** (lines 26–43) — keep as-is for composite ids (`acme--button--get-started` has no `/` so `hasTraversal` OK):
```typescript
export async function getEntry(id: string): Promise<LibraryEntry | null> {
  if (hasTraversal(id)) return null;
  const index = await getLibraryIndex();
  return index.entries.find((e) => e.id === id) ?? null;
}
```

**GAL-02 query** (from RESEARCH — new helper):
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
Normalize fixture filter: missing `taxonomyId` on fixtures → treat as `entry.id` for compatibility. Prefer extracts for detail title via `entry.label` when `source === "extract"`.

---

### `src/app/preview/[id]/[[...asset]]/route.ts` (route, request-response) — NEW/REPLACE

**Analog:** `src/app/preview/[id]/route.ts`

**Allowlist + HTML 404 + nosniff** (current lines 1–56) — keep structure; stop hardcoding fixtures path:
```typescript
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getEntry, isAllowedPreviewId } from "@/data/library";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string; asset?: string[] }> },
) {
  const { id, asset } = await ctx.params;
  if (!(await isAllowedPreviewId(id))) {
    return new NextResponse(
      "<!doctype html><title>Preview unavailable</title><p>Preview unavailable.</p>",
      {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  const entry = await getEntry(id);
  const absHtml = path.join(process.cwd(), entry!.path);
  const pkgDir = path.dirname(absHtml);
  // … asset branch: resolve + isInsideRoot(pkgDir); Content-Type by ext
  // … HTML branch: inject <base href="/preview/${encodeURIComponent(id)}/" /> if missing
}
```

**Path containment for assets** — copy extract’s `isInsideRoot` (or duplicate small helper in Gallery route / shared util). Reject `..` segments.

**Relative URL fix (required):** inject `<base href="/preview/{id}/">` OR serve document at `/preview/{id}/preview.html`. Verified: `./styles.css` against `/preview/foo` resolves to `/preview/styles.css` (wrong).

**Delete/relocate** old `src/app/preview/[id]/route.ts` so Next catch-all wins; keep smoke’s “no `page.tsx` under preview” rule.

---

### `src/app/(gallery)/c/[id]/page.tsx` (page, request-response) — MODIFY

**Analog:** self (lines 1–13)

**Current:**
```typescript
export default async function ComponentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const entry = await getEntry(id);
  return <ComponentDetail id={id} entry={entry} />;
}
```

**Target branch (D-04/D-06):**
```typescript
import { getEntry, getLibraryIndex, typedExtractsFor } from "@/data/library";
import { findTaxonomyItem } from "@/data/taxonomy";
import { ExtractCardGrid } from "@/components/extract-card-grid";
import { ComponentDetail } from "@/components/component-detail";

// if findTaxonomyItem(id) && typedExtractsFor(index, id).length >= 1
//   → <ExtractCardGrid taxonomyId={id} extracts={typed} />
// else
//   → <ComponentDetail id={id} entry={await getEntry(id)} />
// Composite extract ids: getEntry(id) + ComponentDetail (never grid)
```

Needs-review (`taxonomyId: null`) never contributes to typed supersede count (D-12).

---

### `src/components/extract-card/index.tsx` (component, event-driven nav) — NEW

**Analogs:** `sidebar-category-item` (badge chip geometry); `component-detail` (muted callout / typography tokens)

**Chip geometry** from sidebar-category-item (lines 22–25) — Needs review uses caution tokens from UI-SPEC:
```tsx
<span className="inline-flex h-5 shrink-0 items-center rounded-full bg-blue-500/15 px-1.5 text-[11px] leading-none font-medium text-blue-300">
  {item.badge}
</span>
// Needs review: bg-amber-500/15 text-amber-200 (UI-SPEC) — same h-5 / text-[11px]
```

**Card chrome (UI-SPEC):** `border-border` + `bg-card` + `p-4`; title `text-sm font-medium`; meta `{cloneSlug}`; click → `/c/{compositeId}`. No shadow stack, no scores, no clone CTAs. Prefer `Link` or `router.push` allowlisted to `entry.id` from index props only.

---

### `src/components/extract-card-grid/index.tsx` (component) — NEW

**Analog:** no prior card grid — follow UI-SPEC layout + sidebar section mapping style

```tsx
// grid gap-4; sm:grid-cols-2; lg:grid-cols-3; mt-8 for pane
// optional intro: "{N} extracts" across clones
// map extracts → <ExtractCard key={e.id} entry={e} />
```

Main pane `h1` remains taxonomy label (`text-2xl`) — card titles stay body size.

---

### `src/components/component-detail/index.tsx` (component) — MODIFY

**Analog:** self (provenance `dl` lines 62–75)

```tsx
<dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
  <div>
    <dt className="text-xs font-medium text-muted-foreground">Id</dt>
    <dd className="mt-1 text-foreground">{id}</dd>
  </div>
  {/* Taxonomy, Source — keep */}
  {/* ADD Clone column: entry?.cloneSlug ?? "—" */}
  {/* widen grid: sm:grid-cols-4 when Clone present */}
</dl>
```

**Deltas:**
- Prefer `entry.label` for extract titles when present; taxonomy `findTaxonomyItem(id)` only for taxonomy/fixture ids
- Show **Needs review** chip when `entry.taxonomyId == null && entry.source === "extract"`
- Keep stub callout for `source === "fixture"` (lines 48–56)
- Smoke must allow word `Clone` as `dt` label

**PreviewFrame** — keep sandbox iframe `src={`/preview/${id}`}` (`preview-frame/index.tsx` lines 7–18); base-tag fix is in Route Handler, not chrome.

---

### `src/components/command-palette/index.tsx` (component) — MODIFY

**Analog:** self (allowlist navigate lines 12–63)

```tsx
function taxonomyItems(): CategoryItem[] { /* existing */ }

const navigateTo = (id: string) => {
  const allowed = catalog.some((item) => item.id === id);
  if (!allowed) return;
  router.push(id === "featured" ? "/" : `/c/${id}`);
  close();
};
```

**D-08 pattern:** Accept optional `extractItems` prop (or unified search rows) from server parent — **do not** free-type segments. Merge taxonomy + extract `{ id, label }` into `catalog` for filter. Update placeholders to “Search gallery…” per UI-SPEC. Keep ⌘K / Esc / arrow keys machinery unchanged.

**Feed extracts:** Prefer server read of `getLibraryIndex()` in a thin server wrapper / layout injecting props into client shell — avoid new `/api` (RESEARCH open Q #2).

---

### `src/components/gallery-sidebar/index.tsx` (component) — MODIFY

**Analog:** self (`filterSections` lines 32–48)

```tsx
function filterSections(sections, query) {
  const q = query.trim().toLowerCase();
  if (!q) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
```

**D-08:** When query present, also match synced extract labels/ids (extra list section or inject synthetic hits). Preserve taxonomy nav when query empty. Optional typed count badges via existing `item.count` trailing in `sidebar-category-item` (discretion).

**Placeholder:** UI-SPEC “Search gallery” if changing `SidebarSearch` copy.

---

### `src/components/gallery-shell.tsx` (component) — MODIFY

**Analog:** self (`activeIdFromPath` lines 10–14)

```tsx
function activeIdFromPath(pathname: string): string {
  if (pathname === "/" || pathname === "") return "featured";
  const match = pathname.match(/^\/c\/([^/]+)\/?$/);
  return match?.[1] ?? "featured";
}
```

**Pitfall 5 fix:** Composite ids must not drive sidebar `activeId` directly. Resolve via index entry → `taxonomyId` (or pass taxonomy active id from server page). Needs-review detail may highlight none. Keep `CommandPalette` mount; pass extract catalog props here if this remains the injection point.

Header `resolveTitle(activeId)` may also need extract-aware titles for composite routes (use entry.label).

---

## Shared Patterns

### CLI writes; Gallery reads only
**Source:** Phase 1–2 boundary + `extract-components` help text (“Never writes to repo-root library/”)
**Apply to:** `sync-library.mjs` (sole promote writer), all `src/app/**` / `src/components/**`
- No Gallery HTTP route runs sync/extract/Playwright
- Preview Route Handler only reads allowlisted `entry.path`

### Replace-by-id + path containment
**Source:** `scripts/extract-components.mjs` `assertUnderRoot` / `fs.rmSync` + `fs.cpSync`
**Apply to:** sync promote + orphan purge + preview asset catch-all
```javascript
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
// preview assets: path.resolve + relative stays inside pkgDir
```

### Index merge (never wipe extracts)
**Source:** Anti-pattern in `generate-gallery-fixtures.mjs` lines 171–190; RESEARCH Pattern 1
**Apply to:** `sync-library.mjs`, fixture generator update
- Upsert by `id`; preserve fixtures + other clones; purge orphans per `cloneSlug` only

### Preview isolation
**Source:** `src/app/preview/[id]/route.ts` + `PreviewFrame` sandbox
**Apply to:** catch-all asset route
- HTML + siblings via Route Handler; `X-Content-Type-Options: nosniff`
- No `page.tsx` under `preview/`; never inject extract HTML into Gallery chrome

### Allowlist navigation
**Source:** `command-palette` `navigateTo` + `isAllowedPreviewId`
**Apply to:** palette, sidebar extract hits, `/c/[id]`, `/preview/[id]`
- Only ids present in taxonomy catalog and/or `library/index.json`

### Smoke PASS/FAIL + spawn
**Source:** `smoke-extract.mjs` / `smoke-gallery.mjs`
**Apply to:** `smoke-sync.mjs` + gallery smoke edits
```javascript
console.log(`PASS  ${msg}`);
console.error(`FAIL  ${msg}`);
process.exit(failed ? 1 : 0);
```

### Provenance UI (no scores / no clone CTAs)
**Source:** `component-detail` + UI-SPEC
**Apply to:** detail + extract cards
- Labels: Id / Taxonomy / Source / **Clone**
- Needs review chip: amber caution tokens only
- Smoke bans CTA patterns, not the word Clone

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/components/extract-card-grid/index.tsx` | component | SSR props → grid | No existing multi-card browse pane; use UI-SPEC grid tokens + `ExtractCard` + page branch pattern |

*(Extract card itself has partial analogs via badge chip + border card tokens; grid layout is the gap.)*

## Metadata

**Analog search scope:** `scripts/**/*.mjs`, `src/data/**`, `src/app/**`, `src/components/**`, `package.json`, phase `03-CONTEXT.md` / `03-RESEARCH.md` / `03-UI-SPEC.md`
**Files scanned:** ~45 relevant (scripts CLIs + gallery surfaces)
**Pattern extraction date:** 2026-07-19
**Key constraints carried forward:** no cheerio/playwright in root Next deps; no shadcn init; repo-root `library/` (not `gallery/library/`)
