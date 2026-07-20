# Product

## Register

product

## Users

Primary user is the repo owner (developer): browsing a local component Gallery while cloning sites via the skill CLI. Context is dense tool use — find a type, preview a fixture/extract, reuse pieces — not marketing discovery.

## Product Purpose

A display-only **Gallery** app (Next.js App Router at repo root `src/`) that ports the loved 21st.dev-style sidebar chrome (renamed Gallery), drives the full taxonomy from `components.md`, and isolates previews via `/preview/[id]` iframes. Success: full menu coverage, sidebar filter + ⌘K, sandboxed preview, no scores and no clone actions in the UI. Cloning and extraction stay in skill scripts.

## Brand Personality

Precise, dense, tool-like. Quiet confidence; interaction over decoration.

## Anti-references

- Purple SaaS gradients and generic “AI product” chrome
- Glassmorphism-by-default
- Bounce/elastic motion gimmicks
- Redesigning the sidebar away from the demo visual DNA
- Cream/sand “AI landing” backgrounds for this tool surface

## Design Principles

1. **Work before polish** — every control does a real job (filter, focus, navigate, preview).
2. **Density with clarity** — pack taxonomy; keep active/hover/focus obvious.
3. **Identity preservation** — keep the dark 21st-adjacent sidebar token set; rename to Gallery, don’t rebrand mid-port.
4. **Isolation for extracts** — gallery chrome and fixture/preview CSS never bleed into each other.
5. **Honest empty slots** — full taxonomy stays visible; stubs are fine until extract/sync fills real packages.

## Accessibility & Inclusion

Best-effort. Prefer keyboard focus for search (`/`), ⌘K/Ctrl+K command palette, visible focus rings, and `prefers-reduced-motion` alternatives. No formal WCAG target locked for v1.
