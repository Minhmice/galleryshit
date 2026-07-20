# Complexity Grading & Clone Scoring

Use this for pre-clone assessment, post-clone acceptance, and explaining how far a site can realistically be cloned.

## Clone modes

| Mode | Goal | Best for |
|---|---|---|
| Faithful clone | Keep original source / layout / interaction as much as possible | Legal source found, single-file sites, learning complex frontend techniques |
| Visual clone | Look close; internal implementation can be replaced | No source, commercial marketing sites, content sites, component rebuilds |
| Content rebrand | Keep original rhythm and visual grammar; swap in your own business content | Turning a reference site into your own brand / product page |
| Technical teardown | Don't rebuild yet — confirm the real implementation first | WebGL / Canvas / complex interaction, conflicting AI analyses |

## Complexity L1–L6

| Level | Type | Typical signals | Usual fidelity | Default boundary |
|---|---|---|---|---|
| L1 | Static HTML/CSS | Little JS, no framework, few pages | 90–98% | Near pixel-level possible; asset copyright separate |
| L2 | CMS / corporate content | Multi-page, CMS-generated, forms / news / locales | 70–90% | Frontend restorable; CMS admin not cloned |
| L3 | React / Vue / Next content frontend | Hydration, chunks, routing, content APIs | 65–90% | Data / API can use local JSON fixtures |
| L4 | Animation-heavy brand site | GSAP, Lenis, complex scroll, video masks | 50–80% | Hero restorable; micro-interactions often approximated |
| L5 | WebGL / Canvas / Three.js | Shaders, physics, post FX, GPU assets | 30–95% | High with source; without source, teardown first |
| L6 | SaaS / ecommerce / auth systems | Accounts, payments, orders, permissions, search/recs | Display layer only | Server business logic not cloned by default |

## Pre-clone assessment template

```markdown
## Pre-clone assessment
- Complexity level:
- Recommended mode: Faithful clone / Visual clone / Content rebrand / Technical teardown
- High-fidelity candidates:
- Parts that need approximation or substitutes:
- Parts we will not clone:
- Main risks: license / assets / auth / API / performance / WebGL / responsive
```

## Post-clone scoring

Score each dimension 0–5. Only give scores you can support with source, screenshots, or browser runtime evidence.

| Dimension | 5 | 3 | 1 |
|---|---|---|---|
| Source evidence | Found source or full static assets; key claims have file/line | Runtime recon + asset harvest | Mostly eyeballing and inference |
| Structure fidelity | IA, section order, breakpoints match | Main sections match; details merged/cut | Only a rough style resemblance |
| Visual fidelity | Fonts, spacing, color, image ratios very close | Hero close; local proportions differ | Clearly another design |
| Motion / interaction | Scroll, hover, video, Canvas/WebGL behavior close | Core interactions only | Mostly static |
| Responsive | Desktop / tablet / phone verified, no layout break | Verified 1–2 widths | Mobile clearly broken |
| Functional completeness | Nav, forms, media, links, local run all work | Main browse path works | Many dead links or errors |
| Content replacement | Swapped to your content; replace map is clear | Partial rebrand; original residue remains | Lots of original copy / branding left |
| Legal / deploy risk | License clear, tracking removed, asset boundaries explicit | Risks logged but not fully resolved | Risks unclear |

Suggested output:

```markdown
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
```

## Original vs clone comparison table

```markdown
| Module | Original behavior | Clone implementation | Diff / tradeoff | Evidence |
|---|---|---|---|---|
| Hero |  |  |  | screenshot / file:line |
| Navigation |  |  |  |  |
| Core motion |  |  |  |  |
| Content sections |  |  |  |  |
| Mobile |  |  |  |  |
```
