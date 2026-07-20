# Component Library Viewer + Clone Skill Extraction

## What This Is

A same-repo product with two tracks: (1) extend the existing **web-clone skill** (`scripts/` + `references/`) so clone jobs can split a site into individual components keyed to `components.md`, and (2) a **display-only Next.js website** with a complex menu covering the full component taxonomy so you can browse and preview extracted components. Cloning is never triggered from the website — the skill/CLI owns clone jobs; the site only reads synced library data.

## Core Value

You can open the site, navigate the full component menu, and **preview** components that the skill extracted from clones — reliably, without scores or clone UI.

## Requirements

### Validated

- ✓ Website cloning methodology + Playwright probes (`SKILL.md`, `scripts/*`, `references/*`) — existing skill
- ✓ Complexity assessment / deliverables templates for whole-site clones — existing skill
- ✓ Component taxonomy list (`components.md`) — existing

### Active

- [ ] Skill extracts components from a clone into per-clone folders (typed against `components.md`)
- [ ] Sync step promotes per-clone component artifacts into a central site library
- [ ] Display website: complex menu with **all** `components.md` categories and types
- [ ] Library gallery as primary surface (browse/filter across clones)
- [ ] Component detail = **preview only** (no scoring, no clone actions)
- [ ] Skill docs/references updated for component-split workflow (not website-driven)
- [ ] Post-clone run path is **Next.js** (`npm install && npm run dev`) — not Vite, not `python -m http.server`

### Out of Scope

- Component scoring / audit scores — explicitly dropped; preview is enough for v1
- Clone / recon actions in the website UI — clone stays in skill scripts + CLI
- Shipping a public multi-user SaaS — personal/local library viewer
- Auto-generating production design-system packages (npm publish, Storybook deploy) — later if needed
- Full Commerce / SaaS app cloning as product features — taxonomy may list them; extraction quality for those can lag
- Vite / CRA / static HTML servers as the default run/dev path for gallery or clone projects

## Context

- Built on top of `claude-skill-web-clone`: real-source-first clone methodology, recon/mirror/route/interaction scripts, design-dna for visual/rebrand modes.
- User wants to **keep cloning** via the skill, but add a **component separation** step in scripts/references, then **browse previews** in a dedicated site.
- `components.md` is the canonical taxonomy: Inputs, Navigation, Feedback, Data Display, Content, Forms, Marketing Sections, Commerce, SaaS/App, Layouts.
- Data flow: skill writes **per-clone** component artifacts → **sync** promotes into the site’s library → website reads library only.
- Stack override (2026-07-18): user rejected Vite research recommendation — gallery + clone “run it” path must be **Next.js** with **latest** package versions at scaffold time (`next@latest`, `react@latest`, etc.). Snapshot at decision: next `16.2.10`, react `19.2.7`, typescript `7.0.2`, tailwindcss `4.3.3`.

## Constraints

- **Repo**: Same git repo as the web-clone skill — planning tracks here
- **Separation of concerns**: Website = show; Skill = clone + extract + sync
- **Taxonomy**: Full `components.md` menu in v1 (not a reduced subset)
- **No scores**: Do not build component scoring into skill or UI for v1
- **Stack**: Next.js App Router + React + TypeScript + Tailwind — install with `@latest` at scaffold time; no Vite/static-HTML default run path
- **Skill docs**: `SKILL.md`, `references/deliverables.md`, `init-clone` NOTES template must document `npm run dev` after clone work

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Same repo as web-clone skill | Skill + viewer share taxonomy and artifacts | — Pending |
| Website display-only (no clone UI) | Clone jobs belong in skill/scripts | — Pending |
| Full `components.md` complex menu | Need complete catalog while continuing to clone sites | — Pending |
| Per-clone artifacts + sync to site library | Keep clone hubs honest; site gets a clean library | — Pending |
| Preview only (no component scores) | Scores not useful yet; preview is the job | — Pending |
| Library gallery as first screen | Browse reusable pieces across clones | — Pending |
| Next.js (not Vite/HTML) for gallery + post-clone run | User mandate; pin latest npm versions at scaffold | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-18 after stack override to Next.js*
