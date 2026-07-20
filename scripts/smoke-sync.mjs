#!/usr/bin/env node
/**
 * Phase 3 sync smoke — promote extract-hub into library/ + merged index.
 * Asserts SYN-01 first promote, SYN-02 re-sync/orphan purge, fixture preservation.
 * Default CI is disk-only; optional NEXT_SMOKE_URL enables HTTP preview checks.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const hub = path.join(root, "scripts", "fixtures", "extract-hub");
const libraryRoot = path.join(root, "library");
const indexPath = path.join(libraryRoot, "index.json");
const itemsRoot = path.join(libraryRoot, "items");
const syncCli = path.join(root, "scripts", "sync-library.mjs");
const extractCli = path.join(root, "scripts", "extract-components.mjs");
const fixtureGen = path.join(root, "scripts", "generate-gallery-fixtures.mjs");
const manifestPath = path.join(hub, "COMPONENTS", "manifest.json");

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

function fixtureIds(entries) {
  return entries
    .filter((e) => e.source === "fixture" || (!e.source && e.path?.includes("/fixtures/")))
    .map((e) => e.id);
}

function runSync(hubPath, label = "sync") {
  const result = spawnSync(process.execPath, [syncCli, hubPath], {
    cwd: root,
    encoding: "utf8",
    env: process.env,
  });
  const stdout = `${result.stdout || ""}${result.stderr || ""}`;
  if (result.status === 0) {
    pass(`${label}: sync-library.mjs exited 0`);
  } else {
    fail(
      `${label}: sync-library.mjs exit ${result.status}${
        result.stderr ? `: ${result.stderr.trim().slice(0, 200)}` : ""
      }`,
    );
  }
  return { result, stdout };
}

function uniqueIds(entries) {
  const ids = entries.map((e) => e.id);
  return new Set(ids).size === ids.length;
}

function copyHubToTemp(srcHub) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "smoke-sync-hub-"));
  const dest = path.join(tmpRoot, "extract-hub");
  fs.cpSync(srcHub, dest, { recursive: true });
  return { tmpRoot, dest };
}

// --- root package.json smoke + banned deps ---
const pkgPath = path.join(root, "package.json");
if (!fs.existsSync(pkgPath)) {
  fail("package.json missing at repo root");
} else {
  const pkg = readJson(pkgPath);
  const scripts = pkg.scripts ?? {};
  if (scripts["smoke:sync"] === "node scripts/smoke-sync.mjs") {
    pass('scripts["smoke:sync"] registered');
  } else {
    fail('package.json must register "smoke:sync": "node scripts/smoke-sync.mjs"');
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

// --- hub COMPONENTS present (run extract if missing) ---
if (!fs.existsSync(manifestPath)) {
  info("extract-hub COMPONENTS/manifest.json missing — running extract");
  const extractResult = spawnSync(process.execPath, [extractCli, hub], {
    cwd: root,
    encoding: "utf8",
    env: process.env,
  });
  if (extractResult.status !== 0) {
    fail(
      `extract-components.mjs exit ${extractResult.status}${
        extractResult.stderr
          ? `: ${extractResult.stderr.trim().slice(0, 200)}`
          : ""
      }`,
    );
  }
}

if (fs.existsSync(manifestPath)) {
  pass("extract-hub COMPONENTS/manifest.json present");
} else {
  fail("extract-hub COMPONENTS/manifest.json missing after extract attempt");
}

let manifest = null;
if (fs.existsSync(manifestPath)) {
  try {
    manifest = readJson(manifestPath);
    if (Array.isArray(manifest.items) && manifest.items.length >= 1) {
      pass(`hub manifest items: ${manifest.items.length}`);
    } else {
      fail("hub manifest.items[] empty or missing");
    }
  } catch (err) {
    fail(`hub manifest invalid: ${err.message}`);
  }
}

// --- snapshot fixtures before sync ---
if (!fs.existsSync(indexPath)) {
  fail("library/index.json missing — run generate-gallery-fixtures first");
}

let preFixtureIds = [];
if (fs.existsSync(indexPath)) {
  const preIndex = readJson(indexPath);
  preFixtureIds = fixtureIds(preIndex.entries ?? []);
  if (preFixtureIds.length >= 81) {
    pass(`pre-sync fixture entries: ${preFixtureIds.length}`);
  } else {
    fail(`pre-sync fixture entries ${preFixtureIds.length} (expected ≥81)`);
  }
}

// --- run sync CLI ---
let syncStdout = "";
if (!fs.existsSync(syncCli)) {
  fail(`sync CLI missing: ${path.relative(root, syncCli)}`);
} else {
  info(`spawning sync against ${path.relative(root, hub)}`);
  const first = runSync(hub, "first-sync");
  syncStdout = first.stdout;
  if (first.result.stdout) {
    for (const line of first.result.stdout.split(/\r?\n/).filter(Boolean).slice(0, 25)) {
      info(`sync: ${line}`);
    }
  }
}

const cloneSlug = manifest?.cloneSlug || "extract-hub";
const hubItems = Array.isArray(manifest?.items) ? manifest.items : [];
const compositeIds = hubItems.map((item) => `${cloneSlug}--${item.id}`);

// --- promoted packages on disk ---
for (const item of hubItems) {
  const compositeId = `${cloneSlug}--${item.id}`;
  const preview = path.join(itemsRoot, compositeId, "preview.html");
  if (fs.existsSync(preview)) {
    pass(`library/items/${compositeId}/preview.html`);
  } else {
    fail(`missing library/items/${compositeId}/preview.html`);
  }
}

// --- index: extracts + fixtures preserved ---
if (fs.existsSync(indexPath)) {
  const index = readJson(indexPath);
  const entries = Array.isArray(index.entries) ? index.entries : [];
  const byId = new Map(entries.map((e) => [e.id, e]));

  for (const item of hubItems) {
    const compositeId = `${cloneSlug}--${item.id}`;
    const entry = byId.get(compositeId);
    if (!entry) {
      fail(`index missing extract entry ${compositeId}`);
      continue;
    }
    if (entry.source === "extract") {
      pass(`${compositeId} source=extract`);
    } else {
      fail(`${compositeId} source=${entry.source} (expected extract)`);
    }
    if (entry.cloneSlug === cloneSlug) {
      pass(`${compositeId} cloneSlug=${cloneSlug}`);
    } else {
      fail(`${compositeId} cloneSlug=${entry.cloneSlug} (expected ${cloneSlug})`);
    }
    if (item.taxonomyId === null) {
      if (entry.taxonomyId == null) {
        pass(`${compositeId} taxonomyId null (needs-review)`);
      } else {
        fail(`${compositeId} taxonomyId=${entry.taxonomyId} (expected null)`);
      }
    }
  }

  const postFixtureIds = fixtureIds(entries);
  const missingFixtures = preFixtureIds.filter((id) => !postFixtureIds.includes(id));
  if (missingFixtures.length === 0 && postFixtureIds.length >= 81) {
    pass(`all pre-sync fixtures preserved (${postFixtureIds.length})`);
  } else {
    fail(
      `fixtures not preserved (missing=${missingFixtures.length}, post=${postFixtureIds.length})`,
    );
  }
} else {
  fail("library/index.json missing after sync");
}

// --- SYN-02: idempotent re-sync (D-10) ---
if (fs.existsSync(syncCli) && hubItems.length > 0) {
  info("SYN-02: second sync for idempotent replace-by-id");
  const second = runSync(hub, "second-sync");
  syncStdout = second.stdout;
  if (second.result.stdout?.includes("↻")) {
    pass("second sync stdout includes ↻ (replace)");
  } else {
    fail("second sync stdout missing ↻ replace marker");
  }

  if (fs.existsSync(indexPath)) {
    const afterResync = readJson(indexPath);
    const entries = Array.isArray(afterResync.entries) ? afterResync.entries : [];
    if (uniqueIds(entries)) {
      pass("index.entries has unique ids after second sync");
    } else {
      fail("duplicate id strings in index.entries after second sync");
    }

    const extractRows = entries.filter(
      (e) => e.source === "extract" && e.cloneSlug === cloneSlug,
    );
    const extractIdList = extractRows.map((e) => e.id);
    const expectedSet = new Set(compositeIds);
    const actualSet = new Set(extractIdList);
    let compositesOk = true;
    for (const id of expectedSet) {
      if (!actualSet.has(id)) {
        fail(`re-sync missing composite ${id}`);
        compositesOk = false;
      }
      if (!fs.existsSync(path.join(itemsRoot, id, "preview.html"))) {
        fail(`re-sync missing package dir ${id}`);
        compositesOk = false;
      }
    }
    if (extractIdList.length !== expectedSet.size) {
      fail(
        `re-sync extract count ${extractIdList.length} !== hub composites ${expectedSet.size}`,
      );
      compositesOk = false;
    }
    if (compositesOk) {
      pass(`re-sync kept ${expectedSet.size} unique composites + package dirs`);
    }

    const needsReviewStill = extractRows.filter((e) => e.taxonomyId == null);
    if (needsReviewStill.length >= 1) {
      pass(`needs-review extracts still present (${needsReviewStill.length})`);
    } else {
      fail("needs-review extracts missing after re-sync");
    }
  }
}

// --- SYN-02: orphan purge via temp hub copy (D-11) ---
let otherCloneId = null;
if (fs.existsSync(syncCli) && hubItems.length >= 2) {
  info("SYN-02: orphan purge via temp hub copy");
  const { tmpRoot, dest: tempHub } = copyHubToTemp(hub);
  try {
    // Plant a foreign-clone extract that purge must not touch
    otherCloneId = "other-clone--button--keep";
    const otherDir = path.join(itemsRoot, otherCloneId);
    fs.mkdirSync(otherDir, { recursive: true });
    fs.writeFileSync(
      path.join(otherDir, "preview.html"),
      "<!doctype html><title>other</title>",
      "utf8",
    );
    const indexForOther = readJson(indexPath);
    indexForOther.entries = Array.isArray(indexForOther.entries)
      ? indexForOther.entries
      : [];
    indexForOther.entries.push({
      id: otherCloneId,
      label: "Other keep",
      taxonomy: "ui",
      taxonomyId: "button",
      source: "extract",
      cloneSlug: "other-clone",
      path: `library/items/${otherCloneId}/preview.html`,
    });
    fs.writeFileSync(indexPath, `${JSON.stringify(indexForOther, null, 2)}\n`, "utf8");

    const tempManifestPath = path.join(tempHub, "COMPONENTS", "manifest.json");
    const tempManifest = readJson(tempManifestPath);
    const removeItem =
      tempManifest.items.find((i) => i.taxonomyId != null) || tempManifest.items[0];
    const orphanId = `${cloneSlug}--${removeItem.id}`;
    const removePkgAbs = path.join(tempHub, "COMPONENTS", removeItem.path);

    tempManifest.items = tempManifest.items.filter((i) => i.id !== removeItem.id);
    fs.writeFileSync(
      tempManifestPath,
      `${JSON.stringify(tempManifest, null, 2)}\n`,
      "utf8",
    );
    fs.rmSync(removePkgAbs, { recursive: true, force: true });

    info(`removed hub package ${removeItem.id} from temp hub; expecting orphan ${orphanId}`);
    const orphanSync = runSync(tempHub, "orphan-sync");
    if (
      orphanSync.result.stdout?.includes("✗ removed orphan") ||
      orphanSync.result.stdout?.includes(orphanId)
    ) {
      pass("orphan sync stdout mentions orphan removal");
    } else {
      fail("orphan sync stdout missing ✗ removed orphan");
    }

    if (fs.existsSync(indexPath)) {
      const afterOrphan = readJson(indexPath);
      const entries = Array.isArray(afterOrphan.entries) ? afterOrphan.entries : [];
      const byId = new Map(entries.map((e) => [e.id, e]));

      if (!byId.has(orphanId) && !fs.existsSync(path.join(itemsRoot, orphanId))) {
        pass(`orphan ${orphanId} purged from index + disk`);
      } else {
        fail(`orphan ${orphanId} still present (index=${byId.has(orphanId)})`);
      }

      const fixturesAfter = fixtureIds(entries);
      const missingFixtures = preFixtureIds.filter((id) => !fixturesAfter.includes(id));
      if (missingFixtures.length === 0 && fixturesAfter.length >= 81) {
        pass("orphan purge left fixtures untouched");
      } else {
        fail(`orphan purge touched fixtures (missing=${missingFixtures.length})`);
      }

      if (byId.has(otherCloneId) && fs.existsSync(path.join(itemsRoot, otherCloneId))) {
        pass(`other clone extract ${otherCloneId} untouched by purge`);
      } else {
        fail(`other clone extract ${otherCloneId} was purged`);
      }

      const stillNeedsReview = entries.filter(
        (e) =>
          e.source === "extract" &&
          e.cloneSlug === cloneSlug &&
          e.taxonomyId == null,
      );
      const expectedNeedsReview = tempManifest.items.filter((i) => i.taxonomyId == null);
      if (stillNeedsReview.length === expectedNeedsReview.length) {
        pass(
          `needs-review still present when in manifest (${stillNeedsReview.length})`,
        );
      } else {
        fail(
          `needs-review count ${stillNeedsReview.length} !== manifest ${expectedNeedsReview.length}`,
        );
      }
    }

    // Restore full hub promote so later tests / workspace match committed fixture hub
    info("re-syncing full extract-hub after orphan scenario");
    runSync(hub, "restore-sync");
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    if (otherCloneId) {
      fs.rmSync(path.join(itemsRoot, otherCloneId), { recursive: true, force: true });
      if (fs.existsSync(indexPath)) {
        const cleaned = readJson(indexPath);
        cleaned.entries = (cleaned.entries || []).filter((e) => e.id !== otherCloneId);
        fs.writeFileSync(indexPath, `${JSON.stringify(cleaned, null, 2)}\n`, "utf8");
      }
    }
  }
}

// --- fixture regen must not wipe extracts (D-05) ---
const extractIdsBeforeRegen = hubItems.map((item) => `${cloneSlug}--${item.id}`);
info("running generate-gallery-fixtures.mjs after sync");
const genResult = spawnSync(process.execPath, [fixtureGen], {
  cwd: root,
  encoding: "utf8",
  env: process.env,
});
if (genResult.status === 0) {
  pass("generate-gallery-fixtures.mjs exited 0");
} else {
  fail(
    `generate-gallery-fixtures.mjs exit ${genResult.status}${
      genResult.stderr ? `: ${genResult.stderr.trim().slice(0, 200)}` : ""
    }`,
  );
}

if (fs.existsSync(indexPath)) {
  const afterGen = readJson(indexPath);
  const afterEntries = Array.isArray(afterGen.entries) ? afterGen.entries : [];
  const afterById = new Map(afterEntries.map((e) => [e.id, e]));
  let extractsOk = true;
  for (const id of extractIdsBeforeRegen) {
    const entry = afterById.get(id);
    if (!entry || entry.source !== "extract") {
      fail(`fixture regen dropped extract entry ${id}`);
      extractsOk = false;
    }
    const preview = path.join(itemsRoot, id, "preview.html");
    if (!fs.existsSync(preview)) {
      fail(`fixture regen deleted library/items/${id}/`);
      extractsOk = false;
    }
  }
  if (extractsOk && extractIdsBeforeRegen.length > 0) {
    pass("fixture regen preserved extract entries + library/items/");
  }
}

// --- D-13/D-14: entry.path on disk + preview Route Handler contract ---
info("D-13/D-14: entry.path disk + route handler checks");
if (fs.existsSync(indexPath)) {
  const index = readJson(indexPath);
  const entries = Array.isArray(index.entries) ? index.entries : [];
  const extracts = entries.filter(
    (e) => e.source === "extract" && e.cloneSlug === cloneSlug,
  );
  let pathOk = true;
  let stylesSample = null;
  for (const entry of extracts) {
    if (!entry.path || typeof entry.path !== "string") {
      fail(`${entry.id} missing entry.path`);
      pathOk = false;
      continue;
    }
    const abs = path.join(root, entry.path);
    if (fs.existsSync(abs)) {
      pass(`entry.path readable: ${entry.path}`);
    } else {
      fail(`entry.path missing on disk: ${entry.path}`);
      pathOk = false;
    }
    const siblingCss = path.join(path.dirname(abs), "styles.css");
    if (fs.existsSync(siblingCss) && !stylesSample) {
      stylesSample = entry;
    }
  }
  if (pathOk && extracts.length > 0) {
    pass(`all ${extracts.length} extract entry.path files exist`);
  }
  if (stylesSample) {
    pass(`sample package with styles.css: ${stylesSample.id}`);
  } else {
    fail("expected at least one synced package with sibling styles.css");
  }

  // Fixture path still allowlisted via index (not deleted)
  const fixtureButton = entries.find((e) => e.id === "button" && e.source === "fixture");
  if (fixtureButton?.path && fs.existsSync(path.join(root, fixtureButton.path))) {
    pass("fixture button entry.path still allowlisted on disk");
  } else {
    fail("fixture button path missing — fixtures must remain allowlisted");
  }
}

const catchAllRoute = path.join(
  root,
  "src",
  "app",
  "preview",
  "[id]",
  "[[...asset]]",
  "route.ts",
);
const legacyRoute = path.join(root, "src", "app", "preview", "[id]", "route.ts");
const libraryTs = path.join(root, "src", "data", "library.ts");

if (fs.existsSync(catchAllRoute)) {
  const routeSrc = fs.readFileSync(catchAllRoute, "utf8");
  if (routeSrc.includes("getEntry") && /entry\.path/.test(routeSrc)) {
    pass("catch-all preview route uses getEntry + entry.path");
  } else {
    fail("catch-all preview route missing getEntry/entry.path");
  }
  if (/base href/i.test(routeSrc) || /<base/.test(routeSrc)) {
    pass("catch-all preview injects base href");
  } else {
    fail("catch-all preview missing base href injection");
  }
  if (
    routeSrc.includes("isInsideRoot") ||
    routeSrc.includes("path.relative") ||
    routeSrc.includes("startsWith(\"..\")")
  ) {
    pass("catch-all preview has path containment guard");
  } else {
    fail("catch-all preview missing path containment");
  }
  if (/nosniff/.test(routeSrc)) {
    pass("catch-all preview sets nosniff");
  } else {
    fail("catch-all preview missing X-Content-Type-Options nosniff");
  }
} else {
  fail("missing src/app/preview/[id]/[[...asset]]/route.ts");
}

if (fs.existsSync(legacyRoute)) {
  fail("obsolete src/app/preview/[id]/route.ts must be removed (catch-all wins)");
} else {
  pass("legacy preview/[id]/route.ts removed");
}

if (fs.existsSync(libraryTs)) {
  const libSrc = fs.readFileSync(libraryTs, "utf8");
  if (libSrc.includes("taxonomyId") && libSrc.includes("cloneSlug")) {
    pass("library.ts declares taxonomyId + cloneSlug");
  } else {
    fail("library.ts missing taxonomyId/cloneSlug fields");
  }
  if (libSrc.includes("typedExtractsFor")) {
    pass("library.ts exports typedExtractsFor");
  } else {
    fail("library.ts missing typedExtractsFor helper");
  }
} else {
  fail("src/data/library.ts missing");
}

const smokeUrl = process.env.NEXT_SMOKE_URL;
if (smokeUrl && compositeIds.length > 0) {
  const sampleId =
    extractsWithStylesId(indexPath, cloneSlug) || compositeIds[0];
  info(`NEXT_SMOKE_URL set — GET preview for ${sampleId}`);
  try {
    const base = smokeUrl.replace(/\/$/, "");
    const htmlRes = await fetch(`${base}/preview/${encodeURIComponent(sampleId)}`);
    if (htmlRes.status === 200) {
      pass(`HTTP GET /preview/${sampleId} → 200`);
    } else {
      fail(`HTTP GET /preview/${sampleId} → ${htmlRes.status}`);
    }
    const cssRes = await fetch(
      `${base}/preview/${encodeURIComponent(sampleId)}/styles.css`,
    );
    if (cssRes.status === 200) {
      const ct = cssRes.headers.get("content-type") || "";
      if (ct.includes("text/css")) {
        pass(`HTTP GET /preview/${sampleId}/styles.css → 200 text/css`);
      } else {
        fail(`styles.css content-type=${ct}`);
      }
    } else {
      fail(`HTTP GET styles.css → ${cssRes.status}`);
    }
    const trav = await fetch(
      `${base}/preview/${encodeURIComponent(sampleId)}/${encodeURIComponent("..")}/package.json`,
    );
    if (trav.status === 404) {
      pass("HTTP traversal asset → 404");
    } else {
      fail(`HTTP traversal expected 404 got ${trav.status}`);
    }
  } catch (err) {
    fail(`NEXT_SMOKE_URL fetch failed: ${err.message}`);
  }
} else {
  info("NEXT_SMOKE_URL unset — skipping live preview HTTP checks");
}

if (failed > 0) {
  console.error(`FAIL  smoke-sync: ${failed} assertion(s) failed`);
  process.exit(1);
}
console.log("PASS  smoke-sync: all assertions passed");
process.exit(0);

function extractsWithStylesId(idxPath, slug) {
  if (!fs.existsSync(idxPath)) return null;
  const idx = readJson(idxPath);
  for (const e of idx.entries || []) {
    if (e.source !== "extract" || e.cloneSlug !== slug || !e.path) continue;
    const css = path.join(root, path.dirname(e.path), "styles.css");
    if (fs.existsSync(css)) return e.id;
  }
  return null;
}
