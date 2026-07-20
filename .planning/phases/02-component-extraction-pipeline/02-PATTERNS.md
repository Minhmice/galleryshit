# Phase 2: Component Extraction Pipeline - Pattern Map

**Mapped:** 2026-07-19
**Files analyzed:** 12
**Analogs found:** 10 / 12

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/extract-components.mjs` | controller (CLI) | file-I/O + transform | `scripts/asset-harvest.mjs` + `scripts/mirror-site.mjs` | role-match — hub I/O + manifest; new CLI uses commander |
| `scripts/lib/taxonomy.mjs` | utility | transform | `src/data/taxonomy.ts` (`listTaxonomyIds` / `taxonomyBucketForId`) + `scripts/smoke-gallery.mjs` `extractTaxonomyIds` | exact (API shape) / role-match (runtime parse) |
| `scripts/lib/taxonomy-catalog.json` | model | file-I/O | `scripts/generate-gallery-fixtures.mjs` `CATALOG` | exact — same 81 ids + bucket labels |
| `scripts/lib/component-meta.mjs` | utility | transform | RESEARCH Zod schema (no repo Zod yet) | none — research-primary |
| `scripts/package.json` | config | — | root `package.json` + smoke ban in `smoke-gallery.mjs` | partial — isolate cheerio/zod/commander off Next |
| `scripts/smoke-extract.mjs` | test | file-I/O | `scripts/smoke-gallery.mjs` | exact — PASS/FAIL + filesystem asserts |
| `scripts/fixtures/extract-hub/**` | test fixture | file-I/O | `library/fixtures/*/preview.html` + `scripts/init-clone.mjs` hub dirs | partial — tiny hub, not library/ |
| `scripts/init-clone.mjs` | utility | file-I/O | self (extend NOTES/usage) | exact |
| `references/deliverables.md` | docs | — | existing `## RECON/` section | exact — add `## COMPONENTS/` sibling |
| Optional: `scripts/generate-gallery-fixtures.mjs` | utility | file-I/O | self | assert-only vs catalog (D-09 drift) |
| Optional live path in extract | service | request-response | `scripts/lib/playwright-loader.mjs` + `mirror-site.mjs` | exact |
| Tracker strip (discretionary) | utility | transform | `scripts/audit-clone.mjs` tracking patterns | role-match |

## Pattern Assignments

### `scripts/extract-components.mjs` (controller, file-I/O + transform)

**Primary analogs:** `scripts/asset-harvest.mjs` (manifest + per-item ok/error), `scripts/mirror-site.mjs` (`site/` hub layout + path mapping), `scripts/recon-site.mjs` (usage / try-catch exit)

**CLI family pattern** — shebang + Node builtins + top-level try/catch (asset-harvest lines 1–4, 65–100):
```javascript
#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.recon) {
    usage();
    process.exit(args.help ? 0 : 1);
  }
  // ... work ...
  console.log(manifestFile);
} catch (error) {
  console.error(`asset-harvest failed: ${error.message}`);
  process.exit(1);
}
```

**D-01 delta:** Existing scripts use hand-rolled `parseArgs`. New extract surface should use `commander` (RESEARCH), but keep the same **usage/help exit codes** and error prefix style (`extract-components failed: …`).

**Hub / site discovery pattern** (mirror-site lines 62–64, 48–55):
```javascript
const siteDir = path.join(path.resolve(args.out), "site");
fs.mkdirSync(siteDir, { recursive: true });

function urlToLocalPath(u, origin) {
  let p = u.slice(origin.length);
  const q = p.indexOf("?");
  if (q >= 0) p = p.slice(0, q);
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p.replace(/^\/+/, "");
}
```
Extract **consumes** `{hub}/site/**/*.html` offline; do not invent mirror paths. Prefer `index.html` first among matches.

**Manifest write pattern** (asset-harvest lines 86–96):
```javascript
fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
fs.writeFileSync(manifestFile, `${JSON.stringify({
  source: args.recon,
  url: recon.url,
  total: results.length,
  ok: results.filter((item) => item.status === "ok").length,
  error: results.filter((item) => item.status === "error").length,
  assets: results,
}, null, 2)}\n`);
```
Apply to hub `COMPONENTS/manifest.json`: pretty JSON + trailing newline; thin fields (schemaVersion, cloneSlug, items[]) — no scores (D-06).

**Asset naming pattern** (asset-harvest lines 28–34) — reuse for copied package assets:
```javascript
function safeName(url) {
  const parsed = new URL(url);
  const ext = path.extname(parsed.pathname).slice(0, 12);
  const base = path.basename(parsed.pathname, ext).replace(/[^a-z0-9._-]+/gi, "-").slice(0, 80) || "asset";
  const hash = crypto.createHash("sha1").update(url).digest("hex").slice(0, 10);
  return `${base}-${hash}${ext || ".bin"}`;
}
```
For root-absolute `/images/foo.png` from offline mirror, resolve under `{hub}/site` first; hash the resolved relative path or absolute file path if not a full URL.

**Batch package writer analog** (generate-gallery-fixtures lines 168–190) — mkdir per package + write files + aggregate index:
```javascript
const fixturesRoot = path.join(root, "library", "fixtures");
fs.mkdirSync(fixturesRoot, { recursive: true });
const index = { version: 1, entries: [] };

for (const entry of CATALOG) {
  const dir = path.join(fixturesRoot, entry.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "preview.html"), stubHtml(entry.label), "utf8");
  index.entries.push({ id: entry.id, label: entry.label, taxonomy: entry.taxonomy, source: "fixture", path: relPath });
}
fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");
```
**Port deltas for extract:**
- Output under `{hub}/COMPONENTS/<bucket>/<taxonomyId>--<localSlug>/` (or `needs-review/<localSlug>/`) — **never** `library/`
- Real harvest HTML, not Gallery “Stub preview — …” copy (UI-SPEC forbids stub chrome in real packages)
- Write `meta.json` + `styles.css` + optional `assets/` beside `preview.html`
- On re-run: log `INFO  Replacing existing package {path}` when dir exists (UI-SPEC)

**Optional live capture** — only via existing loader (playwright-loader lines 19–47):
```javascript
export function loadPlaywright() {
  const candidates = [/* playwright resolvers */];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try { return require(candidate); } catch { /* next */ }
  }
  throw new Error("Playwright not found. Run `npm install -D playwright`…");
}

export async function launchChromium(chromium) {
  try {
    return await chromium.launch({ headless: true });
  } catch (firstError) {
    try {
      return await chromium.launch({ headless: true, channel: "chrome" });
    } catch {
      throw firstError;
    }
  }
}
```
Match mirror-site import style: `import { loadPlaywright, launchChromium } from "./lib/playwright-loader.mjs";` then `page.content()` only when `--live` / no mirror HTML.

---

### `scripts/lib/taxonomy.mjs` + `taxonomy-catalog.json` (utility + model, transform)

**Canonical API to mirror** (`src/data/taxonomy.ts` lines 589–627):
```typescript
export function listTaxonomyIds(): string[] {
  return [
    ...topNavItems.map((i) => i.id),
    ...categorySections.flatMap((s) => s.items.map((i) => i.id)),
  ];
}

export const TAXONOMY_ID_COUNT = 81;

export function taxonomyBucketForId(
  id: string,
): "top" | "marketing" | "ui" | null {
  if (topNavItems.some((i) => i.id === id)) return "top";
  for (const section of categorySections) {
    if (section.items.some((i) => i.id === id)) {
      return section.id === "marketing" ? "marketing" : "ui";
    }
  }
  return null;
}
```

**Catalog data source** already duplicated in `scripts/generate-gallery-fixtures.mjs` lines 16–101 (`CATALOG` with `id`, `label`, `taxonomy: 'top'|'marketing'|'ui'`). Prefer generating `taxonomy-catalog.json` from `taxonomy.ts` (or one-shot from CATALOG) so extract does **not** invent a fourth list.

**Runtime id parse for smoke / generators** (`smoke-gallery.mjs` lines 95–105):
```javascript
function extractTaxonomyIds(src) {
  const ids = [];
  const re = /\bid:\s*["']([a-z0-9-]+)["']/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[1] === "marketing" || m[1] === "ui") continue;
    ids.push(m[1]);
  }
  return [...new Set(ids)];
}
```
`taxonomy.mjs` should **read committed JSON** at runtime (`createRequire` / `fs.readFileSync` beside the module). Use the regex helper only in generator or smoke to assert `ids.length === 81` and set equality with `taxonomy.ts`.

**Suggested `taxonomy.mjs` surface:**
- `loadCatalog()` → `{ version, ids[], byId }`
- `isKnownId(id)`, `bucketForId(id)`, `labelForId(id)`, `TAXONOMY_ID_COUNT`

---

### `scripts/lib/component-meta.mjs` (utility, transform)

**No codebase analog** for Zod. Use RESEARCH Zod 4 schema (D-05/D-06). Keep module beside extract so Phase 3 sync can reuse.

**Package file set analog** — Phase 1 fixtures only have `preview.html` (`library/fixtures/button/preview.html`). Closed package shape is decision-driven:
- `meta.json` (Zod-validated before write)
- `preview.html` (minimal document linking `./styles.css`)
- `styles.css` (or stub comment + notes)
- `assets/` when binaries copied

**needs-review meta shape** (CONTEXT D-10):
```javascript
{
  id: localSlug,
  cloneSlug,
  sourceUrl,
  category: "needs-review",
  type: "untyped",
  label: localSlug,
  taxonomyId: null,
  confidence: "low",
  preview: { entry: "preview.html" },
  assets: [],
  extractedAt: new Date().toISOString(),
  schemaVersion: 1,
  notes: "…why ambiguous…",
}
```

---

### `scripts/package.json` (config)

**Anti-pattern already enforced** (`smoke-gallery.mjs` lines 47–58):
```javascript
for (const banned of ["playwright", "cheerio"]) {
  if (Object.prototype.hasOwnProperty.call(depKeys, banned)) {
    fail(`package.json must not depend on ${banned}`);
  } else {
    pass(`no ${banned} dependency`);
  }
}
```
Install `cheerio`, `zod`, `commander`, `fast-glob` under `scripts/package.json` only. Resolve imports relative to the scripts workspace (run from repo: `node scripts/extract-components.mjs` with modules resolvable via `scripts/node_modules`).

---

### `scripts/smoke-extract.mjs` (test, file-I/O)

**Analog:** `scripts/smoke-gallery.mjs` lines 14–27, 90–160

```javascript
let failed = 0;

function pass(msg) {
  console.log(`PASS  ${msg}`);
}

function fail(msg) {
  console.error(`FAIL  ${msg}`);
  failed += 1;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}
```

**Port deltas:**
1. Spawn/run extract against `scripts/fixtures/extract-hub`
2. Assert typed + `needs-review` dirs contain `meta.json`, `preview.html`, `styles.css`
3. Zod-parse each `meta.json` via `component-meta.mjs`
4. Assert no writes under repo `library/`
5. Assert catalog count 81 / set equality with `taxonomy.ts` parse
6. Exit non-zero if `failed > 0` (same gallery smoke final pattern)

Do **not** start Next or hit Gallery HTTP.

---

### `scripts/fixtures/extract-hub/**` (test fixture, file-I/O)

**Hub scaffold analog** (`init-clone.mjs` lines 112–132):
```javascript
fs.mkdirSync(path.join(project, "RECON", "screenshots"), { recursive: true });
fs.writeFileSync(path.join(project, "NOTES.md"), notesTemplate({…}));
```

Fixture hub needs at least:
- `RECON/` (may be empty placeholder)
- `site/index.html` with landmark/semantic regions that yield ≥1 typed + ≥1 ambiguous candidate

Not a Gallery fixture — do not place under `library/fixtures/`.

---

### `scripts/init-clone.mjs` (modify)

**Analog:** self. Extend `usage()` Creates: list and/or `notesTemplate` with a short **COMPONENTS/** tip (where extract lands; link to `node scripts/extract-components.mjs <hub>`). Do not create empty `COMPONENTS/` at init unless cheap — extract creates on first run.

**Slug helper to reuse** for `localSlug` / cloneSlug (lines 31–38):
```javascript
function cleanSlug(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
```

---

### `references/deliverables.md` (docs)

**Analog:** existing `## RECON/` block (lines 87–103). Add a sibling `## COMPONENTS/` section listing:
- `manifest.json`
- `<bucket>/<taxonomyId>--<localSlug>/` closed package files
- `needs-review/<localSlug>/` for uncertain labels
- Explicit: sync to repo `library/` is Phase 3 — not written by extract

---

### Tracker strip (discretionary)

**Analog:** `scripts/audit-clone.mjs` lines 126–129:
```javascript
{ type: "tracking", label: "Google Tag Manager", pattern: "googletagmanager|GTM-[A-Z0-9]+", flags: "gi" },
{ type: "tracking", label: "Google Analytics / gtag", pattern: "google-analytics|gtag\\s*\\(|ga\\s*\\(", flags: "gi" },
{ type: "tracking", label: "Meta Pixel / fbq", pattern: "connect\\.facebook\\.net|fbq\\s*\\(", flags: "gi" },
```
Reuse patterns as cheerio `script[src]` / inline script removal heuristics — do not port full audit walker.

---

## Shared Patterns

### Skill CLI shell
**Source:** `scripts/asset-harvest.mjs`, `scripts/init-clone.mjs`, `scripts/recon-site.mjs`  
**Apply to:** `extract-components.mjs`, `smoke-extract.mjs`  
- `#!/usr/bin/env node` + ESM `.mjs`
- Validate args → `usage()` → `process.exit(0|1)`
- Top-level `try/catch` with `${script} failed: ${error.message}`
- `fs.mkdirSync(..., { recursive: true })` before writes
- JSON files: `` `${JSON.stringify(obj, null, 2)}\n` ``

### Playwright isolation
**Source:** `scripts/lib/playwright-loader.mjs`  
**Apply to:** optional `--live` only  
- Never add `playwright`/`cheerio` to root Next `package.json` (smoke-gallery ban)
- Prefer offline `site/` HTML (D-12)

### Taxonomy single source
**Source:** `src/data/taxonomy.ts` + fixtures `CATALOG`  
**Apply to:** `taxonomy-catalog.json`, `taxonomy.mjs`, smoke assert  
- 81 kebab-case ids; buckets `top` | `marketing` | `ui`
- Never invent ids; ambiguous → `needs-review` (D-10/D-11)

### Closed package honesty
**Source:** PITFALLS + D-13/D-14; packaging habits from `asset-harvest` + `mirror-site` path discipline  
**Apply to:** every package writer  
- Rewrite resolvable URLs into `./assets/…`
- Residual absolute/CDN URLs → `meta.notes` + stdout `WARN`
- Stub CSS allowed with comment + notes; no fake closed claim

### Smoke PASS/FAIL prefixes
**Source:** `scripts/smoke-gallery.mjs`  
**Apply to:** `smoke-extract.mjs` + operator-facing extract stdout align UI-SPEC (`PASS`/`WARN`/`INFO`/`FAIL`)

### Never write Gallery library from extract
**Source:** CONTEXT D-03; Phase 1 `library/fixtures` is gallery-only  
**Apply to:** extract + smoke  
- Outputs only under `{clone-hub}/COMPONENTS/`
- Smoke must assert repo `library/` untouched by extract run

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `scripts/lib/component-meta.mjs` (Zod schemas) | utility | transform | No Zod usage anywhere in repo yet — use RESEARCH Zod 4 excerpts |
| cheerio DOM slice + CSS `url()` rewrite | service | transform | No cheerio in repo (banned at root); follow RESEARCH Pattern 1/3 sketches |

Planner should treat RESEARCH.md “Code Examples” as primary for Zod/commander/cheerio; all hub/CLI/taxonomy/smoke patterns above are concrete repo analogs.

---

## Metadata

**Analog search scope:** `scripts/**/*.mjs`, `scripts/lib/`, `src/data/taxonomy.ts`, `library/fixtures/`, `references/deliverables.md`, Phase 1 `01-PATTERNS.md` (style only)  
**Files scanned:** ~20 skill scripts + taxonomy + deliverables  
**Pattern extraction date:** 2026-07-19  
**Strong analogs used (≤5 families):** asset-harvest, generate-gallery-fixtures, smoke-gallery, taxonomy.ts + init-clone/mirror-site, playwright-loader
