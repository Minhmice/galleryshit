# Phase 3: Sync & Cross-Clone Library - Context

**Gathered:** 2026-07-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver **CLI sync** that promotes per-clone `COMPONENTS/` packages into the repo-root **central `library/` + `index.json`**, with **idempotent replace-by-id**, and extend the **display-only Gallery** so users browse **real extracts across clones** (GAL-02) while keeping taxonomy honesty (empty/fixture slots where nothing synced). No clone/extract/recon actions in the website. Skill docs narrative remains Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Library ids (SYN-01 / multi-clone)
- **D-01:** Central library ids are **clone-scoped composites**: `{cloneSlug}--{hubLocalId}` (e.g. `acme--button--get-started`). Hub-local id stays the package folder basename from Phase 2.
- **D-02:** Gallery deep links and iframe preview use the **composite id** (`/c/[id]`, `/preview/[id]`). Taxonomy id is a **filter/metadata field**, not the only primary key.
- **D-03:** `cloneSlug` comes from hub `COMPONENTS/manifest.json` (or CLI override); must be filesystem-safe kebab-case.

### Fixtures policy
- **D-04:** **Supersede fixtures:** Keep Phase 1 taxonomy stubs (`source: "fixture"`) until at least one **typed** synced extract exists for that `taxonomyId`. When extracts exist for a type, browse/detail for that type prefer extracts; fixture remains available only as fallback when no typed extract exists for that slot.
- **D-05:** Do not hard-delete fixture files from disk unless planner finds a clean regeneration path; index presentation is the truth for GAL-02.

### Browse UX (GAL-02)
- **D-06:** Keep Phase 1 **taxonomy sidebar**. Selecting a taxonomy type shows a **list/grid of all synced extracts** with that `taxonomyId` (multi-clone cards). If none, show the fixture stub detail as today.
- **D-07:** Provenance on detail continues: Id / Taxonomy / Source (+ cloneSlug). No scores. No clone CTAs.
- **D-08:** Sidebar search + ⌘K must include **synced extract labels/ids** (not taxonomy-only), without removing taxonomy navigation.

### Sync CLI (SYN-01, SYN-02)
- **D-09:** New `scripts/sync-library.mjs`: `sync <hubPath...> [--clone slug]`. Discovers hubs from CLI args (not Gallery). Output only under repo-root `library/` + `index.json`.
- **D-10:** **Replace-by-id:** Re-sync overwrites the same composite id’s folder and index entry.
- **D-11:** **Orphan purge per clone:** After syncing a clone, remove central library items for that `cloneSlug` whose ids are absent from the new hub manifest (idempotent; no duplicates).
- **D-12:** Sync **includes `needs-review`** packages (composite ids; `taxonomyId: null`; Needs review chip in Gallery). They do not fill taxonomy slots for “supersede fixture” logic.

### Preview serving
- **D-13:** Preview Route Handler **honors `entry.path`** from `index.json` (stop hardcoding only `library/fixtures/${taxonomyId}/preview.html`).
- **D-14:** Serve package **sibling static assets** (`styles.css`, `assets/*`) so closed packages render with CSS/images — prefer routes under `/preview/[id]/…` or equivalent mapped from the package directory; do not require inlining at sync (inline is out).

### Claude's Discretion
- Exact index schema migration (`version`/`entries` extend vs `items` rename) as long as Gallery loaders and allowlist stay coherent.
- Card layout visual density within Phase 1 Gallery DNA (do not redesign chrome).
- Whether sync lives in `scripts/` workspace package.json alongside extract.
- Git policy for committing `library/items` — recommend document in README; default commit extracts the operator chooses.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase contracts
- `.planning/ROADMAP.md` — Phase 3 goal, SYN-01/02, GAL-02
- `.planning/REQUIREMENTS.md` — SYN-01, SYN-02, GAL-02
- `.planning/phases/03-sync-cross-clone-library/03-CONTEXT.md` — this file
- `.planning/phases/02-component-extraction-pipeline/02-CONTEXT.md` — COMPONENTS packages, never-write-library in Phase 2
- `.planning/phases/01-next-js-gallery-shell-isolated-preview/01-CONTEXT.md` — Gallery DNA, iframe preview, no clone UI
- `.planning/phases/01-next-js-gallery-shell-isolated-preview/01-UI-SPEC.md` — visual tokens

### Implemented surfaces
- `scripts/extract-components.mjs` + `scripts/lib/component-meta.mjs` — source packages
- `scripts/fixtures/extract-hub/COMPONENTS/manifest.json` — manifest shape
- `src/data/library.ts` + `src/app/preview/[id]/route.ts` — must evolve for path + assets
- `src/data/taxonomy.ts` — sidebar taxonomy
- `library/index.json` — Phase 1 entries shape to extend

### Research (path names may say gallery/library — use repo-root `library/`)
- `.planning/research/ARCHITECTURE.md` — sync promote flow, replace-by-id
- `.planning/research/PITFALLS.md` — sync drift, orphans

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Extract closed packages + hub manifest ready for promotion
- Gallery sidebar / ⌘K / PreviewFrame / ComponentDetail
- Smoke scripts for gallery + extract — add sync smoke

### Established Patterns
- Skill CLIs write; Gallery reads only
- Preview isolation via Route Handler + iframe

### Integration Points
- Sync is sole writer of promoted `library/` tree (except fixture generator for stubs)
- Phase 4 documents extract → sync in SKILL.md

</code_context>

<specifics>
## Specific Ideas

User locked: composite ids; supersede fixtures; taxonomy sidebar + per-type extract list; CLI hub args + orphan purge; honor entry.path + static assets; sync needs-review into library.

</specifics>

<deferred>
## Deferred Ideas

- Phase 4 DOC-* full skill narrative
- EXT-04/05, favorites, viewport toggles
- Config-file hub registry (user preferred CLI args)

</deferred>

---

*Phase: 03-sync-cross-clone-library*
*Context gathered: 2026-07-19*
