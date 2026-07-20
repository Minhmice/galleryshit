# Deliverables Spec & Templates

Standard artifacts for each clone project (`~/projects/website-clones/<name>-clone/`).

## NOTES.md (required)

```markdown
# <name> · Clone notes

## Source
- Original URL:
- Source repo: (if any)
- Original author:
- License: MIT / Apache / NONE / Proprietary  ← must verify; see SKILL.md license table
- Attribution requirements:

## Tech stack
- Framework / animation libs / Node version:

## Pre-clone assessment
- Complexity level: L1 / L2 / L3 / L4 / L5 / L6 (see web-clone skill `references/assessment.md`)
- Recommended mode: Faithful clone / Visual clone / Content rebrand / Technical teardown
- High-fidelity candidates:
- Parts that need approximation or substitutes:
- Parts we will not clone:
- Main risks:

## Run it
\`\`\`bash
cd ~/projects/website-clones/<name>-clone
# Default: Next.js App Router (next@latest / react@latest — not Vite, not python -m http.server)
npm install
npm run dev
\`\`\`

## What changed (vs original)
- Removed tracking: ... (GA/gtag line numbers)
- ...

## Original vs clone
| Module | Original behavior | Clone implementation | Diff / tradeoff | Evidence |
|---|---|---|---|---|
| Hero |  |  |  | screenshot / file:line |
| Navigation |  |  |  |  |
| Core motion |  |  |  |  |
| Content sections |  |  |  |  |
| Mobile |  |  |  |  |

## Clone scores
- Source evidence: /5
- Structure fidelity: /5
- Visual fidelity: /5
- Motion / interaction: /5
- Responsive: /5
- Functional completeness: /5
- Content replacement: /5
- Legal / deploy risk: /5
- Overall:

## Replace map (what to swap, where)
- Copy → file:line
- Images / media → directory
- Colors → CSS variables / theme
- 3D models / fonts → ...

## Verification
- [ ] Runs locally, console 0 errors
- [ ] Screenshots vs original (`RECON/screenshots/`)
- [ ] `route-crawl.mjs` route maps for original + clone (required for multi-page)
- [ ] `interaction-probe.mjs` hover/click/scroll/canvas state evidence (required for interactive)
- [ ] `visual-diff.mjs` screenshot diff report (when possible)
- [ ] `audit-clone.mjs` residue audit report
- Things we could not verify (log honestly, don't fake): ...
```

## TEARDOWN.md (add for complex interactive sites)

Technical teardown. **Every claim must cite real source line numbers.** Structure:

- **0. One-sentence essence**
- **A. Real technical breakdown** (by pillar: render / compositing / physics / interaction / audio; each item tagged with evidence grade `SOURCE` / `PARTIAL` / `GUESS` — see `effect-extraction.md`)
- **B. Second-hand analysis checklist** (if an AI analysis exists: `claim | real source | accuracy ✅/⚠️/❌ | notes` — hunt substantive errors)
- **C. Transferable methodology** (reusable patterns / site-specific / clone path)

Example: `~/projects/website-clones/marbles-clone/TEARDOWN.md`.

## RECON/ (recon artifacts)

- `screenshots/original-{1440,768,390}.png` — original three viewports
- `screenshots/clone-1440.png` — clone screenshot (comparison)
- `screenshots/visual-diff-1440.png` — pixel diff image (when available)
- `global-recon.json` — probe output (framework / canvas / scroll libs / fonts, etc.)
- `routes/original-route-map.json` / `.md` — original internal route map + per-route screenshots
- `routes-clone/clone-route-map.json` / `.md` — clone internal route map + per-route screenshots
- `interactions/original-interactions.json` / `.md` — original interaction state, network, console, screenshot evidence
- `interactions-clone/clone-interactions.json` / `.md` — clone interaction evidence
- `asset-manifest.json` — original asset list + download status (when available)
- `network/original-network.json` — API/XHR capture list (required for SPA/SaaS)
- `network/fixtures/` — saved JSON/text responses
- `sourcemaps/sourcemap-manifest.json` — source map hunt results (prioritize for complex frontends)
- `visual-diff-1440.json` — pixel diff metrics
- `design-dna.json` — structured design identity (visual clone / content rebrand; start with `dna-scaffold.mjs`, fill manually; schema in `design-dna.md`)
- `baseline/` — "minimal faithful replay" artifacts + evidence pack for WebGL/effect reverse-engineering (see baseline-first gate in `effect-extraction.md`)

## COMPONENTS/ (extract output)

Per-clone packages written by `node scripts/extract-components.mjs <clone-hub>`. **Extract never writes repo-root `library/`** — promoting extracts into Gallery `library/` is Phase 3 sync.

Created on first extract run under `{clone-hub}/COMPONENTS/` (init-clone does not scaffold an empty tree).

- `manifest.json` — thin index of written packages (`schemaVersion`, `cloneSlug`, `items[]` with `id`, `path`, `taxonomyId`, `category`, `type`, `confidence`). No scores.
- `{bucket}/{taxonomyId}--{localSlug}/` — typed closed package (`top` / `marketing` / `ui`), e.g. `ui/button--primary-cta/`
  - `meta.json` — Zod-shaped provenance (`taxonomyId` set, `confidence` high|medium)
  - `preview.html` — standalone preview (links `./styles.css`)
  - `styles.css` — harvested or deferred stub + `meta.notes`
  - `assets/` — rewritten local binaries when harvested
- `needs-review/{localSlug}/` — low-confidence or ambiguous regions (D-10/D-11)
  - Same closed files as typed packages
  - `meta.json`: `category: "needs-review"`, `type: "untyped"`, `taxonomyId: null`, non-empty `notes`
  - Never invent taxonomy ids or force-fit into menu slots; empty Gallery slots stay fixtures until Phase 3

## CLONE_REPORT.md (add when reporting externally or evaluating skill results)

```markdown
# <name> · Original vs clone evaluation report

## Verdict
- Complexity level:
- Clone mode:
- Overall fidelity:
- Best use: local learning / continue rebrand / deployable showcase / teardown only

## Comparison
| Dimension | Original | Clone | Conclusion |
|---|---|---|---|
| Information architecture |  |  |  |
| Visual language |  |  |  |
| Motion / interaction |  |  |  |
| Responsive |  |  |  |
| Content replacement |  |  |  |
| Functional boundary |  |  |  |

## Scores
Score all 8 dimensions from web-clone skill `references/assessment.md`.

## Known gaps
-

## Next upgrade steps
-
```

## CLONE_AUDIT.md (add before shipping)

Generated by `scripts/audit-clone.mjs`. Focus on:

- Tracking scripts / analytics pixels removed?
- Original brand names, Japanese copy, TODOs left behind?
- External URLs still pointing at the original site or uncontrollable third parties?
- Asset and license risks recorded?

## Wrap-up

- Update the hub `~/projects/website-clones/README.md` index row (status emoji: 🟡 recon / 🟢 running / 🔵 rebranding / ✅ shipped / 🔴 blocked / 🗂️ archived)
- Keep original source as read-only baseline `index-original.html` — don't edit it in place
- Stop local server processes when done
