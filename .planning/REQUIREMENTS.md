# Requirements: Component Library Viewer + Clone Skill Extraction

**Defined:** 2026-07-18
**Core Value:** Browse the full component menu and preview skill-extracted components — no scores, no clone UI.

## v1 Requirements

### Gallery

- [x] **GAL-01**: User can navigate a complex sidebar covering **all** `components.md` categories and types (empty slots remain visible)
- [ ] **GAL-02**: User lands on a library gallery that browses extracted components across clones
- [x] **GAL-03**: User can open an isolated component preview (iframe sandboxed from gallery chrome)
- [x] **GAL-04**: Component detail shows preview + provenance metadata only (no scores, no clone/recon CTAs)
- [x] **GAL-05**: User can search/filter the library and deep-link to a component route
- [x] **GAL-06**: Gallery app is **Next.js App Router** (scaffold with `next@latest`, `react@latest`, `react-dom@latest`, `typescript@latest`, `tailwindcss@latest`) — not Vite

### Extraction

- [x] **EXT-01**: Skill extracts components from a clone into per-clone folders typed against `components.md`
- [x] **EXT-02**: Each component is a closed package (markup/CSS/assets + `meta.json`)
- [x] **EXT-03**: Uncertain classifications land in an explicit `needs-review` / untyped bucket

### Sync

- [x] **SYN-01**: Sync promotes per-clone artifacts into a central site library + `index.json`
- [x] **SYN-02**: Re-sync after re-extract is idempotent

### Skill / docs

- [ ] **DOC-01**: `SKILL.md` + `references/` document extract → sync (CLI-owned clone; website display-only)
- [ ] **DOC-02**: Post-clone “run it” path is Next.js (`npm install && npm run dev`) in NOTES templates, deliverables, and init-clone — not Vite, not `python -m http.server` / static HTML servers
- [ ] **DOC-03**: Content/framework rebuild path scaffolds or targets a Next.js app (latest deps), not Vite

## v2 Requirements

- **GAL-07**: Viewport / background toggles on preview
- **GAL-08**: Source-evidence links (clone file, RECON screenshot)
- **GAL-09**: Local favorites / recently viewed
- **EXT-04**: Dedup of repeated primitives within a clone
- **EXT-05**: Interaction-state previews from interaction probes
- **GAL-10**: Design-dna / token panel beside preview

## Out of Scope

| Feature | Reason |
|---------|--------|
| Component scoring / audit scores | Explicitly dropped |
| Clone / recon actions in the website | Skill/CLI only |
| Public multi-user SaaS / marketplace | Personal/local library |
| Auto npm publish / Storybook deploy | Wrong maturity for extracts |
| Prop knobs / Controls on raw DOM extracts | Extracts are not a React prop API |
| Vite / CRA / static HTML as default run path | User mandate: Next.js only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| GAL-01 | Phase 1 | Complete |
| GAL-02 | Phase 3 | Pending |
| GAL-03 | Phase 1 | Complete |
| GAL-04 | Phase 1 | Complete |
| GAL-05 | Phase 1 | Complete |
| GAL-06 | Phase 1 | Complete |
| EXT-01 | Phase 2 | Complete |
| EXT-02 | Phase 2 | Complete |
| EXT-03 | Phase 2 | Complete |
| SYN-01 | Phase 3 | Complete |
| SYN-02 | Phase 3 | Complete |
| DOC-01 | Phase 4 | Pending |
| DOC-02 | Phase 4 | Pending |
| DOC-03 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0

---
*Requirements defined: 2026-07-18*
*Last updated: 2026-07-18 — roadmap traceability (MVP, 4 phases)*
