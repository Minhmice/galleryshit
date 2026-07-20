# Reverse-Engineering WebGL/Canvas Heavy Frontends

When recon flags a site as WebGL/Canvas/Three.js heavy (`window.THREE` present, multiple `<canvas>` elements, or `<script type="x-shader/*">`), use this playbook.

> This doc covers **how to read the rendering architecture**; for **evidence discipline during reverse engineering** (SOURCE/PARTIAL/GUESS grading, no-compensation, baseline-first gate) and **runtime capture fallback when source is unavailable** → see `effect-extraction.md`. Use both together.

## General Teardown Steps

1. **Get single-file source first**. Many demo sites are fully self-contained in one HTML file (GitHub raw / browser View Source)—don't jump to Playwright site capture yet.
2. **Count canvases, read SVG defs, grep shaders**: how many `<canvas>`? any `<filter>`? where are shader scripts?—these three decide the rendering architecture.
3. **Determine "what WebGL is computing"** (critical; decides whether to trust secondary analysis):
   - grep `texture2D` / `sampler2D` → sampling textures / framebuffers
   - grep `for` loops with `+= dS` / `map(` / `MAX_STEPS` → ray-marching (stepping)
   - grep `b*b` / discriminant / `sqrt(` + quadratic → **analytic intersection** (closed form; common for spheres/planes)
   - ⚠️ Don't assume ray-marching by intuition—refractive glass demos often use analytic sphere intersection.
4. **Find the GPU↔DOM bridge**: if the WebGL canvas isn't displayed directly but feeds `toDataURL` / `<feImage>` / `feDisplacementMap`, it's generating a **data map** (displacement/normal/depth) for other layers. That's a hallmark of advanced frontends—and the layer order secondary analysis most often gets wrong.
5. **Read physics/audio separately**: usually decoupled pure JS modules; can be verified independently.

## Advanced Patterns Worth Collecting

- **Displacement-map refracted DOM**: offscreen WebGL computes RG=displacement, B=auxiliary into a PNG; SVG `<feDisplacementMap scale=N>` uses it to warp real HTML. GPU-side and SVG-side `scale` must align. Enables liquid glass, magnifiers, ripples—any "lens over the webpage" effect where **the refracted content is live, interactive DOM**—something Three.js `MeshPhysicalMaterial(transmission)` cannot do (it only gives "glass ball appearance," not "refract the whole page").
- **One shader + mode uniform, multiple uses**: refraction/reflection/shadow/foreground share one fragment shader via `u_mode` branches. Saves code and compile time.
- **Auxiliary data at reduced resolution + skip frames when still**: displacement/reflection/shadow maps are visually insensitive to resolution → drop to 1/2, 1/4. Object stationary → stop rendering entirely (`settleFrames`). Standard performance pattern for heavy frontends.
- **Fullscreen big triangle instead of quad**: 3 vertices `[-1,-1, 3,-1, -1,3]` cover the screen; saves one diagonal.

## Clone Path Decisions

- **Can restore 1:1 + license allows** → take real source and change copy/colors/params (single-file native site, byte-preserving = most faithful).
- **Want approximate effect, don't care about fidelity** → find similar open-source template and swap content (e.g. awesome-threejs). But: **switching implementation often drops the site's signature mechanism** (e.g. this case's "refract real DOM")—confirm that mechanism is what the user wants.
- **Site-specific math (intersection formulas/magic numbers) must be rewritten on migration**: analytic "sphere" intersection becomes a different formula for other shapes (or then you need SDF/ray-marching); IOR, Fresnel coefficients, absorption tuning numbers need retuning when materials change.

## Verification (Hard Requirements)
Start local server → open in browser → capture console (no JS/WebGL compile errors) → screenshot compare to original.
Honestly record what you can't verify: e.g. Playwright synthetic PointerEvent `isTrusted=false` won't trigger drag hit logic—**document in NOTES; don't fake "drag succeeded."** For physics sites, "two loads produce different initial state" can indirectly prove the engine is running.
