# Phase 2: Component Extraction Pipeline - Context

**Gathered:** 2026-07-19
**Status:** Ready for planning
**Source:** Discuss-phase — user selected "You decide defaults from research"

<domain>
## Phase Boundary

Deliver a **skill/CLI-owned** component extraction pipeline that turns a clone hub’s recon/mirror artifacts into **per-clone `COMPONENTS/` packages** typed against `components.md`, each a closed package (`preview.html` + `styles.css` + assets + `meta.json`), with uncertain labels landing in an explicit **`needs-review`** bucket. Does **not** sync into the gallery library (Phase 3) and does **not** change Gallery chrome (Phase 1 complete).

</domain>

<decisions>
## Implementation Decisions

### CLI surface
- **D-01:** New script `scripts/extract-components.mjs` (ESM, same family as existing skill scripts). Prefer `commander` for flags if adding a new argv surface; keep Playwright loading via `scripts/lib/playwright-loader.mjs` only when live capture is needed.
- **D-02:** Primary input = **path to clone hub** (directory containing `RECON/` and/or mirrored `site/`). Optional flags for `--url` / selective re-capture later are discretion; v1 must work offline from mirror HTML when present.
- **D-03:** Output **only under the clone hub** at `COMPONENTS/` — never write straight into repo-root `library/` (that is sync / Phase 3).

### Closed package shape (EXT-02)
- **D-04:** Each component package directory contains at minimum: `meta.json`, `preview.html`, `styles.css` (may be empty stub with comment if CSS deferred with notes), and `assets/` when binaries were harvested.
- **D-05:** `meta.json` (thin schema — Zod-validate in extract script) MUST include: `id`, `cloneSlug`, `sourceUrl` (or null), `category`, `type`, `label`, `taxonomyId` (nullable when needs-review), `confidence` (`high` | `medium` | `low`), `preview.entry` (relative, default `preview.html`), `assets[]`, `extractedAt`, `schemaVersion` (start at `1`), `notes` (string, may be empty).
- **D-06:** No scores fields in `meta.json`. No Gallery UI fields (thumbs optional later).

### Taxonomy mapping & ids (EXT-01)
- **D-07:** Classification targets **`components.md` / gallery taxonomy ids** (`src/data/taxonomy.ts` 81 ids) — extract tags use the same kebab-case ids as Phase 1 (`button`, `sidebar`, …).
- **D-08:** Hub folder naming supports **multiple extracts per taxonomy type** within a clone: `COMPONENTS/<bucket>/<taxonomyId>--<localSlug>/` (e.g. `COMPONENTS/ui/button--primary-cta/`). Hub-local id = folder basename; full sync id composition is Phase 3’s job.
- **D-09:** Add shared `scripts/lib/taxonomy.mjs` that reads/parses the same id list as `src/data/taxonomy.ts` (or generated JSON) — extract must not invent a third ad-hoc catalog. Exact sync mechanism (import TS vs generate JSON) is Claude’s discretion if D-07 holds.

### needs-review (EXT-03)
- **D-10:** Low-confidence or ambiguous classifications write under `COMPONENTS/needs-review/<localSlug>/` with `taxonomyId: null`, `category: "needs-review"`, `type: "untyped"`, and `notes` explaining why.
- **D-11:** Never force-fit into a taxonomy id to “fill the menu.” Empty gallery slots stay as Phase 1 fixtures until Phase 3 sync.

### Extract source
- **D-12:** Prefer **offline slice from mirror HTML** (`site/` or recon-captured markup) + cheerio path rewrite for v1; use Playwright only when mirror is missing or operator passes an explicit live flag.
- **D-13:** Asset packaging must rewrite root-absolute URLs to package-relative `assets/` where possible; document residual failures in `meta.notes` rather than claiming closed packages that 404.

### Quality bar (v1)
- **D-14:** Acceptance = package loads as standalone HTML (open `preview.html` or serve package dir) with critical CSS present; interaction-state previews (EXT-05) and dedup (EXT-04) are out of scope.
- **D-15:** Document `COMPONENTS/` in `references/deliverables.md` and hub scaffold notes (`init-clone`) enough that operators know where extracts land; full extract→sync skill narrative is Phase 4 DOC-*, but Phase 2 may add a short extract section so the CLI is usable.

### Claude's Discretion
- Exact cheerio/Playwright slicing heuristics, selector strategies, and confidence scoring rules (as long as D-10/D-11 hold).
- Whether to emit a hub-level `COMPONENTS/manifest.json` listing packages (recommended: yes) and its field set.
- Whether extract deps (`cheerio`, `zod`, `commander`) live in root `package.json` vs a scripts workspace — must not bundle Playwright into the Next gallery client.
- How aggressively to strip trackers (reuse audit-clone habits where cheap).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase contracts
- `.planning/ROADMAP.md` — Phase 2 goal, EXT-01..03 success criteria
- `.planning/REQUIREMENTS.md` — EXT-01, EXT-02, EXT-03
- `.planning/phases/01-next-js-gallery-shell-isolated-preview/01-CONTEXT.md` — Gallery preview contract (iframe `/preview/[id]`, no clone UI); do not break Phase 1
- `.planning/phases/02-component-extraction-pipeline/02-CONTEXT.md` — this file

### Research (path names drift — prefer decisions above)
- `.planning/research/ARCHITECTURE.md` — per-clone `COMPONENTS/` then sync; `meta.json` sketch
- `.planning/research/PITFALLS.md` — closed assets, taxonomy force-fit, no extract in website
- `.planning/research/STACK.md` — Playwright + cheerio + Zod for extract CLIs; DECISION OVERRIDE is Next for gallery only
- `.planning/research/SUMMARY.md` — pipeline overview (Vite paths superseded for gallery)

### Taxonomy & gallery contracts
- `components.md` — human taxonomy menu
- `src/data/taxonomy.ts` — canonical 81 ids for classification targets
- `src/data/library.ts` — Phase 1 library allowlist (Phase 2 must not write here)
- `src/app/preview/[id]/route.ts` — preview resolution today hardcodes `library/fixtures/` (Phase 3 may change)

### Skill surface
- `SKILL.md` — existing clone workflow (extend, don’t replace)
- `references/deliverables.md` — hub deliverables (add COMPONENTS/)
- `scripts/lib/playwright-loader.mjs` — Playwright load pattern
- `scripts/init-clone.mjs` — hub scaffold (extend NOTES for COMPONENTS/)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/playwright-loader.mjs` — browser bootstrap for optional live capture
- `scripts/mirror-site.mjs` / `recon-site.mjs` / `asset-harvest.mjs` — produce HTML and assets extract can consume
- `scripts/generate-gallery-fixtures.mjs` — pattern for taxonomy-driven batch writers (hub side is different output)
- `src/data/taxonomy.ts` — id list extract classification must share

### Established Patterns
- Skill scripts are Node ESM `.mjs` beside Playwright probes; Gallery is read-only Next app
- Previews for third-party HTML must stay iframe-isolated (Phase 1) — extract packages are standalone HTML

### Integration Points
- Phase 3 sync will promote `COMPONENTS/` → repo `library/` and may introduce clone-scoped global ids
- Phase 2 success is proven by inspecting hub folders + opening a package’s `preview.html`, not by Gallery showing extracts yet

</code_context>

<specifics>
## Specific Ideas

User delegated all Phase 2 gray areas: lock research-backed defaults (per-clone extract → closed packages → needs-review; CLI-only; no gallery sync). Prior Phase 1 preference: preview provenance only, Next run path, full taxonomy honesty.

</specifics>

<deferred>
## Deferred Ideas

- **Phase 3:** Sync `COMPONENTS/` → central `library/` + `index.json`; wire Gallery to real extracts (GAL-02); resolve `entry.path` in preview Route Handler; clone-scoped global ids in index
- **Phase 4:** Full SKILL.md extract→sync narrative (DOC-*)
- **v2:** EXT-04 dedup within clone; EXT-05 interaction-state previews; LLM auto-label beyond needs-review

</deferred>

---

*Phase: 02-component-extraction-pipeline*
*Context gathered: 2026-07-19*
