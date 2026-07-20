#!/usr/bin/env node
/**
 * Phase 2 extract smoke — fixture hub offline extract acceptance.
 * No Gallery HTTP. Asserts typed COMPONENTS/ packages + closed EXT-02 shape +
 * EXT-03 needs-review honesty + library/ untouched.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const hub = path.join(root, "scripts", "fixtures", "extract-hub");
const libraryRoot = path.join(root, "library");
const extractCli = path.join(root, "scripts", "extract-components.mjs");
const catalogPath = path.join(root, "scripts", "lib", "taxonomy-catalog.json");
const taxonomyPath = path.join(root, "src", "data", "taxonomy.ts");
const metaLibPath = path.join(root, "scripts", "lib", "component-meta.mjs");

let failed = 0;

function pass(msg) {
  console.log(`PASS  ${msg}`);
}

function fail(msg) {
  console.error(`FAIL  ${msg}`);
  failed += 1;
}

function info(msg) {
  console.log(`INFO  ${msg}`);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function extractTaxonomyIds(src) {
  const ids = [];
  const re = /\bid:\s*["']([a-z0-9-]+)["']/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[1] === "marketing" || m[1] === "ui") continue;
    ids.push(m[1]);
  }
  return [...new Set(ids)];
}

function listLibrarySnapshot(dir) {
  if (!fs.existsSync(dir)) {
    return { count: 0, mtimes: {} };
  }
  const mtimes = {};
  let count = 0;
  function walk(current) {
    for (const ent of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, ent.name);
      if (ent.isDirectory()) {
        walk(full);
      } else {
        count += 1;
        mtimes[path.relative(libraryRoot, full)] = fs.statSync(full).mtimeMs;
      }
    }
  }
  walk(dir);
  return { count, mtimes };
}

function findTypedPackages(componentsRoot) {
  const found = [];
  const buckets = ["top", "marketing", "ui"];
  if (!fs.existsSync(componentsRoot)) return found;
  for (const bucket of buckets) {
    const bucketDir = path.join(componentsRoot, bucket);
    if (!fs.existsSync(bucketDir)) continue;
    for (const name of fs.readdirSync(bucketDir)) {
      const pkgDir = path.join(bucketDir, name);
      if (!fs.statSync(pkgDir).isDirectory()) continue;
      if (!/^[a-z0-9-]+--[a-z0-9-]+$/i.test(name)) continue;
      found.push({ bucket, name, dir: pkgDir });
    }
  }
  return found;
}

function findNeedsReviewPackages(componentsRoot) {
  const found = [];
  const reviewRoot = path.join(componentsRoot, "needs-review");
  if (!fs.existsSync(reviewRoot)) return found;
  for (const name of fs.readdirSync(reviewRoot)) {
    const pkgDir = path.join(reviewRoot, name);
    if (!fs.statSync(pkgDir).isDirectory()) continue;
    if (!fs.existsSync(path.join(pkgDir, "meta.json"))) continue;
    found.push({ bucket: "needs-review", name, dir: pkgDir });
  }
  return found;
}

function scoreishKeys(obj, prefix = "") {
  const bad = [];
  if (obj == null || typeof obj !== "object") return bad;
  for (const [k, v] of Object.entries(obj)) {
    const pathKey = prefix ? `${prefix}.${k}` : k;
    if (/score|audit|rating/i.test(k)) bad.push(pathKey);
    if (v && typeof v === "object" && !Array.isArray(v)) {
      bad.push(...scoreishKeys(v, pathKey));
    }
  }
  return bad;
}

// --- fixture hub present ---
const fixtureHtml = path.join(hub, "site", "index.html");
if (fs.existsSync(fixtureHtml)) {
  pass("fixture hub site/index.html exists");
} else {
  fail("fixture hub site/index.html missing");
}
const fixtureAsset = path.join(hub, "site", "assets", "sample.png");
if (fs.existsSync(fixtureAsset)) {
  pass("fixture hub site/assets/sample.png exists");
} else {
  fail("fixture hub site/assets/sample.png missing");
}
const fixtureHtmlSrc = fs.existsSync(fixtureHtml)
  ? fs.readFileSync(fixtureHtml, "utf8")
  : "";
if (
  /src=["']\/assets\/sample\.png["']|src=["']assets\/sample\.png["']/.test(
    fixtureHtmlSrc,
  )
) {
  pass("fixture HTML references local sample.png");
} else {
  fail("fixture HTML must reference /assets/sample.png or assets/sample.png");
}
if (
  /id=["']ambiguous-mashup["']/.test(fixtureHtmlSrc) &&
  /card-button-nav-mashup|data-extract=["']ambiguous["']/.test(fixtureHtmlSrc)
) {
  pass("fixture HTML includes intentional ambiguous mashup region");
} else {
  fail(
    "fixture HTML must include #ambiguous-mashup composite region (card+button+nav soup)",
  );
}
const reconDir = path.join(hub, "RECON");
if (fs.existsSync(reconDir)) {
  pass("fixture hub RECON/ exists");
} else {
  fail("fixture hub RECON/ missing");
}

// --- root package.json bans (reuse gallery ban logic) ---
const pkgPath = path.join(root, "package.json");
if (!fs.existsSync(pkgPath)) {
  fail("package.json missing at repo root");
} else {
  const pkg = readJson(pkgPath);
  const scripts = pkg.scripts ?? {};
  if (scripts["smoke:extract"] === "node scripts/smoke-extract.mjs") {
    pass('scripts["smoke:extract"] registered');
  } else {
    fail('package.json must register "smoke:extract": "node scripts/smoke-extract.mjs"');
  }
  const depKeys = {
    ...(pkg.dependencies ?? {}),
    ...(pkg.devDependencies ?? {}),
  };
  for (const banned of ["playwright", "cheerio"]) {
    if (Object.prototype.hasOwnProperty.call(depKeys, banned)) {
      fail(`package.json must not depend on ${banned}`);
    } else {
      pass(`no ${banned} dependency`);
    }
  }
}

// --- catalog / taxonomy parity (when catalog exists) ---
if (fs.existsSync(catalogPath) && fs.existsSync(taxonomyPath)) {
  const catalog = readJson(catalogPath);
  const tsIds = extractTaxonomyIds(fs.readFileSync(taxonomyPath, "utf8"));
  const catalogIds = catalog.ids ?? [];
  if (catalogIds.length === 81) {
    pass(`taxonomy-catalog.json ids.length === 81`);
  } else {
    fail(`taxonomy-catalog.json ids.length === ${catalogIds.length} (expected 81)`);
  }
  const catSet = new Set(catalogIds);
  const tsSet = new Set(tsIds);
  const missing = tsIds.filter((id) => !catSet.has(id));
  const extra = catalogIds.filter((id) => !tsSet.has(id));
  if (missing.length === 0 && extra.length === 0 && tsIds.length === 81) {
    pass("taxonomy-catalog.json set-equals taxonomy.ts ids");
  } else {
    fail(
      `catalog/taxonomy set mismatch (missing=${missing.length}, extra=${extra.length}, ts=${tsIds.length})`,
    );
  }
} else {
  info("taxonomy-catalog.json not present yet — skipping parity assert");
}

// --- library snapshot before extract ---
const beforeLib = listLibrarySnapshot(libraryRoot);
info(`library/ before: ${beforeLib.count} files`);

// --- run extract CLI ---
let extractStdout = "";
if (!fs.existsSync(extractCli)) {
  fail(`extract CLI missing: ${path.relative(root, extractCli)}`);
} else {
  info(`spawning extract against ${path.relative(root, hub)}`);
  const result = spawnSync(process.execPath, [extractCli, hub], {
    cwd: root,
    encoding: "utf8",
    env: process.env,
  });
  extractStdout = `${result.stdout || ""}${result.stderr || ""}`;
  if (result.status === 0) {
    pass("extract-components.mjs exited 0");
  } else {
    fail(
      `extract-components.mjs exit ${result.status}${result.stderr ? `: ${result.stderr.trim().slice(0, 200)}` : ""}`,
    );
  }
  if (result.stdout) {
    for (const line of result.stdout.split(/\r?\n/).filter(Boolean).slice(0, 20)) {
      info(`extract: ${line}`);
    }
  }
}

// --- typed package tree ---
const componentsRoot = path.join(hub, "COMPONENTS");
const typed = findTypedPackages(componentsRoot);
if (typed.length >= 1) {
  pass(`typed packages found: ${typed.length}`);
} else {
  fail("expected ≥1 typed package under COMPONENTS/{top|marketing|ui}/<taxonomyId>--<slug>/");
}

// --- catalog ids for invented-id / needs-review checks ---
const catalogIds = fs.existsSync(catalogPath)
  ? new Set(readJson(catalogPath).ids ?? [])
  : new Set();

// --- EXT-03 needs-review packages ---
const needsReview = findNeedsReviewPackages(componentsRoot);
if (needsReview.length >= 1) {
  pass(`needs-review packages found: ${needsReview.length}`);
} else {
  fail("expected ≥1 package under COMPONENTS/needs-review/*/");
}

let mashupInNeedsReview = false;
let mashupForceFitTyped = false;

for (const pkg of typed) {
  const taxonomyId = pkg.name.split("--")[0];
  if (catalogIds.size > 0 && !catalogIds.has(taxonomyId)) {
    fail(
      `typed package ${pkg.bucket}/${pkg.name} uses invented taxonomyId "${taxonomyId}" not in catalog`,
    );
  }
  const preview = fs.existsSync(path.join(pkg.dir, "preview.html"))
    ? fs.readFileSync(path.join(pkg.dir, "preview.html"), "utf8")
    : "";
  if (
    /id=["']ambiguous-mashup["']|card-button-nav-mashup|Intentionally ambiguous composite/.test(
      preview,
    )
  ) {
    mashupForceFitTyped = true;
    fail(
      `ambiguous mashup force-fit into typed package ${pkg.bucket}/${pkg.name} — must be needs-review`,
    );
  }
}

for (const pkg of needsReview) {
  const required = ["meta.json", "preview.html", "styles.css"];
  const missing = required.filter((f) => !fs.existsSync(path.join(pkg.dir, f)));
  if (missing.length === 0) {
    pass(`needs-review/${pkg.name} has meta.json + preview.html + styles.css`);
  } else {
    fail(`needs-review/${pkg.name} missing: ${missing.join(", ")}`);
  }

  const metaFile = path.join(pkg.dir, "meta.json");
  if (!fs.existsSync(metaFile)) continue;
  try {
    const meta = readJson(metaFile);
    if (meta.taxonomyId === null) {
      pass(`needs-review/${pkg.name} taxonomyId === null`);
    } else {
      fail(
        `needs-review/${pkg.name} taxonomyId === ${JSON.stringify(meta.taxonomyId)} (expected null)`,
      );
    }
    if (meta.category === "needs-review") {
      pass(`needs-review/${pkg.name} category === needs-review`);
    } else {
      fail(`needs-review/${pkg.name} category === ${meta.category}`);
    }
    if (meta.type === "untyped") {
      pass(`needs-review/${pkg.name} type === untyped`);
    } else {
      fail(`needs-review/${pkg.name} type === ${meta.type}`);
    }
    if (typeof meta.notes === "string" && meta.notes.trim().length > 0) {
      pass(`needs-review/${pkg.name} notes non-empty`);
    } else {
      fail(`needs-review/${pkg.name} notes must be non-empty explaining ambiguity`);
    }
    const scoreKeys = scoreishKeys(meta);
    if (scoreKeys.length === 0) {
      pass(`needs-review/${pkg.name} meta has no score/audit/rating keys`);
    } else {
      fail(`needs-review/${pkg.name} forbidden keys: ${scoreKeys.join(", ")}`);
    }
  } catch (err) {
    fail(`needs-review/${pkg.name} meta.json invalid: ${err.message}`);
  }

  const preview = fs.existsSync(path.join(pkg.dir, "preview.html"))
    ? fs.readFileSync(path.join(pkg.dir, "preview.html"), "utf8")
    : "";
  if (
    /id=["']ambiguous-mashup["']|card-button-nav-mashup|Intentionally ambiguous composite/.test(
      preview,
    ) ||
    pkg.name === "ambiguous-mashup"
  ) {
    mashupInNeedsReview = true;
  }

  if (/extract-needs-review-placard|Needs review/.test(preview)) {
    pass(`needs-review/${pkg.name} preview has Needs review placard`);
  } else {
    fail(`needs-review/${pkg.name} preview.html must include amber Needs review placard`);
  }
  const styles = fs.existsSync(path.join(pkg.dir, "styles.css"))
    ? fs.readFileSync(path.join(pkg.dir, "styles.css"), "utf8")
    : "";
  if (
    /extract-needs-review-placard/.test(styles) &&
    /oklch\(0\.75 0\.12 75\)/.test(styles)
  ) {
    pass(`needs-review/${pkg.name} styles include extract-owned amber placard CSS`);
  } else {
    fail(`needs-review/${pkg.name} styles.css must include extract-owned amber placard rules`);
  }
}

if (mashupInNeedsReview && !mashupForceFitTyped) {
  pass("ambiguous mashup landed under COMPONENTS/needs-review/ (not force-fit)");
} else if (!mashupInNeedsReview) {
  fail(
    "ambiguous #ambiguous-mashup region must produce a needs-review package (not missing, not typed)",
  );
}

// --- EXT-02 closed package + Zod ---
let safeParseMeta = null;
if (fs.existsSync(metaLibPath)) {
  try {
    const mod = await import(pathToFileURL(metaLibPath).href);
    safeParseMeta = mod.safeParseMeta;
    if (typeof safeParseMeta === "function") {
      pass("component-meta.mjs exports safeParseMeta");
    } else {
      fail("component-meta.mjs missing safeParseMeta export");
    }
  } catch (err) {
    fail(`failed to import component-meta.mjs: ${err.message}`);
  }
} else {
  fail("scripts/lib/component-meta.mjs missing");
}

const allPackages = [...typed, ...needsReview];
for (const pkg of allPackages) {
  const required = ["meta.json", "preview.html", "styles.css"];
  const missing = required.filter((f) => !fs.existsSync(path.join(pkg.dir, f)));
  if (missing.length === 0) {
    pass(`${pkg.bucket}/${pkg.name} has meta.json + preview.html + styles.css`);
  } else {
    fail(`${pkg.bucket}/${pkg.name} missing: ${missing.join(", ")}`);
  }

  const metaFile = path.join(pkg.dir, "meta.json");
  if (fs.existsSync(metaFile)) {
    try {
      const meta = readJson(metaFile);
      if (meta.schemaVersion === 1) {
        pass(`${pkg.name} meta.schemaVersion === 1`);
      } else {
        fail(`${pkg.name} meta.schemaVersion === ${meta.schemaVersion} (expected 1)`);
      }
      const scoreKeys = scoreishKeys(meta);
      if (scoreKeys.length === 0) {
        pass(`${pkg.name} meta has no score/audit/rating keys`);
      } else {
        fail(`${pkg.name} meta has forbidden keys: ${scoreKeys.join(", ")}`);
      }
      if (safeParseMeta) {
        const parsed = safeParseMeta(meta);
        if (parsed.success) {
          pass(`${pkg.name} safeParseMeta ok`);
        } else {
          fail(
            `${pkg.name} safeParseMeta failed: ${parsed.error?.issues?.[0]?.message || parsed.error}`,
          );
        }
      }
      if (pkg.bucket === "needs-review") {
        if (meta.taxonomyId !== null) {
          fail(`${pkg.name} needs-review meta.taxonomyId must be null`);
        }
      } else if (meta.taxonomyId && typeof meta.taxonomyId === "string") {
        pass(`${pkg.name} meta.taxonomyId=${meta.taxonomyId}`);
      } else {
        fail(`${pkg.name} meta.json missing taxonomyId string`);
      }
    } catch (err) {
      fail(`${pkg.name} meta.json not valid JSON: ${err.message}`);
    }
  }

  const preview = fs.existsSync(path.join(pkg.dir, "preview.html"))
    ? fs.readFileSync(path.join(pkg.dir, "preview.html"), "utf8")
    : "";
  if (/href=["']\.\/styles\.css["']/.test(preview)) {
    pass(`${pkg.name} preview.html links ./styles.css`);
  } else {
    fail(`${pkg.name} preview.html must link ./styles.css`);
  }
}

// --- rewritten fixture asset ---
let assetRewriteOk = false;
for (const pkg of typed) {
  const preview = fs.existsSync(path.join(pkg.dir, "preview.html"))
    ? fs.readFileSync(path.join(pkg.dir, "preview.html"), "utf8")
    : "";
  const styles = fs.existsSync(path.join(pkg.dir, "styles.css"))
    ? fs.readFileSync(path.join(pkg.dir, "styles.css"), "utf8")
    : "";
  const refsAssets =
    /(?:src|href)=["']\.\/assets\/[^"']+["']|url\(\s*['"]?\.\/assets\//.test(
      `${preview}\n${styles}`,
    );
  if (!refsAssets) continue;
  const assetsDir = path.join(pkg.dir, "assets");
  if (!fs.existsSync(assetsDir)) {
    fail(`${pkg.name} references ./assets/ but assets/ dir missing`);
    continue;
  }
  const files = fs.readdirSync(assetsDir).filter((n) => {
    const p = path.join(assetsDir, n);
    return fs.statSync(p).isFile();
  });
  if (files.length === 0) {
    fail(`${pkg.name} assets/ dir is empty`);
    continue;
  }
  const hasPng = files.some((f) => /\.png$/i.test(f) || /sample/i.test(f));
  if (hasPng || files.length >= 1) {
    pass(
      `${pkg.name} rewrote local asset → ./assets/ (${files.join(", ")})`,
    );
    assetRewriteOk = true;
    break;
  }
}
if (!assetRewriteOk) {
  fail(
    "expected at least one typed package to rewrite fixture sample.png to ./assets/ with file present",
  );
}

// --- hub manifest.json ---
const manifestPath = path.join(componentsRoot, "manifest.json");
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = readJson(manifestPath);
    if (manifest.schemaVersion === 1) {
      pass("COMPONENTS/manifest.json schemaVersion === 1");
    } else {
      fail(
        `COMPONENTS/manifest.json schemaVersion === ${manifest.schemaVersion} (expected 1)`,
      );
    }
    const items = Array.isArray(manifest.items) ? manifest.items : null;
    if (!items) {
      fail("COMPONENTS/manifest.json missing items[]");
    } else {
      const reviewItems = items.filter(
        (it) => it.category === "needs-review" || it.taxonomyId === null,
      );
      if (reviewItems.length >= 1) {
        pass(
          `COMPONENTS/manifest.json lists ${reviewItems.length} needs-review item(s) with taxonomyId null`,
        );
      } else {
        fail("COMPONENTS/manifest.json must list needs-review items (taxonomyId null)");
      }
      if (items.length === typed.length) {
        pass(
          `COMPONENTS/manifest.json items.length === ${typed.length} (typed packages)`,
        );
      } else {
        // Manifest may include needs-review; count package dirs instead
        let pkgDirs = 0;
        function countPkgs(dir) {
          if (!fs.existsSync(dir)) return;
          for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, ent.name);
            if (!ent.isDirectory()) continue;
            if (fs.existsSync(path.join(full, "meta.json"))) pkgDirs += 1;
            else countPkgs(full);
          }
        }
        countPkgs(componentsRoot);
        if (items.length === pkgDirs) {
          pass(
            `COMPONENTS/manifest.json items.length === ${pkgDirs} written packages`,
          );
        } else {
          fail(
            `COMPONENTS/manifest.json items.length=${items.length} ≠ packages=${pkgDirs} (typed=${typed.length})`,
          );
        }
      }
    }
  } catch (err) {
    fail(`COMPONENTS/manifest.json invalid: ${err.message}`);
  }
} else {
  fail("COMPONENTS/manifest.json missing");
}

// --- library untouched ---
const afterLib = listLibrarySnapshot(libraryRoot);
if (beforeLib.count === afterLib.count) {
  pass("library/ file count unchanged across extract");
} else {
  fail(
    `library/ file count changed (${beforeLib.count} → ${afterLib.count}) — extract must never write library/`,
  );
}
const mtimeChanged = Object.keys(beforeLib.mtimes).filter(
  (rel) => beforeLib.mtimes[rel] !== afterLib.mtimes[rel],
);
if (mtimeChanged.length === 0) {
  pass("library/ mtimes unchanged across extract");
} else {
  fail(`library/ mtimes changed for: ${mtimeChanged.slice(0, 5).join(", ")}`);
}

if (failed > 0) {
  console.error(`FAIL  smoke-extract: ${failed} assertion(s) failed`);
  process.exit(1);
}
console.log("PASS  smoke-extract: all assertions passed");
process.exit(0);
