# Architecture Research

**Domain:** Component-library viewer + clone extraction + sync (skill-owned pipeline, display-only gallery)
**Researched:** 2026-07-18
**Confidence:** HIGH (boundaries/data flow from PROJECT.md + deliverables; patterns verified against shadcn registry + Storybook manifests; preview isolation MEDIUM)

## Standard Architecture

Systems that turn “many sources → one browsable catalog” share the same shape: **write-side extractors**, a **manifest-backed library**, and a **read-only viewer**. Closest industry analogs:

| Analog | What to borrow | What not to borrow |
|--------|----------------|--------------------|
| **shadcn registry** (`registry.json` → build → flat catalog) | Per-item JSON + file list; compose/include; flatten for consumers | npm publish / CLI install into apps (out of scope) |
| **Storybook manifests** (`/manifests/components.json`) | Catalog-as-JSON index keyed by id; path + metadata | Full Storybook runtime, CSF stories, scoring, MCP (v1) |
| **21st.dev-style gallery** | Complex taxonomy sidebar + gallery grid + detail preview | Clone/recon UI, backend search, multi-tenant SaaS |

For this product, the canonical pipeline is **one-way**:

```
Clone hub (write)  →  Extract  →  Per-clone COMPONENTS/  →  Sync  →  Central library  →  Gallery (read)
```

The website never triggers clone/extract. Skill scripts + CLI own all writes.

### System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  SKILL / CLI LAYER (write)                                                   │
│  scripts/* · references/* · components.md (taxonomy source of truth)         │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐               │
│  │ Clone / Recon│→ │ Component Extract│→ │ Sync to Library  │               │
│  │ (existing)   │  │ (new)            │  │ (new)            │               │
│  └──────┬───────┘  └────────┬────────┘  └────────┬─────────┘               │
└─────────┼───────────────────┼────────────────────┼──────────────────────────┘
          │                   │                    │
          ▼                   ▼                    ▼
┌─────────────────┐  ┌──────────────────┐  ┌──────────────────────────────────┐
│ Clone hub       │  │ Per-clone        │  │ Central site library             │
│ ~/…/<slug>-clone│  │ COMPONENTS/      │  │ gallery/library/ (or site/lib)   │
│ RECON/, NOTES…  │  │ + manifest.json  │  │ index.json + items/<id>/         │
└─────────────────┘  └──────────────────┘  └────────────────┬─────────────────┘
                                                             │ read-only
                                                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  GALLERY APP (read) — Vite + React + TS                                      │
│  ┌────────────────┐  ┌─────────────────┐  ┌──────────────────────────────┐ │
│  │ Taxonomy menu  │→ │ Library gallery │→ │ Component detail (preview)   │ │
│  │ (components.md)│  │ (filter/browse) │  │ iframe / isolated mount      │ │
│  └────────────────┘  └─────────────────┘  └──────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Taxonomy (`components.md`)** | Canonical categories + types for menu, extract tags, and empty states | Parsed once into `taxonomy.json` (or TS module) for skill + gallery |
| **Clone hub** | Honest per-site workspace: recon, notes, optional COMPONENTS | Existing `~/projects/website-clones/<slug>-clone/` + new `COMPONENTS/` |
| **Extract script** | Split clone output into typed component folders + per-item JSON | `scripts/extract-components.mjs` (new); writes only under clone hub |
| **Sync script** | Promote selected/all per-clone items into central library; rebuild index | `scripts/sync-library.mjs` (new); copy + merge; never edits clone hub source of truth except reading |
| **Central library** | Flat, gallery-ready artifact store + `index.json` | Files under repo `gallery/library/` (or `site/library/`) |
| **Gallery shell** | Routing, complex menu, gallery grid, detail chrome | Vite React app (`gallery/` or promote `demo/`) |
| **Preview runtime** | Isolated render of one component (CSS/JS isolation) | Prefer iframe/`srcdoc` or dedicated preview route; avoid polluting shell styles |
| **Sidebar / taxonomy UI** | Full `components.md` tree; counts from library index | Reuse 21st-style sidebar pattern (`demo/` plan); data-driven from taxonomy + index |

## Recommended Project Structure

Same-repo layout. Skill stays at root; gallery is a sibling app that only reads the library.

```
claude-skill-web-clone/
├── components.md                 # Taxonomy source of truth
├── SKILL.md                      # Clone + extract + sync workflow docs
├── scripts/
│   ├── init-clone.mjs            # Existing — scaffold clone hub
│   ├── recon-site.mjs            # Existing
│   ├── …                         # Existing probes / mirror / audit
│   ├── extract-components.mjs    # NEW — clone → COMPONENTS/
│   ├── sync-library.mjs          # NEW — COMPONENTS/ → gallery/library/
│   └── lib/
│       ├── playwright-loader.mjs
│       └── taxonomy.mjs          # NEW — parse components.md → structured taxonomy
├── references/
│   ├── deliverables.md           # Extend: COMPONENTS/ deliverable
│   └── …                         # Existing clone methodology
├── gallery/                      # Display-only Vite + React + TS app
│   ├── package.json
│   ├── vite.config.ts
│   ├── public/                   # Optional static copies if needed
│   └── src/
│       ├── data/
│       │   ├── taxonomy.ts       # Generated or hand-synced from components.md
│       │   └── library.ts        # Thin loader over library/index.json
│       ├── components/
│       │   └── components-sidebar/   # Complex menu (21st DNA / demo reuse)
│       ├── pages/
│       │   ├── Gallery.tsx       # Primary: browse across clones
│       │   └── ComponentDetail.tsx   # Preview only
│       ├── preview/
│       │   └── PreviewFrame.tsx  # Isolation boundary
│       └── App.tsx
└── gallery/library/              # CENTRAL LIBRARY (synced artifacts; gitignored or committed)
    ├── index.json                # Flat catalog for the gallery
    └── items/
        └── <cloneSlug>--<componentId>/
            ├── meta.json
            ├── preview.html | Preview.tsx | …
            ├── assets/
            └── source/           # Optional extracted snippets
```

**External (unchanged hub convention):**

```
~/projects/website-clones/<slug>-clone/
├── NOTES.md
├── RECON/
├── COMPONENTS/                   # NEW per-clone extract output
│   ├── manifest.json             # Index of components from this clone
│   └── <category>/<type>--<slug>/
│       ├── meta.json
│       ├── preview.* 
│       └── assets/
└── …
```

### Structure Rationale

- **`scripts/` + `references/`:** Keep extraction/sync with the skill — same ownership as recon/mirror; website stays display-only.
- **`COMPONENTS/` under clone hub:** Preserves “honest clone workspace”; extract can re-run without touching the gallery; aligns with `RECON/` as sibling deliverable.
- **`gallery/library/`:** Consumer-facing flattened store (shadcn “built registry” pattern). Gallery never walks clone hubs.
- **`gallery/src` vs `gallery/library`:** App code vs data. Sync writes only `library/`; humans/agents edit app UI separately.
- **Taxonomy dual use:** One `components.md` drives skill tagging and full empty-state menu (types with zero items still appear).

## Architectural Patterns

### Pattern 1: Per-clone extract, then promote (hub fidelity)

**What:** Extraction writes only into the clone hub. Sync copies/promotes into the central library and rebuilds `index.json`.
**When to use:** Always for v1 — PROJECT.md requires per-clone artifacts + sync.
**Trade-offs:** Extra step vs writing straight to the gallery; clearer provenance, re-extract without corrupting the library, easy to omit junk clones from sync.

**Example:**
```javascript
// extract-components.mjs (conceptual)
const cloneRoot = path.join(hub, `${slug}-clone`);
const out = path.join(cloneRoot, "COMPONENTS");
await writeItem(out, {
  id: "navigation--sidebar--primary",
  category: "Navigation",
  type: "sidebar",
  cloneSlug: slug,
});
await writeJson(path.join(out, "manifest.json"), { cloneSlug: slug, items: [...] });
```

### Pattern 2: Manifest + flat index (catalog as data)

**What:** Every component has `meta.json`. Sync merges into `gallery/library/index.json` that the gallery loads once.
**When to use:** Always — gallery must filter by category/type/clone without scanning folders at runtime.
**Trade-offs:** Must keep index in sync with files (sync script is the only writer). Avoid hand-editing `index.json`.

**Example:**
```typescript
// gallery/src/data/library.ts
import index from "../../library/index.json";

export function byCategory(category: string) {
  return index.items.filter((i) => i.category === category);
}
```

### Pattern 3: Taxonomy-first menu, library-second content

**What:** Sidebar renders the full `components.md` tree. Counts/badges come from the library index; empty types still show (count `0`).
**When to use:** Required for v1 (“full taxonomy complex menu”).
**Trade-offs:** Menu is large; need search/collapse (visual only is fine). Do not hide empty categories in v1.

### Pattern 4: Isolated preview boundary

**What:** Detail view renders extracted UI inside an iframe (or dedicated preview entry) so clone CSS/JS cannot break the gallery chrome.
**When to use:** Any preview of third-party/extracted markup or multi-framework CSS.
**Trade-offs:** Slightly more plumbing than in-tree React import; correct default when sources vary by clone. Prefer static `preview.html` + assets for heterogeneous extracts; use in-app React mount only when the library item is already React/TS normalized.

## Data Flow

### Primary pipeline (clone → gallery)

```
[Skill CLI / agent]
    ↓
[init-clone / recon / mirror] → Clone hub (RECON, site files)
    ↓
[extract-components] → COMPONENTS/<…>/meta.json + preview + assets
                     → COMPONENTS/manifest.json
    ↓
[sync-library] → gallery/library/items/<id>/…
               → gallery/library/index.json  (rebuild)
    ↓
[Gallery Vite app] reads index.json only
    ↓
[Sidebar taxonomy] + [Gallery filters] → [Detail PreviewFrame]
```

### Request flow (user browsing)

```
[User opens gallery]
    ↓
[Load taxonomy] + [Load library/index.json]
    ↓
[Sidebar] navigate category/type  →  [Gallery] filter items
    ↓
[Select item] → [Detail] load meta + preview URL/entry
    ↓
[PreviewFrame] iframe/srcdoc or isolated mount
```

No path from gallery back to extract/clone.

### State management

```
Library index (static JSON on disk)
    ↓ import / fetch
Gallery React state (selected category, filters, activeId)
    ↓
Sidebar + Gallery + Detail (local UI state only)
```

No server, no global app store required for v1. Optional URL query (`?category=Navigation&type=sidebar`) for deep links.

### Key Data Flows

1. **Extract:** Clone site files + optional recon hints → typed folders under `COMPONENTS/` keyed to taxonomy.
2. **Sync:** `COMPONENTS/manifest.json` (+ files) → copy into `gallery/library/items/` with stable ids → rewrite `index.json`.
3. **Browse:** Taxonomy ∪ index → menu counts + gallery cards.
4. **Preview:** `meta.previewPath` → isolated render; no scores, no clone actions.

### Artifact schema sketch (keep thin)

**Per-component `meta.json` (clone + library):**

```json
{
  "id": "21st-dev--navigation--sidebar--main",
  "cloneSlug": "21st-dev",
  "sourceUrl": "https://21st.dev/...",
  "category": "Navigation",
  "type": "sidebar",
  "name": "Components sidebar",
  "tags": ["sticky", "search-visual"],
  "preview": {
    "kind": "html",
    "entry": "preview.html"
  },
  "assets": ["assets/logo.svg"],
  "extractedAt": "2026-07-18T00:00:00.000Z",
  "notes": "Optional free text"
}
```

**Per-clone `COMPONENTS/manifest.json`:**

```json
{
  "cloneSlug": "21st-dev",
  "sourceUrl": "https://21st.dev/...",
  "extractedAt": "2026-07-18T00:00:00.000Z",
  "items": [
    { "id": "21st-dev--navigation--sidebar--main", "category": "Navigation", "type": "sidebar", "path": "Navigation/sidebar--main" }
  ]
}
```

**Central `gallery/library/index.json`:**

```json
{
  "generatedAt": "2026-07-18T00:00:00.000Z",
  "taxonomyVersion": "components.md",
  "items": [
    {
      "id": "21st-dev--navigation--sidebar--main",
      "cloneSlug": "21st-dev",
      "category": "Navigation",
      "type": "sidebar",
      "name": "Components sidebar",
      "thumb": "items/21st-dev--navigation--sidebar--main/thumb.png",
      "metaPath": "items/21st-dev--navigation--sidebar--main/meta.json"
    }
  ]
}
```

**Id convention (opinionated):** `<cloneSlug>--<category-slug>--<type-slug>--<local-slug>` — unique across library; sync can overwrite by id.

**Do not put in v1 schema:** scores, audit grades, clone job status, live URLs for “re-run clone”.

## Suggested Build Order

Order follows dependencies (what must exist before the next layer works):

| Step | Deliverable | Why this order |
|------|-------------|----------------|
| **1. Taxonomy module** | `scripts/lib/taxonomy.mjs` (+ optional `gallery/src/data/taxonomy.ts`) | Shared vocabulary for extract tags and full menu; no UI yet |
| **2. Gallery shell + empty menu** | Vite app, sidebar with all `components.md` categories/types, empty gallery | Proves display-only UX and complex menu before any extract quality |
| **3. Library contract + fixture** | Empty `library/index.json` + 1–2 hand-made fixture items | Unblocks gallery browse/detail without waiting on extract |
| **4. Preview isolation** | `PreviewFrame` + fixture `preview.html` | Hardest UI risk; validate early with fixtures |
| **5. Per-clone COMPONENTS layout** | Document in `deliverables.md`; scaffold dirs from extract or init | Aligns hubs with skill docs |
| **6. Extract script** | `extract-components.mjs` writing hub `COMPONENTS/` | Skill write-path; may start heuristic / manual-assisted |
| **7. Sync script** | `sync-library.mjs` → `gallery/library/` + index rebuild | Connects hubs to gallery; one-way boundary enforced |
| **8. Wire gallery to real index** | Replace fixtures; filter by clone/category/type | End-to-end value |
| **9. Skill docs** | `SKILL.md` / references: extract → sync steps | Agents can run the pipeline without website |

**Do not** build clone UI in the gallery, scoring, or npm packaging before step 8.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 1–5 clones / &lt;100 components | Single `index.json`; commit library or generate on sync; Vite imports JSON |
| 10–50 clones / hundreds of items | Keep flat index; lazy-load meta on detail; optional thumbs only in index |
| Very large catalogs | Split index by category files; still no server — static chunks; search stays client-side |

This is a personal/local library viewer (PROJECT.md). Treat “scale” as **artifact count**, not concurrent users.

### Scaling Priorities

1. **First bottleneck:** Index size + preview asset weight — mitigate with thumbs in index, heavy assets only on detail.
2. **Second bottleneck:** Extract quality/noise filling the gallery — mitigate with sync allowlist / `--clone` filter, not website-side deletes as source of truth.

## Anti-Patterns

### Anti-Pattern 1: Gallery writes or triggers clone

**What people do:** “Extract” or “Re-clone” buttons in the website.
**Why it's wrong:** Violates separation of concerns; couples Playwright/skill runtime to the UI; hard to run headless/agent workflows.
**Do this instead:** Skill/CLI only for clone/extract/sync; gallery read-only.

### Anti-Pattern 2: Extract straight into `gallery/library/`

**What people do:** Skip per-clone `COMPONENTS/` to save a step.
**Why it's wrong:** Loses hub honesty; re-extract and multi-clone provenance get messy; contradicts validated decision (per-clone + sync).
**Do this instead:** Always extract to hub, then sync.

### Anti-Pattern 3: Adopt full Storybook as the gallery

**What people do:** Stand up Storybook for browsing.
**Why it's wrong:** Optimized for authoring CSF stories and docs in-repo, not for heterogeneous extracted clone fragments; heavy for preview-only + taxonomy menu goals.
**Do this instead:** Thin Vite gallery + JSON catalog (Storybook-inspired **manifest shape** only).

### Anti-Pattern 4: Preview without isolation

**What people do:** Inject extracted CSS/JS into the gallery root document.
**Why it's wrong:** Global styles/scripts break the shell menu; one bad extract breaks browsing.
**Do this instead:** iframe/`srcdoc` or separate preview entry with explicit CSS scope.

### Anti-Pattern 5: Hide empty taxonomy nodes

**What people do:** Only show categories that have synced items.
**Why it's wrong:** Violates “full `components.md` menu” requirement; you cannot see extraction gaps.
**Do this instead:** Always render full tree; show `0` counts.

### Anti-Pattern 6: Over-engineered schema (scores, props tables, MCP)

**What people do:** Copy Storybook manifests / audit scores into every `meta.json`.
**Why it's wrong:** Out of scope for v1; slows extract; unused by preview-only UI.
**Do this instead:** Thin meta (id, taxonomy, preview entry, assets, clone provenance).

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Playwright (skill) | Existing scripts for recon/mirror; optional later for extract heuristics | Not used by gallery |
| Clone hub filesystem | Extract reads clone files; sync reads `COMPONENTS/` | Path convention from `init-clone.mjs` |
| None (gallery runtime) | Static files + Vite | No API backend in v1 |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Skill scripts ↔ Clone hub | Filesystem write | Extract owns `COMPONENTS/` |
| Clone hub ↔ Sync | Filesystem read → write library | Sync never called from UI |
| Sync ↔ Gallery | `library/index.json` + item folders | Gallery must not import clone hub paths |
| Taxonomy ↔ Extract/Gallery | Shared parse of `components.md` | Single source; regenerate TS/JSON if needed |
| Gallery chrome ↔ Preview | iframe / isolated entry | Soft contract: `meta.preview` |

## Sources

- Project constraints: `.planning/PROJECT.md`, `components.md`, `references/deliverables.md`, `docs/superpowers/specs/2026-07-18-21st-sidebar-design.md`
- [shadcn registry.json](https://ui.shadcn.com/docs/registry/registry-json) — HIGH — source registry + flatten/build consumer pattern
- [shadcn Getting Started — Registry](https://ui.shadcn.com/docs/registry/getting-started) — HIGH — items as files + manifest
- [Storybook Manifests](https://storybook.js.org/docs/ai/manifests) — HIGH — catalog-as-JSON inspiration; not adopted as runtime
- Preview isolation (iframe/`srcdoc`) — MEDIUM — common playground/gallery practice; validate in phase with fixtures

---
*Architecture research for: component-library viewer + clone extraction + sync*
*Researched: 2026-07-18*
