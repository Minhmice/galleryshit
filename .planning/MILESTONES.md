# Milestones

## v1.0 MVP (Shipped: 2026-07-22)

**Phases completed:** 3 phases, 9 plans, 22 tasks

**Key accomplishments:**

- Next.js gallery at repo root with allowlisted `/preview/button` Route Handler and sandboxed iframe on `/c/button`, proven by smoke RED→GREEN
- Full components.md taxonomy in GallerySidebar (81 fixtures) with provenance-only ComponentDetail and allowlisted `/preview/[id]` iframes
- Gallery sidebar client filter with `/` focus plus hand-rolled ⌘K/Ctrl+K command palette navigating deep links to `/c/[id]` (GAL-05)
- Offline `extract-components` CLI writes Zod-validated taxonomy-typed packages under hub `COMPONENTS/` using a shared 81-id catalog, with cheerio isolated in the scripts workspace.
- Zod-gated closed extract packages rewrite local hub assets into `./assets/`, collect or stub CSS honestly, and emit hub `COMPONENTS/manifest.json` for Phase 3.
- Low-confidence and ambiguous slices land under `COMPONENTS/needs-review/<slug>/` with null `taxonomyId`, amber preview placard, and operator docs that keep extract away from `library/`.
- CLI `sync-library.mjs` promotes extract-hub packages into `library/items/{clone}--{id}/` with merged `index.json`, plus fixture-regen that cannot wipe extracts
- SYN-02 re-sync/orphan smoke plus preview Route Handler that serves `entry.path` HTML and contained sibling assets with base-href resolution

### Known Gaps (override closeout)

Closeout type: **override_closeout** — user chose to proceed with incomplete requirements.

| Requirement | Description | Status |
|-------------|-------------|--------|
| GAL-02 | Cross-clone browse grid in gallery | Deferred — 03-03 not executed |
| DOC-01 | SKILL.md + references document extract → sync | Deferred — Phase 4 not started |
| DOC-02 | Post-clone run path is Next.js | Deferred — Phase 4 not started |
| DOC-03 | Rebuild path targets Next.js | Deferred — Phase 4 not started |

Phase verification reports missing for Phases 1–2.

---
