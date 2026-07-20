# Walking Skeleton — Component Library Viewer + Clone Skill Extraction

**Phase:** 1
**Generated:** 2026-07-19

## Capability Proven End-to-End

A developer can run `npm install && npm run next` at the repo root, open `/c/button`, and see an isolated fixture HTML document inside an iframe served by `/preview/button` — Gallery chrome CSS does not appear in the iframe document.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js App Router (`next@latest`) at **repo root** with `src/` | GAL-06 + D-01; STACK DECISION OVERRIDE (not Vite) |
| Data layer | Filesystem `library/index.json` + `library/fixtures/<id>/preview.html` (no DB) | Phase 1 fixtures; foreshadows Phase 3 sync shape; Route Handler reads FS |
| Auth | None | Display-only personal gallery; Sign-in omitted per UI-SPEC |
| Deployment target | Local `npm run next` (`next dev`) — script alias `"next": "next dev"` | ROADMAP / CONTEXT success path; no cloud deploy required this phase |
| Directory layout | `src/app/(gallery)/*` chrome routes; `src/app/preview/[id]/route.ts` outside layout group; `src/components/*` ports; `src/data/*` taxonomy + library loaders | Isolation: Route Handler never inherits gallery `globals.css` |
| Preview delivery | iframe `src="/preview/[id]"` → Route Handler bare `text/html` Response | D-06 + RESEARCH: `page.tsx` under `/preview` bleeds layout CSS |
| Taxonomy source | Typed `src/data/taxonomy.ts` aligned to `components.md` labels + demo icon map | No runtime markdown parse in browser (RESEARCH Pattern 3) |
| Skill scripts | Remain under `scripts/*.mjs`; Playwright never a gallery dependency | Separation of concerns; ASVS: no probe libs in browser bundle |

## Stack Touched in Phase 1

- [x] Project scaffold (framework, build, lint, Tailwind v4 PostCSS)
- [x] Routing — `/`, `/c/[id]`, `/preview/[id]` (Route Handler)
- [x] Database — N/A; **filesystem** read of `library/index.json` + fixture HTML (real read path)
- [x] UI — at least one interactive nav element that routes to detail + loads iframe
- [x] Deployment — documented local full-stack run: `npm install && npm run next`

## Out of Scope (Deferred to Later Slices)

- Real extract / sync CLI pipelines (Phases 2–3)
- Replacing stub fixtures with extracted packages (Phase 3)
- Skill docs / post-clone Next wording hardening (Phase 4)
- Scoring, clone/recon CTAs, viewport toggles, Sandpack
- Running or extending Vite `demo/` as product path
- Full shadcn init / redesign of sidebar DNA
- Runtime parse of `components.md` in the Gallery app
- Playwright / cheerio as Next.js dependencies

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- Phase 2: Skill extract CLI writes taxonomy-typed closed packages into per-clone folders
- Phase 3: Sync promotes extracts into central `library/` + gallery browses real components across clones
- Phase 4: Document extract→sync workflow; lock post-clone / rebuild run path to Next.js
