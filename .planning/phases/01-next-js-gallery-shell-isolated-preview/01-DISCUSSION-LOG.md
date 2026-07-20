# Phase 1: Next.js Gallery Shell & Isolated Preview - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-18
**Phase:** 1-Next.js Gallery Shell & Isolated Preview
**Areas discussed:** App package location, Sidebar look, Preview delivery, Fixture library, Search UX

---

## App package location

| Option | Description | Selected |
|--------|-------------|----------|
| `gallery/` sibling package | New Next app under `gallery/` | |
| Replace `demo/` | Migrate Vite demo in place | |
| Repo root Next app | Normal Next at root | |
| Live on `src/` normal Nextjs | User freeform — root Next with `src/`, ignore demo as product | ✓ |

**User's choice:** Repo-root Next.js with normal `src/` layout; do not worry about / don’t use demo as the app.
**Notes:** Later clarified to still **port** the loved sidebar chrome from demo into Next.

---

## Sidebar look

| Option | Description | Selected |
|--------|-------------|----------|
| 21st-inspired rebuild | Dense menu from design ideas | |
| Clean custom | Simpler tree | |
| Keep demo sidebar + rename Gallery + data from components.md | User freeform | ✓ |

**User's choice:** Keep demo sidebar unchanged visually; rename to Gallery; menu content from `components.md` following the sidebar structure.
**Notes:** “dont change a shit i kinda love that sidebar”

---

## Preview delivery

| Option | Description | Selected |
|--------|-------------|----------|
| iframe srcdoc | Inject HTML into iframe | |
| Next route `/preview/[id]` | iframe src → Next document route | ✓ |
| Both | srcdoc + route | |
| You decide | | |

**User's choice:** 2 — Next preview route

---

## Fixture library

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal 6–8 | | |
| One per section | | |
| Dense sample 20+ | | |
| Full sidebar → write to components.md | User freeform | ✓ |

**User's choice:** Full sidebar content; write taxonomy into `components.md`; fixtures cover full menu (stubs OK).
**Notes:** `components.md` updated from `demo/src/data/categories.ts`.

---

## Search UX

| Option | Description | Selected |
|--------|-------------|----------|
| Sidebar search only | | |
| Sidebar search + ⌘K palette | | ✓ |
| You decide | | |

**User's choice:** 2 — Add ⌘K on top of sidebar search

---

## Claude's Discretion

- Exact App Router nesting under `src/app`
- Stub fixture styling
- Agents card keep/rename (no clone CTAs)

## Deferred Ideas

- Extract/sync (Phases 2–3)
- Real packages replacing stubs (Phase 3)
- Skill doc hardening (Phase 4)
