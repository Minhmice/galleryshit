---
name: web-clone
description: >
  Website clone / reproduction methodology. USE WHEN the user says clone website,
  copy this site, reproduce this page, reverse-engineer this WebGL/Canvas/Three.js
  effect, mirror this site, rebrand this site as mine, or asks to rebuild a site
  from a URL. Provides a portable decision tree: get real source → pick a path →
  reverse-engineer → scaffold the project → replace content. Covers static sites,
  React/Vue/Next content sites, and WebGL/Canvas-heavy frontends. Forces verification
  of any executable code from second-hand AI analyses.
metadata:
  author: jane (xiaoer)
  version: "1.7.0"
  use_case: Personal local clone / learning sites; extracted from the website-clones hub
---

# Web Clone · Website Cloning Methodology

Turn "clone a website" into a repeatable process. Companion workspace: `~/projects/website-clones/` (each clone is a subdirectory).

## Iron rule: real source first — never trust AI-guessed code

> Any AI-generated "clone analysis / build plan" — the conceptual skeleton can be a hint, but **every executable code block is hallucinated by default**. Verify line by line against real source, or copying it will break.

**Proof (marbles case):** An AI analysis turned the original architecture — analytic ray-sphere intersection + encoding optics into a displacement map fed to SVG `feDisplacementMap` to warp the live DOM — into "ray-marching + SDF + sampling the DOM as a texture". Two entirely different implementations; copying the AI version cannot reproduce the effect and is many times slower. See `references/marbles-case.md`.

So the first action is always: **get the real source**.

## Decision tree (follow in order — no skipping)

### Step 0 · Scaffold the standard project first

```bash
node <skill-root>/scripts/init-clone.mjs <site-slug> --url <original-url>
```

Creates `~/projects/website-clones/<slug>-clone/`, `NOTES.md`, and `RECON/screenshots/` so deliverables aren't forgotten.

### Step 1 · Search GitHub for source before scraping

```bash
# Search by site / product name
gh api "search/repositories?q=<keyword>" \
  | jq -r '.items[] | "\(.full_name) ⭐\(.stargazers_count) \(.description)"' | head -10
# vercel.app / netlify.app / github.io URL slugs often match the repo name or deployer username
```

- Single-file sites (github.io / plain HTML) → fetch raw: `curl -sL https://raw.githubusercontent.com/<user>/<repo>/main/index.html`
- **If source is found and the license allows → jump to Step 4 and clone.** Lesson: searching GitHub first often saves 30 minutes.

### Step 2 · No source found → browser recon (probes)

Load a Browser skill or Playwright MCP. Run probes for signals (framework / `window.THREE` / canvas count / smooth-scroll libs / fonts / scrollHeight). Save 1440 / 768 / 390 screenshots + recon JSON under `<site>/RECON/`.

Prefer the built-in scripts for standard recon:

```bash
node <skill-root>/scripts/recon-site.mjs \
  --url <original-url> \
  --out ~/projects/website-clones/<slug>-clone/RECON \
  --label original

node <skill-root>/scripts/asset-harvest.mjs \
  --recon ~/projects/website-clones/<slug>-clone/RECON/original-recon.json \
  --out ~/projects/website-clones/<slug>-clone/assets/original \
  --manifest ~/projects/website-clones/<slug>-clone/RECON/asset-manifest.json

node <skill-root>/scripts/network-capture.mjs \
  --url <original-url> \
  --out ~/projects/website-clones/<slug>-clone/RECON/network \
  --label original

node <skill-root>/scripts/route-crawl.mjs \
  --url <original-url> \
  --out ~/projects/website-clones/<slug>-clone/RECON/routes \
  --label original \
  --max-pages 25 \
  --max-depth 2

node <skill-root>/scripts/interaction-probe.mjs \
  --url <original-url> \
  --out ~/projects/website-clones/<slug>-clone/RECON/interactions \
  --label original

node <skill-root>/scripts/sourcemap-hunt.mjs \
  --recon ~/projects/website-clones/<slug>-clone/RECON/original-recon.json \
  --out ~/projects/website-clones/<slug>-clone/RECON/sourcemaps
```

> Auth-gated private sites may need a dedicated authenticated browser. For localhost / public sites, use a Browser skill or Playwright.

### Step 2.5 · Grade complexity before promising fidelity

From recon, write a pre-clone assessment: complexity L1–L6, recommended mode (faithful / visual / content rebrand), expected restorable scope, and explicit non-goals. Rubrics: `references/assessment.md`.

**If the mode is Visual clone or Content rebrand** → also produce structured design identity `design-dna.json` so Step 6 can "keep the DNA, swap the content":

```bash
node <skill-root>/scripts/dna-scaffold.mjs \
  --recon ~/projects/website-clones/<slug>-clone/RECON/original-recon.json \
  --out   ~/projects/website-clones/<slug>-clone/RECON/design-dna.json \
  --name  "<site-name>"
```

The script best-effort prefills fonts / color candidates / framework effect signals; fill the rest manually. Three axes (design_system / design_style / visual_effects), full schema, and boundaries: `references/design-dna.md`.

> Warning: **Do not use DNA on the Faithful clone path.** Real source is the truth — don't let an approximate style layer dilute byte-faithful discipline.

### Step 3 · Pick a path from recon

| Recon result | Path |
|---|---|
| Static HTML/CSS, no framework | `wget --mirror` → strip tracking → rewrite copy |
| React / Vue / Next (content-first) | Rebuild on **Next.js App Router** (`next@latest`), pour content in — run with `npm run dev` |
| SPA / SaaS / data-driven pages | `network-capture.mjs` → local JSON / mock server fixtures |
| Multi-page marketing / product site | `route-crawl.mjs` route map → template per page type → unified content swap |
| Complex interactive site | `interaction-probe.mjs` for hover/click/scroll/canvas-drag states → implement by state; never clone first paint only |
| **WebGL / Canvas / Three.js heavy** | **Deep reverse-engineer real source (below) → faithful clone or swap content into a similar open-source 3D template**. Single-file native sites often = most faithful when kept byte-close. **No source → runtime frame capture + baseline gate** (`references/effect-extraction.md`) |
| **Static-built sites (Astro / Vite SSG / Hugo), including heavy WebGL** | **`mirror-site.mjs` full mirror of deployed assets → self-host fonts + strip tracking → wrap mirrored assets in **Next.js** (`public/` or `app/`) and run `npm run dev` = true 1:1**. For static sites, "get real source" = "mirror the whole deployed bundle". Recipe: `references/static-mirror.md`. Example: oryzo.ai (Lusion, L6, Gaussian splats, hero pixel diff 5/5) |
| Sites on ready-made open-source themes (Astro/Hugo themes) | Find the source theme in the theme marketplace (**only for theme-based sites**; custom sites use the full mirror row above) |

For L4–L6, follow `references/complex-playbooks.md` — don't use the plain marketing-site flow alone.

### Step 4 · Scaffold in the clone hub

```bash
mkdir ~/projects/website-clones/<slug>-clone && cd $_
# Prefer Next.js App Router scaffold (create-next-app with next@latest / react@latest / typescript@latest / tailwindcss@latest).
# Git source: clone in; single-file: import into the Next app. Keep a read-only baseline as index-original.html
# Run: npm install && npm run dev  — do not use Vite or python -m http.server as the default
```

### Step 5 · Strip tracking + write metadata + verify

- **Strip tracking**: Google Analytics (`gtag` / `googletagmanager`), pixels, heatmaps — precise line-level removal (GA blocks often sit at the top of `<head>`).
- **Write NOTES.md** (required): complexity, clone mode, original vs clone, fidelity scores, known gaps. Template: `references/deliverables.md`.
- **Complex sites: write TEARDOWN.md**. Cite real source line numbers for every claim.
- **Post-clone scores**: score structure / visual / interaction / responsive / content replacement / functional completeness per `references/assessment.md`. Scores must be backed by screenshots, source, or runtime results.
- **Real browser verification** (hard requirement — never claim "should run" from code alone): start a local server → open in a browser → capture console (no JS/WebGL compile errors) → screenshot vs original. Honestly log what you cannot verify (e.g. synthetic PointerEvent `isTrusted=false` may not trigger drag — write that down; don't fake "drag succeeded").

After cloning, recon the clone and generate an automatic comparison report:

```bash
node <skill-root>/scripts/recon-site.mjs \
  --url http://127.0.0.1:<port>/ \
  --out ~/projects/website-clones/<slug>-clone/RECON \
  --label clone

node <skill-root>/scripts/route-crawl.mjs \
  --url http://127.0.0.1:<port>/ \
  --out ~/projects/website-clones/<slug>-clone/RECON/routes-clone \
  --label clone \
  --max-pages 25 \
  --max-depth 2

node <skill-root>/scripts/interaction-probe.mjs \
  --url http://127.0.0.1:<port>/ \
  --out ~/projects/website-clones/<slug>-clone/RECON/interactions-clone \
  --label clone

node <skill-root>/scripts/compare-recon.mjs \
  --original ~/projects/website-clones/<slug>-clone/RECON/original-recon.json \
  --clone ~/projects/website-clones/<slug>-clone/RECON/clone-recon.json \
  --visual-diff ~/projects/website-clones/<slug>-clone/RECON/visual-diff-1440.json \
  --original-routes ~/projects/website-clones/<slug>-clone/RECON/routes/original-route-map.json \
  --clone-routes ~/projects/website-clones/<slug>-clone/RECON/routes-clone/clone-route-map.json \
  --original-interactions ~/projects/website-clones/<slug>-clone/RECON/interactions/original-interactions.json \
  --clone-interactions ~/projects/website-clones/<slug>-clone/RECON/interactions-clone/clone-interactions.json \
  --out ~/projects/website-clones/<slug>-clone/CLONE_REPORT.md

node <skill-root>/scripts/visual-diff.mjs \
  --original ~/projects/website-clones/<slug>-clone/RECON/screenshots/original-1440.png \
  --clone ~/projects/website-clones/<slug>-clone/RECON/screenshots/clone-1440.png \
  --out ~/projects/website-clones/<slug>-clone/RECON/visual-diff-1440.json \
  --diff ~/projects/website-clones/<slug>-clone/RECON/screenshots/visual-diff-1440.png

node <skill-root>/scripts/audit-clone.mjs \
  --project ~/projects/website-clones/<slug>-clone \
  --brand "<original-brand>" \
  --out ~/projects/website-clones/<slug>-clone/CLONE_AUDIT.md
```

### Step 6 · Replace with your own content

The goal is always "make it yours", not an identical copy. Swap three things: copy (`index.html` / `data/*.json` / `content/*.md`), media (`public` / `assets`), brand colors (CSS variables / Tailwind theme). Non-trivial structure → write `REPLACE_GUIDE.md`.

**If you produced `design-dna.json` (visual / rebrand modes):** this step is the payoff — **keep the DNA, swap the content**. Land `design_system` as CSS custom properties, apply subjective choices from `design_style`, pick implementation tier from `visual_effects.effect_intensity` (lightweight CSS / medium Canvas+GSAP / heavy Three.js). Prefer real assets from `asset-harvest.mjs` over AI-redrawn approximations. Workflow: `references/design-dna.md`.

## Reverse-engineering WebGL / Canvas-heavy frontends (core craft)

Split the interactive site into **technical pillars**, locate the real implementation per pillar + cite line numbers: render (WebGL / shader algorithms), compositing (SVG filter / multi-canvas / post FX), physics, interaction, audio. Only then reconcile any second-hand analysis.

**Three disciplines when extracting effects** (stops "tweak while reverse-engineering until it neither matches nor explains"):

1. **Evidence grading**: tag every claim `SOURCE` (real source / source-map / runtime dump / frame capture), `PARTIAL` (name / slice, unverified), `GUESS` (visual fit / magic numbers). **Untagged = GUESS — upgrade to SOURCE before copying.**
2. **No-compensation**: never paper over timing / coordinate / state bugs by tweaking brightness / speed / position / noise; fitted values stay GUESS and must state what evidence would upgrade them.
3. **Baseline-first gate**: first build a "minimal faithful RAW REPLAY" from real draw calls / shaders / uniforms → pass frame-by-frame comparison → **only then** refactor into a clean project.

Details: `references/effect-extraction.md` (runtime capture fallback + when to delegate to web-shader-extractor).

**Transferable advanced pattern** (worth keeping):

- **Displacement-map DOM refraction**: offscreen WebGL encodes RG=displacement / B=Fresnel into a "displacement map", then SVG `<filter><feDisplacementMap scale=N>` warps the real, live, interactive HTML — refraction is of the true DOM; WebGL never touches DOM pixels. This is the soul of marbles, and something Three.js `MeshPhysicalMaterial(transmission)` cannot do (it can look like a glass ball, not "refract the whole page").

Full method + marbles real architecture → `references/reverse-engineering.md`, `references/marbles-case.md`.

## License & attribution (check before cloning)

```bash
gh api repos/<u>/<r> | jq '.license'  # + find LICENSE file + read README
```

| License | What you can do |
|---|---|
| MIT / Apache / BSD / Unlicense | Modify and ship; keep credits |
| **NONE (no LICENSE / unstated)** | **Default All Rights Reserved**. Local learning / clone only, credit the author, **do not redeploy publicly without permission**. Public on GitHub ≠ free to use |
| Proprietary / explicitly forbidden | Read-only learning; no copy, no deploy |

Warning: don't equate "public on GitHub" or "gh api didn't return a license" with MIT — verify.

## Deliverables

- Each project root: `NOTES.md` (source / stack / license / replace map / run commands)
- Complex interactive sites: add `TEARDOWN.md` (technical breakdown with line cites)
- External reporting / skill evaluation: add `CLONE_REPORT.md` (full original vs clone comparison)
- Before shipping: add `CLONE_AUDIT.md` (tracking, brand/language residue, TODOs, external URL risk)
- `RECON/screenshots/`: original vs clone comparison shots
- After finishing, update the hub `README.md` index row

## Built-in scripts

- `scripts/init-clone.mjs` — scaffold clone project + `NOTES.md`
- `scripts/recon-site.mjs` — Playwright open page; collect framework / resources / DOM / console errors; three viewport screenshots
- `scripts/asset-harvest.mjs` — download images / scripts / styles from recon JSON + asset manifest
- `scripts/network-capture.mjs` — capture XHR/fetch + save JSON/text responses for SPA/SaaS fixtures
- `scripts/mirror-site.mjs` — real-browser full-scroll capture of every request → path-mirror same-origin assets (incl. runtime-fetched `.sog/.buf/.wasm/.riv` / fonts) for 1:1 static-built clones. See `references/static-mirror.md`
- `scripts/route-crawl.mjs` — crawl same-site links; per-route screenshots, titles, H1s, structure signals
- `scripts/interaction-probe.mjs` — auto scroll / hover / safe click / canvas drag; save before/after state, screenshots, network, console
- `scripts/sourcemap-hunt.mjs` — find source maps from JS chunks; save when available
- `scripts/compare-recon.mjs` — original vs clone recon / routes / interactions → `CLONE_REPORT.md`
- `scripts/visual-diff.mjs` — browser-canvas pixel diff; visual score + diff image
- `scripts/audit-clone.mjs` — scan tracking, original brand residue, Japanese residue, TODOs, external URL risk
- `scripts/dna-scaffold.mjs` — scaffold `design-dna.json` from recon (best-effort fonts / color candidates / framework signals) for visual / rebrand modes. See `references/design-dna.md`

## Capability boundaries (default stance)

- **High fidelity possible**: static marketing pages, corporate sites, content React/Vue/Next frontends, animation sites with obtainable source.
- **Visual restore with simplification**: CMS backend data, complex scroll narratives, multi-breakpoint layouts, WebGL/Canvas effects, third-party embeds.
- **Not promised as full clones by default**: login, payments, checkout, search recommendations, permission systems, server business logic, proprietary APIs, copyrighted assets. When needed, build demo-only frontend stand-ins.
- **On content rebrand**: prefer keeping original IA, rhythm, motion, and visual grammar; swap copy, images, brand colors, and product claims for yours.

## Flagship case

`~/projects/website-clones/marbles-clone/` — native WebGL + SVG filter + custom physics glass-marbles site; byte-faithful clone + full TEARDOWN. Canonical example of the WebGL-heavy branch.
