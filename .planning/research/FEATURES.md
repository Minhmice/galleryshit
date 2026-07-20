# Feature Research

**Domain:** Local/personal component-library gallery + clone-site component extraction
**Researched:** 2026-07-18
**Confidence:** HIGH (gallery UX from Storybook / 21st.dev / Ladle / Histoire / shadcn registry docs; extraction pipeline from ui.rip / extraktor / DevTools-extractor patterns; anti-features locked by PROJECT.md)

## Feature Landscape

Two surfaces share one taxonomy (`components.md`):

1. **Viewer** — browse/preview a synced local library (Storybook-/21st.dev-like, display-only).
2. **Extraction pipeline** — skill/CLI splits clone hubs into typed component artifacts, then syncs into that library.

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Full taxonomy sidebar | Catalogs always navigate by category → type; this product’s contract is **all** `components.md` groups | MEDIUM | Inputs → Layouts; category counts / empty slots; sticky header + scrollable list (21st.dev pattern already prototyped in `demo/`) |
| Library gallery as home | First screen must be “find a piece,” not a clone job UI | MEDIUM | Grid/list of extracted items across clones; filter by category/type; empty-state when library is empty |
| Isolated component preview | Core job of every gallery (Storybook canvas, 21st iframe, Ladle/Histoire playground) | HIGH | Sandboxed render of extracted markup/CSS/assets; no app chrome; reload/fullscreen optional later |
| Component detail (preview + metadata) | Users need name, category, type, source clone, path | LOW | Preview-first; show provenance (clone id, source URL, artifact path); **no scores, no clone CTAs** |
| Search / filter | Storybook sidebar search + 21st ⌘K are baseline for 100+ items | MEDIUM | Local client-side search over name/type/category/clone; command-palette style is nicer but text filter is enough for v1 |
| Deep-linkable routes | Share “that hero from site X” with a URL | LOW | `/library`, `/c/:category/:type/:id` or equivalent; restore sidebar active state from URL |
| Per-component artifact folders | Extraction products (ui.rip, extraktor, UI extractors) always emit one unit per component | MEDIUM | Under per-clone hub: markup, scoped CSS/tokens, assets, `meta.json` keyed to taxonomy |
| Taxonomy typing on extract | Without stable types, gallery menu is empty decoration | HIGH | Classifier maps DOM regions → `components.md` types; unknowns go to explicit `untyped` / backlog bucket |
| Sync into central library | Viewer must not read raw clone hubs | MEDIUM | Promote/normalize artifacts → site library index; idempotent re-sync after re-extract |
| Provenance & empty taxonomy slots | Personal libraries need “what we have” vs “taxonomy hole” | LOW | Show count badges; keep empty categories visible so coverage is honest |
| Skill/CLI-owned clone + extract | Separates “show” from “do”; matches PROJECT.md | LOW (docs) / MEDIUM (scripts) | Website never triggers clone/recon; docs in `SKILL.md` / `references/` |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required of a generic Storybook, but valuable here.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Cross-clone reusable gallery | Browse the same component type across many cloned sites in one place | MEDIUM | Storybook is usually one design system; this is a **collection of extractions** |
| Extract-from-clone → preview loop | Skill already clones; adding split+sync closes “I cloned it, now I can’t reuse pieces” | HIGH | Differentiator vs hand-authored Storybook stories and vs SaaS website-to-code alone |
| `components.md` as product IA | Taxonomy is the product menu, not an afterthought | MEDIUM | Forces coverage discipline; aligns skill output with viewer nav |
| Honest empty categories | Shows what extraction hasn’t found yet — useful for continuing to clone | LOW | 21st hides empty; we keep slots to guide next clones |
| Design-dna / token side-car | Tokens + section DNA already exist in skill; attach to components for rebrand later | MEDIUM | Differentiator vs pure HTML/CSS dump; defer full token explorer UI if needed |
| Source-evidence links | Jump from preview to clone file / RECON screenshot | LOW | Builds trust without inventing quality scores |
| Deduped repeating patterns | Cards/buttons extracted once as primitives + instances | HIGH | ui.rip-style; strong value but post-MVP |
| Interaction-state previews | Hover/open/modal states from `interaction-probe` | HIGH | Differentiator for interactive clones; start with static preview |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems — **especially locked by PROJECT.md**.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Component scoring / audit scores | “Know which extracts are good” | Premature metrics; fake precision; PROJECT.md dropped scores; clone NOTES scores ≠ component scores | Visual preview + provenance + optional later visual-diff links |
| Clone / recon / “Clone this” in website UI | One-click from gallery | Breaks separation of concerns; couples long Playwright jobs to a display app; auth/env complexity | Skill/CLI only; site docs can show the CLI command as text |
| Public multi-user SaaS marketplace | 21st.dev-like social discovery | Out of scope; accounts, moderation, licensing, hosting | Personal/local library only |
| Auto npm publish / Storybook deploy | “Ship a design system” | Wrong maturity; extracted code is study/reuse, not package API | Folder artifacts + optional copy path; package later if needed |
| Live Controls / prop knobs for every extract | Storybook muscle memory | Extracted DOM isn’t a prop-driven React API; knobs imply a contract that doesn’t exist | Static/isolated preview; knobs only if/when components are rewritten as real React |
| Exhaustive variant explosion (one nav item per state) | Completeness theater | Sidebar noise; maintenance hell (Storybook anti-pattern) | One primary preview + optional state gallery on detail page |
| Community author follows / bookmarks / AI prompt copy | Feels like 21st.dev | Social product surface; not personal library | Local favorites (optional v1.x) only; no social graph |
| Design-system health / reuse-rate dashboards | Enterprise DS tooling | Metrics product without users; distracts from preview | Defer; coverage = filled taxonomy slots |
| In-browser element picker to extract live sites | Chrome-extension UX | Duplicates skill pipeline; mixes capture into viewer | Keep extraction in Playwright skill scripts |
| Full Commerce / SaaS app cloning as UI features | Taxonomy lists them | Extraction quality will lag; promising them as product features overcommits | Taxonomy may list types; quality can lag; no special Commerce UI |
| Auto “production-ready” claims / one-click deploy of extracts | Competitor marketing (ui.rip deploy) | Legal/fidelity risk; skill already stresses license + approximation honesty | Preview + NOTES-style honesty; no deploy button |

## Feature Dependencies

```
components.md taxonomy
    └──requires──> Taxonomy-typed extraction
                       └──requires──> Per-clone component artifact folders
                                          └──requires──> Sync → central library index
                                                             └──requires──> Library gallery
                                                             └──requires──> Component detail preview
                                                             └──requires──> Full taxonomy sidebar

Search / filter ──enhances──> Library gallery
Deep links ──enhances──> Component detail preview
Provenance metadata ──enhances──> Component detail preview
Design-dna / tokens ──enhances──> Isolated preview (scoped styles)
Interaction-probe evidence ──enhances──> Interaction-state previews

Clone / recon UI ──conflicts──> Display-only website
Component scoring ──conflicts──> Preview-only detail (PROJECT.md)
Public marketplace ──conflicts──> Personal/local scope
Prop Controls on raw extracts ──conflicts──> Honest extracted-DOM model
```

### Dependency Notes

- **Gallery requires sync + index:** Without a central library index, the site would scrape clone hubs (fragile) or show nothing.
- **Sidebar requires taxonomy + counts from index:** Menu can render empty categories before any extract; counts need sync.
- **Preview requires self-contained artifacts:** Isolated render fails if CSS/assets stay entangled with whole-page clone.
- **Extraction typing requires taxonomy:** Untyped dumps cannot fill the complex menu meaningfully.
- **Clone UI conflicts with display-only:** Any “run clone” control pulls env, Playwright, and long jobs into the wrong process.
- **Scoring conflicts with preview-only:** Scores invite gaming and delay shipping the actual value (seeing the component).

## MVP Definition

### Launch With (v1)

Minimum viable product — validate “browse extracted pieces from clones.”

- [ ] Taxonomy-typed extract into per-clone component folders — without this there is nothing to show
- [ ] Sync step → central site library index — viewer reads library only
- [ ] Full `components.md` complex sidebar + library gallery home — primary surface
- [ ] Component detail = isolated preview + metadata/provenance — core value; **no scores, no clone actions**
- [ ] Client-side search/filter + deep-linkable detail routes — table stakes for a real catalog
- [ ] Skill docs/references for component-split workflow — cloning stays CLI/skill-owned

### Add After Validation (v1.x)

- [ ] Viewport / background toggles on preview — once static preview is trusted
- [ ] Source-evidence links (clone file, RECON screenshot) — after artifact paths stabilize
- [ ] Local favorites / recently viewed — when library grows past ~50 items
- [ ] Token / design-dna panel beside preview — when rebrand workflows need it
- [ ] Dedup of repeated primitives across a single clone — when card/button spam appears

### Future Consideration (v2+)

- [ ] Interaction-state previews from probes — high cost, high payoff for L3+ clones
- [ ] Optional React/Tailwind rewrite of selected extracts — only after preview library proves useful
- [ ] shadcn-style registry export / CLI add — if sharing across personal projects matters
- [ ] Visual-diff against live source per component — advanced fidelity; not a score UI
- [ ] Storybook/Histoire export — only if hand-maintained stories become a goal

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Taxonomy-typed extraction | HIGH | HIGH | P1 |
| Per-clone component artifacts | HIGH | MEDIUM | P1 |
| Sync → central library | HIGH | MEDIUM | P1 |
| Full taxonomy sidebar | HIGH | MEDIUM | P1 |
| Library gallery home | HIGH | MEDIUM | P1 |
| Isolated preview + metadata | HIGH | HIGH | P1 |
| Search / filter | HIGH | MEDIUM | P1 |
| Deep links | MEDIUM | LOW | P1 |
| Skill docs for extract/sync | HIGH | LOW | P1 |
| Provenance / evidence links | MEDIUM | LOW | P2 |
| Empty-slot coverage honesty | MEDIUM | LOW | P2 |
| Viewport toggles | MEDIUM | LOW | P2 |
| Design-dna / tokens in UI | MEDIUM | MEDIUM | P2 |
| Dedup primitives | MEDIUM | HIGH | P3 |
| Interaction-state previews | HIGH | HIGH | P3 |
| Registry / npm / Storybook export | LOW | HIGH | P3 |
| Component scoring | LOW | MEDIUM | **Do not build** |
| Clone button in website | LOW | HIGH | **Do not build** |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Storybook / Ladle / Histoire | 21st.dev / shadcn registry | Website→components (ui.rip, extraktor) | Our Approach |
|---------|------------------------------|----------------------------|----------------------------------------|--------------|
| Navigation | Story tree / CSF titles | Category sidebar + ⌘K | Project file tree after extract | Full `components.md` sidebar + gallery |
| Preview | Isolated stories + Controls | Live iframe + code copy | Generated React app preview | Isolated preview only; no Controls/scores |
| Authorship | Hand-written stories | Community publish | AI/DOM extract from URL | Skill extract from **local clones** |
| Cross-source browse | Usually one system | Cross-author marketplace | One site per job | Cross-**clone** personal library |
| Install / copy | Import from repo | Copy / CLI add | Download project | Files on disk; optional copy path later |
| Quality signals | a11y/tests addons | Social popularity | Marketing “production-ready” | Preview + provenance; **no scores** |
| Clone / capture UI | N/A | N/A | Paste URL in product | **Skill/CLI only**; site never clones |
| Scope | Dev design system | Public marketplace | SaaS converter | Local/personal library viewer |

## Sources

- [Storybook — Browse Stories](https://storybook.js.org/docs/get-started/browse-stories.md) — sidebar, preview, search (HIGH)
- [Storybook — Sidebar & URLs](https://storybook.js.org/docs/10.4/configure/user-interface/sidebar-and-urls.md) — hierarchy, deep links (HIGH)
- [21st.dev Community Components help](https://help.21st.dev/community/components) — category browse, preview dialog, copy/AI shortcuts (HIGH)
- [21st.dev keyboard shortcuts](https://help.21st.dev/community/keyboard-shortcuts) — gallery interaction expectations (HIGH)
- [Ladle](https://www.ladle.dev/) / [Histoire](https://github.com/histoire-dev/histoire/) — lightweight local catalogs (MEDIUM)
- [shadcn registry / CLI](https://ui.shadcn.com/docs/registry/namespace) — browse/view/add without building a SaaS UI (HIGH)
- [ui.rip website-to-components](https://ui.rip/convert/website-to-components/) — boundary detection, typed components, Tailwind mapping (MEDIUM — vendor claims)
- [extraktor (npm)](https://www.npmjs.com/package/extraktor) — tokens + components + Storybook packaging pipeline (MEDIUM)
- Project constraints: `.planning/PROJECT.md`, `components.md`, `docs/superpowers/specs/2026-07-18-21st-sidebar-design.md` (HIGH)

---
*Feature research for: component-library viewer + clone component extraction*
*Researched: 2026-07-18*
