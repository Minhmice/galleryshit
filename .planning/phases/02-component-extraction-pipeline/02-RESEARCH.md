# Phase 2: Component Extraction Pipeline - Research

**Researched:** 2026-07-19
**Domain:** Node ESM CLI extraction of closed HTML/CSS/asset packages from clone hubs (cheerio-first, Playwright optional)
**Confidence:** HIGH

## Summary

Phase 2 delivers a **skill/CLI-owned** extract path: `scripts/extract-components.mjs` reads an offline mirror under a clone hub (`site/` and/or `RECON/`), slices candidate regions with **cheerio**, classifies them against the same **81 kebab-case taxonomy ids** as `src/data/taxonomy.ts`, and writes **closed packages** only under `{hub}/COMPONENTS/`. Low-confidence items go to `COMPONENTS/needs-review/<localSlug>/` with `taxonomyId: null` — never force-fit. Gallery/`library/` stay untouched (Phase 3 sync).

The hard planning constraints are already locked (D-01..D-15 + `02-UI-SPEC.md`): CLI surface, package shape, meta Zod fields, folder naming, offline-first, and operator stdout copy. Discretion areas that need researched defaults are (1) **dep placement** so root Next `package.json` does not violate Phase 1 smoke’s ban on `playwright`/`cheerio`, (2) **taxonomy sharing** without a third diverging id list, (3) **slice/classify heuristics** that favor honest `needs-review` over fake menu fill, and (4) a **fixture-hub smoke** for extract acceptance without Nyquist (disabled in config).

**Primary recommendation:** Implement extract as cheerio-offline-first CLI + shared `scripts/lib/taxonomy.mjs` backed by a committed catalog JSON; install `cheerio`/`zod`/`commander` in a **`scripts/` package workspace** (not root Next deps); emit `COMPONENTS/manifest.json`; verify with a tiny fixture hub + Zod meta checks — never write to `library/`.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** New script `scripts/extract-components.mjs` (ESM, same family as existing skill scripts). Prefer `commander` for flags if adding a new argv surface; keep Playwright loading via `scripts/lib/playwright-loader.mjs` only when live capture is needed.
- **D-02:** Primary input = **path to clone hub** (directory containing `RECON/` and/or mirrored `site/`). Optional flags for `--url` / selective re-capture later are discretion; v1 must work offline from mirror HTML when present.
- **D-03:** Output **only under the clone hub** at `COMPONENTS/` — never write straight into repo-root `library/` (that is sync / Phase 3).
- **D-04:** Each component package directory contains at minimum: `meta.json`, `preview.html`, `styles.css` (may be empty stub with comment if CSS deferred with notes), and `assets/` when binaries were harvested.
- **D-05:** `meta.json` (thin schema — Zod-validate in extract script) MUST include: `id`, `cloneSlug`, `sourceUrl` (or null), `category`, `type`, `label`, `taxonomyId` (nullable when needs-review), `confidence` (`high` | `medium` | `low`), `preview.entry` (relative, default `preview.html`), `assets[]`, `extractedAt`, `schemaVersion` (start at `1`), `notes` (string, may be empty).
- **D-06:** No scores fields in `meta.json`. No Gallery UI fields (thumbs optional later).
- **D-07:** Classification targets **`components.md` / gallery taxonomy ids** (`src/data/taxonomy.ts` 81 ids) — extract tags use the same kebab-case ids as Phase 1 (`button`, `sidebar`, …).
- **D-08:** Hub folder naming supports **multiple extracts per taxonomy type** within a clone: `COMPONENTS/<bucket>/<taxonomyId>--<localSlug>/` (e.g. `COMPONENTS/ui/button--primary-cta/`). Hub-local id = folder basename; full sync id composition is Phase 3’s job.
- **D-09:** Add shared `scripts/lib/taxonomy.mjs` that reads/parses the same id list as `src/data/taxonomy.ts` (or generated JSON) — extract must not invent a third ad-hoc catalog. Exact sync mechanism (import TS vs generate JSON) is Claude’s discretion if D-07 holds.
- **D-10:** Low-confidence or ambiguous classifications write under `COMPONENTS/needs-review/<localSlug>/` with `taxonomyId: null`, `category: "needs-review"`, `type: "untyped"`, and `notes` explaining why.
- **D-11:** Never force-fit into a taxonomy id to “fill the menu.” Empty gallery slots stay as Phase 1 fixtures until Phase 3 sync.
- **D-12:** Prefer **offline slice from mirror HTML** (`site/` or recon-captured markup) + cheerio path rewrite for v1; use Playwright only when mirror is missing or operator passes an explicit live flag.
- **D-13:** Asset packaging must rewrite root-absolute URLs to package-relative `assets/` where possible; document residual failures in `meta.notes` rather than claiming closed packages that 404.
- **D-14:** Acceptance = package loads as standalone HTML (open `preview.html` or serve package dir) with critical CSS present; interaction-state previews (EXT-05) and dedup (EXT-04) are out of scope.
- **D-15:** Document `COMPONENTS/` in `references/deliverables.md` and hub scaffold notes (`init-clone`) enough that operators know where extracts land; full extract→sync skill narrative is Phase 4 DOC-*, but Phase 2 may add a short extract section so the CLI is usable.

### Claude's Discretion
- Exact cheerio/Playwright slicing heuristics, selector strategies, and confidence scoring rules (as long as D-10/D-11 hold).
- Whether to emit a hub-level `COMPONENTS/manifest.json` listing packages (recommended: yes) and its field set.
- Whether extract deps (`cheerio`, `zod`, `commander`) live in root `package.json` vs a scripts workspace — must not bundle Playwright into the Next gallery client.
- How aggressively to strip trackers (reuse audit-clone habits where cheap).

### Deferred Ideas (OUT OF SCOPE)
- **Phase 3:** Sync `COMPONENTS/` → central `library/` + `index.json`; wire Gallery to real extracts (GAL-02); resolve `entry.path` in preview Route Handler; clone-scoped global ids in index
- **Phase 4:** Full SKILL.md extract→sync narrative (DOC-*)
- **v2:** EXT-04 dedup within clone; EXT-05 interaction-state previews; LLM auto-label beyond needs-review
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| EXT-01 | Skill extracts components from a clone into per-clone folders typed against `components.md` | Shared taxonomy catalog + `COMPONENTS/<bucket>/<taxonomyId>--<localSlug>/` layout; classify against 81 ids |
| EXT-02 | Each component is a closed package (markup/CSS/assets + `meta.json`) | Package writer + asset rewrite + Zod `meta.json`; stub CSS allowed with notes |
| EXT-03 | Uncertain classifications land in explicit `needs-review` / untyped bucket | Confidence gates → `COMPONENTS/needs-review/`; `taxonomyId: null`; never force-fit |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| CLI invoke / flags / progress | Browser / Client → **local Node CLI** | — | Operator terminal; no Gallery route |
| Resolve clone hub + find mirror HTML | Local filesystem | — | D-02; `site/` / `RECON/` under hub |
| Optional live HTML capture | Local Node + Playwright | CDN / Static (source site) | Only when `--live` or mirror missing (D-12) |
| DOM slice + CSS collect + URL rewrite | Local Node (cheerio) | Filesystem mirror assets | Offline packaging; closed packages (D-13) |
| Taxonomy classify + confidence | Local Node (`taxonomy.mjs`) | — | Same ids as Gallery; no ML service |
| Write `COMPONENTS/**` packages + manifest | Local filesystem (clone hub) | — | D-03; never `library/` |
| Zod-validate meta before write | Local Node | — | D-05 schema gate |
| Tracker strip (light) | Local Node | — | Reuse audit patterns; discretionary depth |
| Standalone preview open | Browser / Client (file:// or static serve of package) | — | Acceptance D-14; Gallery unchanged |
| Gallery browse of extracts | — (deferred Phase 3) | Frontend Server (Next) | Explicitly out of Phase 2 |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js ESM | v25.2.1 (env); target `>=20.19` | Run skill scripts | Existing `scripts/*.mjs` family [VERIFIED: local `node --version`] |
| `cheerio` | **1.2.0** | Parse/slice mirror HTML, rewrite attrs | STACK + D-12; npm current [VERIFIED: npm registry] |
| `zod` | **4.4.3** | Validate `meta.json` / manifest | Zod 4 stable; STACK recommendation [VERIFIED: npm registry + zod.dev] |
| `commander` | **15.0.0** | New CLI argv surface | D-01 preference for new scripts [VERIFIED: npm registry] |
| `scripts/lib/playwright-loader.mjs` | existing | Optional live capture only | Do not add Playwright to Next deps [VERIFIED: codebase] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `fast-glob` | **3.3.3** | Discover `site/**/*.html` under hub | Multi-page mirrors [VERIFIED: npm registry] |
| Node `fs` / `path` / `crypto` | built-in | Write packages, slug/hash asset names | Match `asset-harvest.mjs` naming habits |
| Existing `audit-clone.mjs` patterns | repo | Cheap tracker heuristic strip | Discretionary; do not deep-port Phase 2 |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| cheerio | `node-html-parser` | Lighter; worse jQuery-like rewrite DX — stick to cheerio (STACK) |
| cheerio offline | Playwright `$$eval` only | Fine for live probes; weaker for multi-pass rewrite + offline (D-12) |
| commander | hand-rolled `parseArgs` | Matches older scripts; D-01 prefers commander for *new* surface |
| Zod 4 | Zod 3 / hand JSON asserts | Zod 4 is greenfield standard; use `import * as z from "zod"` |
| scripts workspace deps | root `devDependencies` | Root cheerio breaks `smoke-gallery.mjs` ban today — avoid |

**Installation (prescriptive):**

```bash
# Prefer scripts workspace so root Next package.json stays free of cheerio/playwright
mkdir -p scripts
cd scripts
npm init -y
npm install cheerio@^1.2.0 zod@^4.4.3 commander@^15.0.0 fast-glob@^3.3.3
# Playwright remains optional for --live via playwright-loader (not a Next dependency)
```

**Version verification (2026-07-19):** `cheerio@1.2.0`, `zod@4.4.3`, `commander@15.0.0`, `fast-glob@3.3.3` via `npm view`.

## Package Legitimacy Audit

slopcheck scanned packages as **[OK]** before a failed platform install step (Windows `npm` spawn); legitimacy verdicts stand. No `[SLOP]` packages recommended.

| Package | Registry | Age | Downloads (last week) | Source Repo | slopcheck | Disposition |
|---------|----------|-----|----------------------|-------------|-----------|-------------|
| cheerio | npm | since 2011 | ~25.3M | github.com/cheeriojs/cheerio | [OK] | Approved |
| zod | npm | since 2020 | ~212.7M | github.com/colinhacks/zod | [OK] | Approved |
| commander | npm | since 2011 | ~421.3M | github.com/tj/commander.js | [OK] | Approved |
| fast-glob | npm | established | ~136.4M | github.com/mrmlnc/fast-glob | [OK] (note: `fast-` name bait warning; established) | Approved |
| playwright | npm | established | (optional live) | github.com/microsoft/playwright | [OK] | Approved **only** via existing loader / optional install — **not** root Next deps |

**Packages removed due to slopcheck [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none (fast-glob name note only — keep)

## Architecture Patterns

### System Architecture Diagram

```text
[Operator]
    │  node scripts/extract-components.mjs <clone-hub> [--live] [--url]
    ▼
┌──────────────────────────── CLI (extract-components.mjs) ───────────────────────────┐
│  Validate hub has RECON/ and/or site/                                                │
│  Mode: offline (default) ──► load HTML from site/**/*.html (+ optional RECON hint)   │
│        live (--live / no mirror) ──► playwright-loader → page.content() → HTML string│
│           │                                                                          │
│           ▼                                                                          │
│  cheerio.load(html)                                                                  │
│           │                                                                          │
│           ├─► candidate regions (landmarks / semantic / keyword heuristic)            │
│           ▼                                                                          │
│  classify(candidate) via taxonomy.mjs                                                │
│           │                                                                          │
│     ┌─────┴──────────────────┐                                                       │
│     │ high/medium + unique   │  low / ambiguous / multi-hit                          │
│     ▼                        ▼                                                       │
│  typed path                  needs-review path                                       │
│  COMPONENTS/{bucket}/        COMPONENTS/needs-review/{localSlug}/                    │
│    {taxonomyId}--{slug}/                                                             │
│           │                                                                          │
│           ▼                                                                          │
│  rewrite assets → package/assets/ ; collect CSS → styles.css                         │
│  Zod-parse meta.json ; write preview.html ; optional needs-review chrome             │
│  write COMPONENTS/manifest.json                                                      │
│  stdout PASS/WARN/INFO per 02-UI-SPEC                                                │
└──────────────────────────────────────────────────────────────────────────────────────┘
                    │
                    │  NEVER
                    ▼
               library/  (Phase 3 only)
```

### Recommended Project Structure

```text
scripts/
├── extract-components.mjs          # CLI entry (commander)
├── package.json                    # cheerio, zod, commander, fast-glob (workspace)
├── node_modules/                   # script-local (gitignore or commit lock)
├── smoke-extract.mjs               # NEW — fixture-hub acceptance (recommended)
├── fixtures/
│   └── extract-hub/                # Tiny offline hub for smoke
│       ├── RECON/
│       └── site/
│           └── index.html
└── lib/
    ├── playwright-loader.mjs       # existing
    ├── taxonomy.mjs                # NEW — list ids, bucket, label, isKnownId
    ├── taxonomy-catalog.json       # NEW — committed single catalog (81 ids)
    └── component-meta.mjs          # NEW — Zod schemas + writers (optional split)

{clone-hub}/
├── RECON/
├── site/                           # preferred mirror HTML + assets
└── COMPONENTS/                     # extract output only
    ├── manifest.json
    ├── marketing/
    │   └── hero--home/
    ├── ui/
    │   └── button--primary-cta/
    └── needs-review/
        └── region-header-nav/

references/deliverables.md          # Document COMPONENTS/
scripts/init-clone.mjs              # Mention COMPONENTS/ in scaffold/usage or NOTES tip
```

### Pattern 1: Offline-first slice, live as escape hatch

**What:** Default path reads files under `{hub}/site/**/*.html` (and optionally embedded markup from RECON if present). Playwright runs only when `--live` is set or no usable mirror HTML exists.  
**When to use:** Always for v1 (D-12).  
**Example:**

```javascript
// Source: D-12 + scripts/mirror-site.mjs site/ convention [CITED: repo scripts/mirror-site.mjs]
import { load } from "cheerio"; // resolve from scripts/node_modules
import fg from "fast-glob";

const htmlFiles = await fg("**/site/**/*.html", { cwd: hub, absolute: true });
if (!htmlFiles.length && !opts.live) {
  console.error("FAIL  Clone hub not found / no mirror HTML…"); // see UI-SPEC copy
  process.exit(1);
}
const $ = load(fs.readFileSync(htmlFiles[0], "utf8"));
```

### Pattern 2: Shared taxonomy catalog JSON + thin `taxonomy.mjs`

**What:** Commit `scripts/lib/taxonomy-catalog.json` with `{ version, ids[], byId: { [id]: { label, bucket } } }` where `bucket` ∈ `top|marketing|ui` matching `taxonomyBucketForId` in `taxonomy.ts`. `taxonomy.mjs` is the only runtime API extract uses. Add a small check (in `smoke-extract` or generate script) that `ids.length === 81` and equals `listTaxonomyIds()` when compared against Gallery (script can spawn `npx tsc`/`node` with a generated snapshot — simplest: dual-read: extract ids from `taxonomy.ts` via a strict regex in a **generator**, commit JSON, CI/smoke diffs generator output).  
**When to use:** Required for D-07/D-09.  
**Anti-dup note:** `generate-gallery-fixtures.mjs` already hardcodes a third CATALOG — Phase 2 should **consume the same catalog JSON** for any new taxonomy reads and add a Wave-0-style task to either regenerate fixtures from catalog or assert fixtures CATALOG ⊆ catalog ids (do not invent a fourth list).

**Recommended generator (prescriptive):**

1. Parse `src/data/taxonomy.ts` for `id: "…"`, section membership (`topNavItems` vs `id: "marketing"` / `id: "ui"`), and `label: "…"`.
2. Write `scripts/lib/taxonomy-catalog.json`.
3. `taxonomy.mjs` only reads JSON — no TypeScript import at runtime.

### Pattern 3: Closed package writer

**What:** For each accepted slice, create package dir, write:

- `preview.html` — minimal document: optional chrome bar (needs-review amber placard per UI-SPEC) + harvested markup body; link `./styles.css`; rewrite `src`/`href`/`srcset`/`url(...)` to `./assets/…`
- `styles.css` — concatenated relevant rules or stub `/* styles deferred or empty — see meta.notes */`
- `assets/*` — copied from hub `site/` when resolvable; hashed names OK (reuse `asset-harvest` `safeName` pattern)
- `meta.json` — Zod-validated; `id` = folder basename (`button--primary-cta` or needs-review slug)

**When to use:** Every package (EXT-02).

### Pattern 4: Confidence → needs-review gate

**What:** Score classification; never invent taxonomy ids outside catalog.

| Confidence | Rule of thumb | Destination |
|------------|---------------|-------------|
| `high` | Unique strong signal (role/landmark + keyword match to one id; or class/id token exact match like `sidebar`) | Typed `COMPONENTS/{bucket}/{id}--{slug}/` |
| `medium` | Single clear keyword but composite layout | Typed **only if** no conflicting secondary types; else needs-review |
| `low` | Multiple competing types, or only vague “section/card/div” | `needs-review` |

**Prescriptive keywords (starter map — extend carefully):**  
`button`, `nav`/`navbar`/`navigation-menu`, `sidebar`/`aside`, `hero`, `footer`, `pricing`→`pricing-section`, `faq`, `modal`/`dialog`, `toast`, `tab`, `accordion`, `form`, `input`, `card`, `table`, `avatar`, `badge`, `cta`, `testimonial`, `marquee`, `feature`→`features`. Prefer landmark elements (`header`,`nav`,`footer`,`main > section`) as region roots. Cap candidates per page (e.g. ≤15) to avoid dumping entire DOM as packages.

### Pattern 5: Hub `manifest.json` (recommended yes)

**What:** After write, emit:

```json
{
  "schemaVersion": 1,
  "cloneSlug": "example-clone",
  "sourceUrl": null,
  "extractedAt": "ISO-8601",
  "mode": "offline",
  "items": [
    {
      "id": "button--primary-cta",
      "path": "ui/button--primary-cta",
      "taxonomyId": "button",
      "category": "ui",
      "type": "button",
      "confidence": "high"
    }
  ]
}
```

Phase 3 sync will read this; keep fields thin (no scores).

### Anti-Patterns to Avoid

- **Write into `library/` or Gallery routes** — Phase 3 / frozen Phase 1.
- **Force-fit taxonomy** to fill empty menu slots — D-11.
- **Root `package.json` cheerio/playwright** without updating smoke — breaks `smoke:gallery` (banned deps check).
- **Third ad-hoc id array** inside extract script — D-09.
- **Claiming closed packages** while leaving `/_next/...` or `/images/...` unresolved — must note residuals (D-13).
- **Gallery stub copy** (“Stub preview — …”) inside real harvests — forbidden by UI-SPEC.
- **Computed-style-only CSS dump** as the only stylesheet — prefer linked/source CSS; accept stub + notes over fake fidelity (D-14 baseline).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTML parse/DOM rewrite | Regex HTML surgery | `cheerio` | Attribute/`url()` rewrite edge cases |
| CLI flags/help | New ad-hoc argv parser | `commander` | D-01; consistent help |
| meta validation | Manual typeof checks | `zod` safeParse | Schema drifts; Phase 3 will reuse |
| Browser bootstrap | New Puppeteer stack | `playwright-loader.mjs` | Already standardized |
| Taxonomy id list | Copy-paste 81 strings in extract | `taxonomy.mjs` + catalog JSON | Dual-source drift |
| Asset filename sanitization | Invent new hashing | Adapt `asset-harvest.mjs` `safeName` | Proven collision handling |

**Key insight:** Extract quality fails on packaging honesty (closed assets + needs-review), not on clever classifiers — ship a boring heuristic + strict gates.

## Common Pitfalls

### Pitfall 1: Root deps break Gallery smoke

**What goes wrong:** Adding `cheerio` to root `package.json` fails `npm run smoke:gallery` (explicit ban).  
**Why it happens:** Phase 1 locked Playwright/cheerio out of Next client deps.  
**How to avoid:** Install extract deps under `scripts/package.json`; resolve modules from `scripts/` (run CLI as `node scripts/extract-components.mjs` with `createRequire`/`import` relative to scripts package). Optionally document `cd scripts && npm i` in short extract NOTES.  
**Warning signs:** Smoke fails on `no cheerio dependency`.

### Pitfall 2: Open asset graph

**What goes wrong:** `preview.html` looks fine served from hub `site/` root but 404s when opened as a package.  
**Why it happens:** Root-absolute `/…` and CSS `url(/…)` not rewritten (PITFALLS.md).  
**How to avoid:** Rewrite pass for `img[src]`, `source[srcset]`, `link[href]`, `video[poster]`, inline `style`, and `url(...)` in CSS; copy resolvable files into `assets/`; append failures to `meta.notes` and stdout `WARN`.  
**Warning signs:** Works only when cwd is `site/`.

### Pitfall 3: Taxonomy force-fit

**What goes wrong:** Everything becomes `card`/`button`; menu fills with lies.  
**Why it happens:** Optimizer pressure to “produce typed packages.”  
**How to avoid:** Default ambiguous → `needs-review`; require non-empty `notes`; never invent ids outside catalog.  
**Warning signs:** Zero needs-review on complex pages.

### Pitfall 4: Catalog drift (taxonomy.ts vs fixtures CATALOG vs extract)

**What goes wrong:** Extract tags an id Gallery doesn’t know, or misses new ids.  
**Why it happens:** Three lists today (`taxonomy.ts`, fixtures CATALOG, future extract).  
**How to avoid:** Single `taxonomy-catalog.json`; smoke asserts count 81 + set equality with a parse of `taxonomy.ts` or fixtures index entries.  
**Warning signs:** `TAXONOMY_ID_COUNT !== catalog.ids.length`.

### Pitfall 5: Live Playwright as default

**What goes wrong:** Slow, flaky extract; requires browser install; pulls skill toward website coupling.  
**Why it happens:** Habit from recon/mirror scripts.  
**How to avoid:** Offline default; `--live` opt-in; clear WARN when falling back.  
**Warning signs:** Extract always launches Chromium.

### Pitfall 6: Overwriting without operator clarity

**What goes wrong:** Re-run silently clobbers packages.  
**Why it happens:** UI-SPEC allows replace-by-slug, no confirm.  
**How to avoid:** Document in `--help`; log `INFO  Replacing existing package {path}` when dir exists.  
**Warning signs:** Operators think extracts append forever.

## Code Examples

### Zod meta schema (D-05)

```javascript
// Source: zod.dev basic usage (Zod 4) + D-05 field list [CITED: https://zod.dev/]
import * as z from "zod";

export const ComponentMetaSchema = z
  .object({
    id: z.string().min(1),
    cloneSlug: z.string().min(1),
    sourceUrl: z.string().url().nullable(),
    category: z.string().min(1), // "ui" | "marketing" | "top" | "needs-review"
    type: z.string().min(1), // taxonomy id or "untyped"
    label: z.string(),
    taxonomyId: z.string().nullable(),
    confidence: z.enum(["high", "medium", "low"]),
    preview: z.object({ entry: z.string().default("preview.html") }),
    assets: z.array(z.string()),
    extractedAt: z.string().datetime(), // or z.string().min(1) if looser ISO
    schemaVersion: z.literal(1),
    notes: z.string(),
  })
  .strict(); // reject scores / unknown Gallery fields (D-06)

export function assertMeta(data) {
  const result = ComponentMetaSchema.safeParse(data);
  if (!result.success) throw new Error(result.error.message);
  return result.data;
}
```

### Commander CLI surface (align UI-SPEC)

```javascript
// Source: commander README pattern + 02-UI-SPEC invocation [ASSUMED: commander v15 API shape matches]
import { Command } from "commander";

const program = new Command();
program
  .name("extract-components")
  .description(
    "Extract taxonomy-typed component packages into COMPONENTS/ under a clone hub.",
  )
  .argument("<clone-hub>", "Path to clone hub (directory with RECON/ and/or mirrored site/).")
  .option("--live", "Capture with Playwright when mirror HTML is missing.")
  .option("--url <url>", "Source URL metadata / live target; does not write to Gallery library/.")
  .option("--max <n>", "Max packages to write", (v) => parseInt(v, 10), 15)
  .parse();
```

### cheerio asset rewrite sketch

```javascript
// Source: cheerio load + attribute rewrite pattern [CITED: cheerio docs/README + common rewrite guides]
import { load } from "cheerio";

function rewriteToAssets($, mapUrlToLocalRel) {
  $("[src],[href]").each((_, el) => {
    const attrib = el.attribs.src != null ? "src" : "href";
    const val = $(el).attr(attrib);
    if (!val || val.startsWith("data:") || val.startsWith("#")) return;
    const local = mapUrlToLocalRel(val);
    if (local) $(el).attr(attrib, local);
  });
}
```

### needs-review meta (EXT-03)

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
  notes: "Ambiguous region matched button + card; operator must reclassify before sync.",
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Vite-gallery research paths | Next.js Gallery (Phase 1 done) | 2026-07-18 override | Extract still CLI; preview still iframe later |
| Hand argv in all skill scripts | commander for *new* extract CLI | Phase 2 (D-01) | Keep old scripts as-is |
| Zod 3 examples in older internet | Zod 4 `import * as z from "zod"` | Zod 4 stable | Use v4 APIs |
| Extract straight to library | Hub `COMPONENTS/` then sync | Architecture research | Phase 2 only hubs |

**Deprecated/outdated:**
- Vite as gallery/extract host — superseded; ignore STACK Vite sections for Gallery.
- Force 100% taxonomy coverage from extract — superseded by needs-review (D-10/D-11).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `commander` v15 API matches the sketched `.argument/.option` chain | Code Examples | Minor — adjust to actual commander exports during implement |
| A2 | CSS rewrite covering `url(...)` + srcset is “enough” for v1 closed packages | Pitfalls / Pattern 3 | Some packages may still 404 fonts/CDN — mitigated by notes |
| A3 | Keyword/landmark heuristics produce useful typed packages on real mirrors without LLM | Pattern 4 | Many items in needs-review — still satisfies EXT-03 |
| A4 | `scripts/package.json` workspace is acceptable for operators (`cd scripts && npm i`) | Standard Stack | If rejected, must soften smoke ban for cheerio only |

**If empty:** N/A — table above lists remaining assumptions.

## Open Questions

1. **Should fixture generator be refactored onto `taxonomy-catalog.json` in this phase?**
   - What we know: fixtures CATALOG duplicates ids (drift risk).
   - What's unclear: whether planner wants a cleanup task vs assert-only.
   - Recommendation: **assert-only + catalog for extract** in Phase 2; optional small task to switch `generate-gallery-fixtures.mjs` to read catalog if cheap.

2. **How aggressive is tracker stripping?**
   - What we know: `audit-clone.mjs` has gtag/analytics patterns.
   - What's unclear: strip scripts in harvest body vs leave + note.
   - Recommendation: Remove obvious `gtag`/`googletagmanager`/`facebook.net` script tags when rewriting; do not aim for full audit parity.

3. **Multi-HTML page policy**
   - What we knoW: mirrors can be multipage.
   - Recommendation: Process all `site/**/*.html` but global max packages (`--max`); prefer `index.html` first.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | extract CLI | ✓ | v25.2.1 | — |
| npm | install script deps | ✓ | 11.6.2 | — |
| cheerio/zod/commander | extract | ✗ (not in root) | install into `scripts/` | Required — install Wave 0 |
| Playwright (root nm) | `--live` only | ✗ in repo root | optional via loader paths | Offline mode if missing; FAIL only if `--live` and unavailable |
| Clone hub sample | manual QA | ? | — | Ship `scripts/fixtures/extract-hub` |

**Missing dependencies with no fallback:**
- `scripts/` install of cheerio/zod/commander (must be Wave 0 task)

**Missing dependencies with fallback:**
- Playwright → offline-only extract (default)

## Validation Architecture

> Skipped — `.planning/config.json` has `workflow.nyquist_validation: false`.

**Still recommend (non-Nyquist, planner acceptance):** add `scripts/smoke-extract.mjs` that:

1. Runs extract against `scripts/fixtures/extract-hub`.
2. Asserts typed + needs-review folders exist with required files.
3. Zod-parses each `meta.json`.
4. Asserts no writes under repo `library/`.
5. Uses `PASS`/`FAIL` prefixes like `smoke-gallery.mjs`.

Keep `npm run smoke:gallery` green (no root cheerio/playwright).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Local CLI only |
| V3 Session Management | no | — |
| V4 Access Control | no | — |
| V5 Input Validation | yes | Validate hub path exists; reject path escape; Zod on meta; sanitize slug filenames |
| V6 Cryptography | no | Hashing for asset names only (sha1 short) — not security crypto |

### Known Threat Patterns for Node extract CLI

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via `<clone-hub>` or crafted HTML hrefs | Tampering | `path.resolve` + ensure writes stay under hub `COMPONENTS/`; sanitize asset basenames |
| XSS if extracted JS later previewed in Gallery parent | Elevation / Tampering | Phase 2 packages are standalone; Phase 1 iframe isolation remains; strip trackers lightly |
| SSRF via `--live --url` | Information disclosure | Local operator tool only; no HTTP server endpoint; document trust boundary |
| Supply-chain install slop | Tampering | slopcheck OK packages; prefer scripts workspace |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/02-component-extraction-pipeline/02-CONTEXT.md` — locked D-01..D-15
- `.planning/phases/02-component-extraction-pipeline/02-UI-SPEC.md` — CLI copy + hub layout
- `.planning/REQUIREMENTS.md` — EXT-01..03
- `.planning/research/ARCHITECTURE.md` — per-clone COMPONENTS → sync; meta sketch (Vite paths outdated)
- `.planning/research/STACK.md` — cheerio/zod/commander/Playwright extract stack + DECISION OVERRIDE
- `.planning/research/PITFALLS.md` — closed assets, force-fit, CLI/UI boundary
- Repo: `scripts/smoke-gallery.mjs` (bans root cheerio/playwright), `src/data/taxonomy.ts`, `scripts/lib/playwright-loader.mjs`, `scripts/mirror-site.mjs`, `scripts/asset-harvest.mjs`, `scripts/generate-gallery-fixtures.mjs`, `library/fixtures/`
- [Zod basic usage](https://zod.dev/) — Zod 4 `import * as z from "zod"`
- npm registry — versions/downloads/repos for cheerio, zod, commander, fast-glob (2026-07-19)
- slopcheck install scan — all recommended packages [OK]

### Secondary (MEDIUM confidence)

- Cheerio attribute rewrite / `baseURI` discussions — packaging technique
- Prior SUMMARY.md Phase numbering — superseded by current 4-phase roadmap

### Tertiary (LOW confidence)

- Exact keyword→taxonomy map yield on arbitrary sites — will vary; needs-review absorbs

## Project Constraints (from .cursor/rules/)

None — no `.cursor/rules/` directory in this repo. Constraints come from CONTEXT/UI-SPEC/REQUIREMENTS and Phase 1 smoke contract instead.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified npm versions + STACK + slopcheck OK
- Architecture: HIGH — locked CONTEXT + existing hub/script conventions
- Pitfalls: HIGH — PITFALLS.md + confirmed smoke-gallery dep ban
- Classification heuristics: MEDIUM — discretionary; succeed via needs-review honesty

**Research date:** 2026-07-19  
**Valid until:** 2026-08-18 (30 days; CLI libs stable)

## RESEARCH COMPLETE

**Phase:** 02 - component-extraction-pipeline  
**Confidence:** HIGH

### Key Findings

- Implement `scripts/extract-components.mjs` offline-first (cheerio); Playwright only for `--live` via existing loader.
- Put `cheerio`/`zod`/`commander`/`fast-glob` in a **`scripts/` workspace** — root Next `package.json` currently fails smoke if cheerio/playwright are added.
- Share taxonomy via committed `taxonomy-catalog.json` + `taxonomy.mjs` (do not invent a third id list; watch fixtures CATALOG drift).
- Closed packages: `meta.json` (Zod, schemaVersion 1), `preview.html`, `styles.css`, `assets/`; uncertain → `needs-review` with `taxonomyId: null`.
- Emit hub `COMPONENTS/manifest.json`; document in deliverables/init-clone; verify with fixture-hub smoke — never write `library/`.

### File Created

`.planning/phases/02-component-extraction-pipeline/02-RESEARCH.md`

### Confidence Assessment

| Area | Level | Reason |
|------|-------|--------|
| Standard Stack | HIGH | npm + slopcheck + STACK alignment |
| Architecture | HIGH | CONTEXT locks + hub conventions verified in repo |
| Pitfalls | HIGH | Asset/taxonomy/smoke ban confirmed |

### Open Questions

- Refactor fixtures generator onto shared catalog now vs assert-only.
- Tracker-strip depth (recommend light script-tag removal).

### Ready for Planning

Research complete. Planner can now create PLAN.md files.
