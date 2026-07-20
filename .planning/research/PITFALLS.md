# Pitfalls Research

**Domain:** Component extraction from website clones → browsable preview library  
**Researched:** 2026-07-18  
**Confidence:** HIGH (isolation/assets/preview); MEDIUM (taxonomy automation); HIGH (CLI/UI separation — project constraint)

## Critical Pitfalls

### Pitfall 1: Preview Isolation Failure (Gallery Chrome Contaminates Components)

**What goes wrong:**  
Extracted components render inside the gallery page’s DOM. Gallery CSS (resets, typography, Tailwind preflight, menu layout) cascades into the preview. Conversely, a clone’s global `*` / `body` / utility CSS mutates the gallery chrome. Previews look “correct” only when the gallery happens to share fonts/spacing — then break when chrome styles change.

**Why it happens:**  
Teams copy Storybook’s *idea* of isolation without the iframe boundary. Inline mounts are easier; Docs-style embedding is a known leak surface in Storybook itself (`#storybook-docs` descendant selectors, shared stylesheet bundles).

**How to avoid:**  
- Render every component preview in a **dedicated iframe** (prefer `src` to a self-contained preview HTML document, not inline `srcdoc` unless assets are rewritten to absolute/origin-safe URLs).  
- One preview document = one component artifact’s CSS + HTML + fonts; do not inject gallery stylesheets into the iframe.  
- Gallery UI owns its own CSS scope; never load clone global CSS into the parent document.

**Warning signs:**  
- Preview looks different in gallery vs opening the artifact HTML alone.  
- Changing gallery theme “fixes” or breaks previews.  
- Multiple components in a grid share unexpected typography/colors.

**Phase to address:**  
**Isolated preview renderer** (after artifact schema exists; before gallery polish).

---

### Pitfall 2: Asset Graph Not Closed (Broken Images, Fonts, Icons)

**What goes wrong:**  
Markup extracts cleanly; preview shows broken images, system-fallback fonts, missing icon fonts, empty background images. Lazy-loaded media and runtime-fetched binaries never appear because extraction captured first paint only.

**Why it happens:**  
Paths stay root-absolute (`/images/...`, `/_astro/...`) while the preview is served from a library subpath. Fonts fail under sandboxed iframes (CORS / `null` origin) or when `@font-face` URLs are relative to CSS location but CSS was relocated. Clone tooling already documents this for full-site mirrors (Typekit domain lock, runtime `.buf`/`.wasm` fetches) — component extract inherits the same failure modes at smaller scope.

**How to avoid:**  
- Treat each component as a **closed asset package**: HTML + scoped CSS + local copies of every referenced font/image/SVG, with paths rewritten relative to the package root.  
- Prefer self-hosted fonts over CDN/`@import` kits in library artifacts.  
- Extraction must wait for load + relevant scroll/interaction (reuse clone recon/interaction habits), not outerHTML at `DOMContentLoaded`.  
- Verify preview with network panel: zero 404s for package-local assets.

**Warning signs:**  
- Works when clone is served from `site/` as web root; fails in library viewer.  
- FOUT → permanent fallback font.  
- `background-image` or icon font glyphs missing while layout boxes remain.

**Phase to address:**  
**Extract pipeline + artifact packaging** (must ship with first extract, not as a later fix).

---

### Pitfall 3: Taxonomy Force-Fit (Everything Must Be a `components.md` Type)

**What goes wrong:**  
Heuristic or LLM labeling maps every DOM slice into Inputs / Navigation / Marketing / … Entries are wrong, duplicated across categories, or invent near-duplicates (`Hero` vs `CTA` vs `Feature grid`). The full menu looks complete but the library is untrustworthy. Ambiguous composites (a pricing card that is also a CTA and a Form) get one wrong label and become undiscoverable.

**Why it happens:**  
`components.md` is a **navigation taxonomy**, not an automatic detector. Design-system sprawl literature: naming drift, purpose-overlap, and synonym mismatch make keyword/AI classification unreliable. Agents also invent components or miss nested atoms when metadata is flat.

**How to avoid:**  
- Require structured mapping: `{ category, type, confidence, aliases[], notes }` with an explicit **`unclassified` / `needs-review`** bucket — never force 100% coverage.  
- Allow multi-tag secondary labels; primary type is for menu placement only.  
- Human (or skill-operator) confirmation gate for low-confidence mappings before sync promotes to the central library.  
- Empty taxonomy nodes are OK: show count `0` with clear empty state — do not hide categories (project requires full menu) and do not fake samples.

**Warning signs:**  
- Same visual pattern under three types.  
- High % of “Button” or “Card” catch-alls.  
- Operator stops trusting the menu and uses search/path instead.

**Phase to address:**  
**Taxonomy mapping + sync rules** (with extract schema; refine during gallery menu implementation).

---

### Pitfall 4: First-Paint Fidelity Theater

**What goes wrong:**  
Gallery thumbnails and detail previews match a static screenshot of the resting state. Hover/focus/open/modal/scroll-triggered variants are missing. CSS variables inherited from `:root` were inlined incorrectly or dropped, so colors/spacing diverge from the clone. Operator believes extraction “worked.”

**Why it happens:**  
Visual clone workflows often optimize for hero screenshot diffs. Component extractors that dump computed styles lose `:hover` / media queries; those that dump class-only CSS miss cascade from parents. Industry extractors emphasize pseudo-states and parent-context rebuild for this reason.

**How to avoid:**  
- Artifact contract includes: base HTML, linked CSS (not only computed dump), documented interactive states (at least hover/focus where present), and captured CSS custom properties used by the subtree.  
- Preview supports optional state switcher *inside the iframe* (data attributes / classes the clone already uses) — not gallery overlays.  
- Spot-check with side-by-side: original clone section vs library preview at same viewport width.  
- Do **not** substitute a scoring UI for fidelity; if it looks wrong, fix packaging — PROJECT.md: preview only, no scores.

**Warning signs:**  
- “Looks fine in thumbnail, wrong on detail.”  
- Interactive components (dropdown, modal, tabs) are dead shells.  
- Colors only match when gallery background matches the source page.

**Phase to address:**  
**Extract quality bar + preview detail** (define acceptance in extract phase; enforce in preview phase).

---

### Pitfall 5: Mixing Skill CLI With Gallery UI

**What goes wrong:**  
Website gains “Clone URL”, “Re-extract”, “Run recon” buttons or spawns Playwright from the Next/Vite process. Gallery becomes a second control plane for the skill. Local personal tool turns into an accidental app with long-running browser jobs, path confusion (`~/projects/website-clones` vs repo), and broken separation of concerns.

**Why it happens:**  
Same-repo convenience; desire for one-click demos; conflating Storybook (dev workshop) with a **read-only catalog**. PROJECT.md explicitly forbids clone UI on the website.

**How to avoid:**  
- Hard boundary: **Skill/CLI = write path** (clone, extract, sync); **Website = read path** (library manifest + artifacts only).  
- Sync is a CLI/script step that copies/promotes into a known library directory the site serves statically or via simple file read.  
- If operators need feedback, surface last-sync timestamp / source slug / artifact path in the UI — never trigger jobs.  
- Do not embed Playwright, mirror, or audit scripts behind HTTP routes in v1.

**Warning signs:**  
- `package.json` website scripts depend on Playwright for “dev”.  
- UI routes named `/clone`, `/extract`, `/recon`.  
- Gallery README tells users to paste a URL into the browser.

**Phase to address:**  
**Architecture / data-flow phase** (lock before building gallery features); re-verify at skill-docs update.

---

### Pitfall 6: Sync Drift (Per-Clone Hub vs Central Library)

**What goes wrong:**  
Extract writes into clone folders; gallery reads a hand-copied or half-synced tree. Manifest IDs diverge, deleted components linger, two copies of CSS diverge after a re-extract. Operators edit files in the wrong place.

**Why it happens:**  
Dual storage without a single promotion contract. “Just copy the folder” skips content hashing, schema version, and delete propagation.

**How to avoid:**  
- Define a library manifest (JSON) as the site’s only index: slug, component id, taxonomy keys, preview entrypath, asset root, source clone path, extracted_at, schema_version.  
- Sync is idempotent and **replaces** by id; orphans removed or tombstoned.  
- Document: never edit promoted library files by hand — re-extract + re-sync.

**Warning signs:**  
- Gallery shows components missing from clone hub (or vice versa).  
- “Works after I manually copied assets.”  
- Timestamps missing; nobody knows which extract is live.

**Phase to address:**  
**Sync step** (immediately after extract packaging; before gallery depends on data).

---

### Pitfall 7: Scope Creep Into Design-System Product

**What goes wrong:**  
Roadmap absorbs Storybook deploy, npm package publish, token pipelines, a11y scoring, multi-user SaaS, Commerce/SaaS deep clones as “must extract perfectly.” Preview library never ships.

**Why it happens:**  
`components.md` lists Commerce / SaaS / App patterns; industry tools market “production-ready React + Tailwind.” Easy to confuse **browseable learning library** with **shipping design system**.

**How to avoid:**  
- Hold PROJECT.md out-of-scope: no scores, no clone UI, no public SaaS, no npm/Storybook product in v1.  
- Taxonomy may list hard types; extraction quality for Commerce/SaaS can lag — mark `partial` / `unsupported` in manifest rather than blocking the gallery.  
- Success = navigate full menu + reliable preview of what *was* extracted.

**Warning signs:**  
- Phase plans include Chromatic, publish, auth.  
- “We can’t ship until every taxonomy type extracts.”  
- Scoring/audit UI reappears under a new name.

**Phase to address:**  
**Roadmap / MVP definition** (every phase gate); call out again in gallery MVP.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Inline mount previews (no iframe) | Faster first demo | Permanent CSS bleed; hard rewrite | Never for v1 gallery |
| Computed-style dump only | Quick “looks similar” | Dead hover/media; uneditable CSS | Throwaway spike only |
| Skip asset rewrite; link to clone `site/` | Less packaging code | Broken when clone moves; cross-origin mess | Never for promoted library |
| Fake samples for empty taxonomy nodes | Menu looks full | Trust collapse | Never — empty state instead |
| Clone button “just for local” in UI | Convenience | Violates product boundary; expands into app | Never (PROJECT.md) |
| Single shared CSS bundle for all previews | Fewer requests | Cross-component style collision | Never |
| Manual drag-drop into `library/` | Skip sync script | Drift, lost provenance | MVP week-1 only if sync follows immediately |
| LLM auto-label without review queue | Fast catalog fill | Garbage taxonomy | Only with `needs-review` quarantine |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Playwright / recon scripts | Call from website API routes | Keep in skill CLI; gallery reads outputs only |
| Clone hub (`website-clones/`) | Site imports hub paths directly | Sync promotes into repo-local library with stable relative paths |
| `components.md` | Parse ad hoc in UI and scripts differently | One shared taxonomy parser/module consumed by extract, sync, and menu |
| Font CDNs / Typekit | Leave remote `@import` in artifacts | Self-host in package (same lesson as static-mirror) |
| iframe `sandbox` | Over-restrict → fonts/scripts fail; under-restrict → script escapes | Prefer same-origin preview docs; sandbox only with tested allowlist |
| Tailwind / global preflight in gallery | Preflight reshapes preview DOM if not isolated | Isolate via iframe; never apply gallery Tailwind to preview roots |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading full clone CSS into every card | Gallery jank, FOUC | Per-card lightweight thumbnail (screenshot or minimal HTML); full CSS only on detail | ~20+ heavy components on one page |
| Re-running Playwright on every gallery page load | Multi-second navigations | Static artifacts + sync; no live browser in request path | First multi-user or watch-mode attempt |
| Unbounded asset copies per re-extract | Disk bloat | Content-addressed assets or replace-in-place sync | Dozens of clones |
| Mega-menu rendering all types with live iframes | Browser tab death | Virtualize list; mount iframe on selection/hover-intent | Full `components.md` tree expanded |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Executing extracted clone JS in parent window | XSS from mirrored third-party/tracker residue | Preview only inside iframe; strip known trackers at extract (reuse audit-clone habits) |
| Website endpoint that fetches arbitrary URL to clone | SSRF / abuse if ever exposed | No clone-from-UI; CLI only on trusted local machine |
| `sandbox` without understanding allowlist | Either break previews or allow top navigation | Document iframe policy; prefer same-origin static preview files |
| Shipping copyrighted assets in a public deploy | License violation | Keep library local/personal; NOTES/license from clone skill remain authoritative |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Scores / audit grades on detail page | Distracts from core value; out of scope | Preview + metadata (source, type, date) only |
| Clone/recon controls in gallery | Confuses product; long waits | Point README to skill CLI commands |
| Empty categories hidden | Violates “full taxonomy menu” | Show all categories; empty state + count 0 |
| No source clone attribution | Can’t find original extract to fix | Always show clone slug + path/link to hub |
| Thumbnail ≠ detail fidelity | False confidence | Prefer honest screenshot thumbnails; full iframe on detail |
| Search only by wrong type name | Can’t find component | Support aliases + free-text over labels/notes |

## "Looks Done But Isn't" Checklist

- [ ] **Iframe isolation:** Opening artifact HTML alone matches gallery detail — verify side-by-side.
- [ ] **Asset closure:** Network tab shows no 404s and no accidental dependency on clone hub absolute paths.
- [ ] **Fonts:** Custom typefaces load in preview (not only system fallback).
- [ ] **Taxonomy honesty:** Low-confidence items in `needs-review`; empty categories visible, not stubbed with fakes.
- [ ] **Sync provenance:** Manifest has `source_clone`, `extracted_at`, `schema_version`; re-sync replaces cleanly.
- [ ] **No clone UI:** Zero routes/buttons that start clone/extract/recon from the website.
- [ ] **No scoring:** Detail page has no fidelity/audit scores (scores stay in clone skill NOTES/reports if anywhere).
- [ ] **Interactive smoke:** At least one hover/open state checked for Feedback/Navigation extracts.
- [ ] **Full menu:** All `components.md` categories/types appear in navigation regardless of inventory.
- [ ] **Write path docs:** Skill references document extract → sync; site docs only document browse/preview.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Isolation failure | MEDIUM | Introduce iframe preview host; remove parent CSS imports from preview path; retest bleed |
| Broken assets | MEDIUM–HIGH | Re-run extract with asset harvest + path rewrite; invalidate sync; spot-check fonts |
| Bad taxonomy fill | LOW–MEDIUM | Move bad labels to `needs-review`; remapping table; don’t rebuild gallery |
| Fidelity theater | MEDIUM | Upgrade artifact to include real CSS + states; replace computed-only packages |
| CLI/UI mix | HIGH if routes shipped | Delete UI job triggers; restore CLI-only write path; scrub deps from website package |
| Sync drift | MEDIUM | Treat library as disposable; wipe promoted tree; full re-sync from clone hubs |
| Scope creep | LOW if caught early | Re-assert PROJECT.md out-of-scope in roadmap; cut phases |

## Pitfall-to-Phase Mapping

Suggested phase names for roadmap authors (adjust numbering to fit full research synthesis):

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Isolation failure | Isolated preview renderer | Gallery vs standalone HTML pixel/layout match; chrome theme change doesn’t affect iframe |
| Asset graph not closed | Extract + packaging | Zero 404s in preview network; fonts present |
| Taxonomy force-fit | Mapping schema + sync rules | `needs-review` exists; no fake fillers; multi-tag supported |
| First-paint theater | Extract quality bar + detail preview | Hover/state check; CSS variables present; no score UI |
| Skill/CLI mixed into UI | Architecture / data-flow lock | Code search: no clone/extract HTTP; docs say CLI only |
| Sync drift | Sync promotion step | Manifest parity with hub; idempotent re-sync |
| Design-system scope creep | MVP / roadmap gates | Out-of-scope list unchanged; gallery ships with partial coverage |

## Sources

- Project constraints: `.planning/PROJECT.md` (display-only site, no scores, per-clone → sync → library)
- Taxonomy: `components.md`
- Clone asset lessons: `references/static-mirror.md`, `SKILL.md` (asset-harvest, mirror, interaction-probe)
- Storybook CSS isolation issues: [storybook#35168](https://github.com/storybookjs/storybook/issues/35168), [storybook#20600](https://github.com/storybookjs/storybook/issues/20600), [storybook#12855](https://github.com/storybookjs/storybook/issues/12855)
- Storybook styling docs: [storybook.js.org/docs/configure/styling-and-css](https://storybook.js.org/docs/configure/styling-and-css)
- Asset/path failures in previews: iframe font/CORS discussions; relative vs root-absolute asset resolution under base paths
- Component sprawl / taxonomy ambiguity: [How to Govern Component Sprawl](https://www.pathtoproject.com/blog/20240611-how-to-govern-component-sprawl-before-it-breaks-your-design-system); design-system discovery naming friction (Thales Quantum)
- Extractor marketing (negative lessons): broken paths, lazy assets, unstructured dumps — ui.rip / CopyWeb positioning (treat as problem statements, not endorsements)
- Docs vs playground separation: Storybook as workshop ≠ narrative/catalog site (zeroheight / design-system docs guidance)

---
*Pitfalls research for: component extraction from clones + gallery preview*  
*Researched: 2026-07-18*
