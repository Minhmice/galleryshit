# Complex-Site Clone Playbooks

For L4–L6 sites: turn "looks complex" into an executable path.

## L4 animation brand site

1. `recon-site.mjs` — capture three viewport screenshots, sections, video/canvas counts.
2. Record scroll-library signals: GSAP / Lenis / ScrollTrigger / Locomotive.
3. Split the page into five buckets: hero, scroll narrative, video mask, hover, transitions.
4. Prioritize rhythm and visual grammar; micro-interactions may be approximated, but mark diffs in `CLONE_REPORT.md`.
5. Score hero and key scroll positions with `visual-diff.mjs`.

## L5 WebGL / Canvas / Three.js

1. Find real source, source maps, or a public repo first; only then reverse the bundle.
2. `recon-site.mjs` — record canvas size, count, framework signals.
3. `sourcemap-hunt.mjs` — try to download source maps.
4. Split technical pillars: render, shaders, post FX, physics, interaction, audio, asset loading.
5. Don't blind-write complex shaders; ship a minimal runnable scene first, then add materials, lighting, post FX.
6. Interaction verification must use real browser actions or screenshot/video evidence — code review alone is not enough.

## L6 SaaS / ecommerce / auth systems

Default: clone the display layer and demo flows only. Do not promise real accounts, payments, orders, or permissions.

1. Confirm authorization and privacy boundaries for any auth-gated public pages.
2. `network-capture.mjs` — save XHR/fetch responses as fixtures.
3. Classify APIs: content, search/filter, user-state, transaction/write.
4. Content APIs can use local JSON fixtures; transaction/write APIs only mock success/failure.
5. Keep empty, loading, error, and permission-denied states — don't only ship the happy path.
6. `audit-clone.mjs` — scan external links, original brand residue, and tracking scripts.

## Multi-page / CMS / corporate sites

1. Capture sitemap, nav, footer, and main templates first.
2. Clone representative templates only: home, list, detail, search/filter, contact.
3. Generate repeated content from data files — don't hand-author every page.
4. Do not clone the CMS admin; if editing is needed, use local JSON/Markdown instead.

## Success criteria

- Original evidence complete: screenshots, recon JSON, network list, asset manifest.
- Clone runs locally; console/page errors are zero or clearly explained.
- `CLONE_REPORT.md` scores structure, visual, interaction, responsive, and functional boundaries.
- `CLONE_AUDIT.md` has no tracking scripts, original brand residue, or unexplained Japanese/external-link risks.
- Explicitly document boundaries for real backends, proprietary APIs, and copyrighted assets you cannot clone.
