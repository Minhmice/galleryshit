# Effect Extraction Evidence Discipline + Baseline Gate (WebGL/Canvas Reverse-Engineering Branch)

`reverse-engineering.md` covers "how to read rendering architecture"; this doc covers **how not to fool yourself when extracting effects**,
and fallback routes when real source is unavailable. Three pillars: **evidence grading → no-compensation → baseline-first gate**.

> Discipline pattern inspired by [lixiaolin94/skills · web-shader-extractor](https://github.com/lixiaolin94/skills) (that repo has no LICENSE,
> default all rights reserved—here we **borrow only the methodological concepts, fully rewritten in this skill's own words; no code or original text copied**).
> It shares the soul of web-clone's top rule "real source first," but upgrades "cite line numbers" into a systematic evidence regime.

## I. Evidence Grading (Tag Every Conclusion)

When writing TEARDOWN, tag every key fact in the rendering pipeline with a level; **default to the lowest level**:

| Tag | Meaning | Examples |
|---|---|---|
| `SOURCE` | Direct, target-bound hard evidence | Public real source lines, source-map recovered modules, runtime object dumps, captured shader/WGSL text, frame captures, network response bodies with hashes |
| `PARTIAL` | Handle for the next probe, not yet conclusive | Class/function/field names, minified bundle slices, framework objects, shader obtained but missing uniform/pass/input state |
| `GUESS` | Reconstructed value without direct evidence | Visual fitting, name inference, default values, hand-tuned magic numbers, any "looks right" behavioral reproduction |

- **Untagged = treat as GUESS.** Don't let unevidenced claims mix into "known."
- This institutionalizes the marbles lesson ("AI imagined analytic intersection as ray-marching"): **any GUESS-level implementation must be upgraded to SOURCE before copying.**

## II. no-compensation (Don't Mask Ignorance with Tuning)

> **Strictly forbidden** to tweak brightness / speed / position / noise so the picture "looks right" while hiding real errors in timing, color, FBO, resources, coordinate systems, or state models.

- A fitted constant makes output closer → **it's still GUESS**, and note "what evidence would upgrade it."
- Wiring facts (pass order, coordinate transforms, time units, input coupling) **don't become correct because the frame looks right**—must be traced to evidence independently.
- Matches web-clone's old rule: record what you can't verify; **don't fake "drag succeeded."**

## III. baseline-first Gate (Reproduce First, Refactor Later)

The easiest mistake when reverse-engineering effects is extracting while rewriting and beautifying—you end up unlike the original and can't say which step broke. Split into phases:

```
Locate render surface → Capture minimal truth → RAW REPLAY (minimal faithful repro) → ✅ BASELINE frame-by-frame match passes
                                                                                              ↓ only after pass
                                                                                        PROJECTIZE (editable project) → PACKAGE
```

- **RAW REPLAY**: use captured real draw calls / shaders / uniforms / vertex data to build the **smallest, most faithful** runnable reproduction—no optimization, no framework swap, no param changes.
- **BASELINE gate**: RAW REPLAY must visually match the original frame-by-frame (or multi-frame sample) to pass. **Don't enter refactor until this gate passes.**
- After the gate, PROJECTIZE: maintainable rewrite (raw WebGL / Three.js TSL / Babylon etc.), each part still tagged with evidence level.
- Final three states, labeled honestly: `DONE_BASELINE_VERIFIED` (reproduced and verified) / `DONE_PROJECTIZED` (engineered) / `DONE_BASELINE_WITH_GAPS` (reproduced with documented gaps).

## IV. When Real Source Is Unavailable—Runtime Capture Fallback

web-clone's first move is always "find real source on GitHub / source-map." But **effect sites are often sourceless, minified end-to-end**.
Don't fall back to "looks like it, write like it" (that's GUESS)—instead **capture runtime truth at the rendering boundary**:

- Intercept on WebGL/WebGPU context: actual draw calls, bound programs, compiled shader sources, uniform values, FBO/texture dimensions, blend/depth state.
- Tool directions: spector.js-style frame capture, patch `WebGLRenderingContext` prototype to log calls, `getShaderSource` for compiled shaders, preload script injecting hooks before page scripts.
- Captured data counts as `SOURCE`—it's the new "real source," fed into the baseline-first flow.

## V. When to Delegate to web-shader-extractor

If you have `web-shader-extractor` installed (`npx skills add lixiaolin94/skills`),
**delegate the effect portion directly in these cases; web-clone stays the entry point**:

- Site is WebGL/WebGPU/heavy Canvas effects, and GitHub + source-map find no real source;
- Need runtime frame capture, frame-by-frame compare, shader/uniform-level extraction;
- Want the full gated flow: "baseline repro first, then independent engineering."

Bring delegation outputs (minimal baseline repro + evidence pack) back into `~/projects/website-clones/<site-name>-clone/`,
complete NOTES/TEARDOWN per web-clone deliverables, and continue Step 5 verification + Step 6 replacement.

Not having it installed is fine: the discipline in sections I–IV stands on its own; web-shader-extractor just automates section IV's capture machinery.

## Integration with Existing Deliverables

- TEARDOWN.md section "A. Real Technical Teardown": add evidence tags (`SOURCE`/`PARTIAL`/`GUESS`) to each item.
- Section "B. Secondary Analysis Verification Table" already catches GUESS posing as SOURCE—same standard.
- Baseline repro artifacts should live in `<site-name>-clone/RECON/baseline/`, alongside original screenshots as "verified" proof.
