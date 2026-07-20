# Flagship Case · Glass Marbles (Real Architecture vs AI Fabrication)

Source https://chiuhans111.github.io/marbles/ · author Hans Chiu · single file 1067 lines · license **NONE**.
Full line-by-line teardown at `~/projects/website-clones/marbles-clone/TEARDOWN.md`; this is the skill digest.

## One-Sentence True Architecture

One fullscreen WebGL fragment shader uses **analytic intersection (quadratic `b*b-c`)** for ray–sphere hits, up to 4 refraction/reflection iterations, encodes optical results into a **displacement-map PNG** (RG=pixel displacement, B=Fresnel); an SVG `<filter>`'s `feDisplacementMap(scale=200)` uses that map to warp **real, live, interactive webpage DOM** (background blocks + headline text).

> The glass marble you drag is essentially a lens; behind the lens is this page's HTML. WebGL never touches DOM pixels—refraction is done by the SVG filter. Physics and audio are hand-written, zero libraries.

## Three Pillars (Real Implementation Highlights)

1. **WebGL optics**: analytic sphere intersection (not ray-marching); IOR N=1.3, 4 iterations; Fresnel `0.05+0.95*pow(1-cosθ,2.0)` (exponent 2, not Schlick's 5); 2 internal bubbles + parabolic colored core + Beer-Lambert volume absorption; **one shader reused via `u_mode`(0 refraction/1 reflection/2 foreground highlight/3 shadow)**; displacement encoding `DISPLACEMENT_SCALE=200` strictly aligned with SVG side.
2. **SVG filter compositing**: 4 canvases (1 main + 3 offscreen), offscreen maps `toDataURL` each frame into `<feImage>`. Real chain: shadow `feGaussianBlur(8)` → `feBlend multiply` onto DOM → refraction `feDisplacementMap` → reflection `feDisplacementMap` → `feGaussianBlur(2)` → reflection map B channel (Fresnel) through `feColorMatrix` as alpha mask → two-step `feComposite`. Refracted `SourceGraphic` is `#container` with `filter:url(#marble-filter)`.
3. **Physics**: hand-written, `mass=r³`, gravity 0.8, 3D elastic collision (restitution 0.8, solve only when close), ground restitution 0.55 + micro-bounce zeroing, quaternion rolling, drag lift `targetZ=200`; `settleFrames` stops rendering entirely when still.
4. **Audio**: Web Audio procedural synthesis (zero files), base freq `800+(60-r)*20` + 5 harmonics, volume scales with collision speed.

## ⚠️ Where the AI Analysis Doc Went Wrong (Counterexample—Remember These Pitfall Types)

That glass marbles site clone analysis document's **conceptual skeleton is mostly right** (8 steps, three-pillar direction correct), but **the attached "clone code blocks" are almost entirely fabricated**:

| Fabrication | Truth | Pitfall Type (General Warning) |
|---|---|---|
| ray-marching + SDF + `MAX_STEPS=100` + 6-step finite-diff normals | analytic intersection, normal `normalize(rp-center)` | **Don't assume refractive demos use ray-marching by intuition**—spheres have closed form; many demos use analytic methods, faster and exact |
| `sampler2D uBackground` sampling DOM as texture | shader doesn't read background; refraction via displacement map to SVG | **GPU↔DOM layer order reversed**—the core architectural idea is lost |
| `feBlend screen` + single displacement + `feComposite over` for shadow | dual displacement + Fresnel mask + multiply shadow | **Secondary analysis filter chains untrustworthy—verify node-by-node against real source** |
| `MARBLE_COUNT=5`, arrays sized 10 | hardcoded 2 | even constants guessed |
| screen-center NDC coords | top-left pixels + Y flip | coordinate conventions pure guesswork |

**Lesson**: AI-written "clone blueprints" = reference the conceptual skeleton; **don't copy code blocks line-for-line**—must verify against real source. That's the origin of this skill's top rule.
