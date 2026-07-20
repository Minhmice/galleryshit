#!/usr/bin/env node
/**
 * Walking Skeleton smoke contract for the Next.js Gallery.
 * Filesystem assertions always run; HTTP checks run when NEXT_SMOKE_URL is set.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

let failed = 0;

function pass(msg) {
  console.log(`PASS  ${msg}`);
}

function fail(msg) {
  console.error(`FAIL  ${msg}`);
  failed += 1;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

// (1) package.json scripts
const pkgPath = path.join(root, "package.json");
if (!fs.existsSync(pkgPath)) {
  fail("package.json missing at repo root");
} else {
  const pkg = readJson(pkgPath);
  const scripts = pkg.scripts ?? {};
  if (scripts.next === "next dev") {
    pass('scripts.next === "next dev"');
  } else {
    fail(`scripts.next must be "next dev" (got ${JSON.stringify(scripts.next)})`);
  }
  if (scripts.build === "next build") {
    pass('scripts.build === "next build"');
  } else {
    fail(`scripts.build must be "next build" (got ${JSON.stringify(scripts.build)})`);
  }

  // (5) no playwright / cheerio in deps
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

// (2) preview Route Handler exists (prefer catch-all [[...asset]] — D-14)
const routeCatchAll = path.join(
  root,
  "src",
  "app",
  "preview",
  "[id]",
  "[[...asset]]",
  "route.ts",
);
const routeLegacy = path.join(root, "src", "app", "preview", "[id]", "route.ts");
if (fs.existsSync(routeCatchAll)) {
  pass("src/app/preview/[id]/[[...asset]]/route.ts exists");
} else if (fs.existsSync(routeLegacy)) {
  pass("src/app/preview/[id]/route.ts exists (legacy; prefer [[...asset]])");
} else {
  fail(
    "preview Route Handler missing — expected src/app/preview/[id]/[[...asset]]/route.ts",
  );
}

// (3) preview page.tsx must NOT exist
const pageTsx = path.join(root, "src", "app", "preview", "[id]", "page.tsx");
if (fs.existsSync(pageTsx)) {
  fail("src/app/preview/[id]/page.tsx must not exist (breaks isolation)");
} else {
  pass("src/app/preview/[id]/page.tsx absent (good)");
}

// (4) button fixture
const fixture = path.join(root, "library", "fixtures", "button", "preview.html");
if (!fs.existsSync(fixture)) {
  fail("library/fixtures/button/preview.html missing");
} else {
  const html = fs.readFileSync(fixture, "utf8");
  if (/Buttons|button/i.test(html)) {
    pass("button fixture contains Buttons/button");
  } else {
    fail('button fixture must contain substring "Buttons" or "button"');
  }
}

// (4b) full catalog — ≥81 fixtures; extract rows allowed (GAL-02 / SYN-01)
const EXPECTED_FIXTURES = 81;
const indexPath = path.join(root, "library", "index.json");
const taxonomyPath = path.join(root, "src", "data", "taxonomy.ts");

function extractTaxonomyIds(src) {
  const ids = [];
  const re = /\bid:\s*["']([a-z0-9-]+)["']/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    // Skip section ids (marketing / ui) — they appear as CategorySection.id
    if (m[1] === "marketing" || m[1] === "ui") continue;
    ids.push(m[1]);
  }
  return [...new Set(ids)];
}

if (!fs.existsSync(indexPath)) {
  fail("library/index.json missing");
} else if (!fs.existsSync(taxonomyPath)) {
  fail("src/data/taxonomy.ts missing");
} else {
  const index = readJson(indexPath);
  const entries = index.entries ?? [];
  const fixtures = entries.filter((e) => e.source === "fixture");
  const extracts = entries.filter((e) => e.source === "extract");

  if (fixtures.length >= EXPECTED_FIXTURES) {
    pass(
      `library/index.json has ${fixtures.length} fixtures (>= ${EXPECTED_FIXTURES}); ${extracts.length} extract row(s)`,
    );
  } else {
    fail(
      `library/index.json fixtures.length === ${fixtures.length} (expected >= ${EXPECTED_FIXTURES})`,
    );
  }

  const taxonomySrc = fs.readFileSync(taxonomyPath, "utf8");
  if (
    taxonomySrc.includes("topNavItems") &&
    taxonomySrc.includes("categorySections") &&
    taxonomySrc.includes("Marketing Blocks") &&
    taxonomySrc.includes("UI Components")
  ) {
    pass("taxonomy.ts exports topNavItems + categorySections");
  } else {
    fail("taxonomy.ts must export topNavItems and categorySections with section titles");
  }

  const taxonomyIds = extractTaxonomyIds(taxonomySrc);
  if (taxonomyIds.length === EXPECTED_FIXTURES) {
    pass(`taxonomy.ts has ${EXPECTED_FIXTURES} unique item ids`);
  } else {
    fail(
      `taxonomy.ts unique item ids === ${taxonomyIds.length} (expected ${EXPECTED_FIXTURES})`,
    );
  }

  const fixtureById = new Map(
    fixtures.map((e) => [e.id, e]),
  );
  let missingFixtures = 0;
  for (const id of taxonomyIds) {
    const entry = fixtureById.get(id);
    if (!entry) {
      fail(`index.json missing fixture for taxonomy id: ${id}`);
      missingFixtures += 1;
      continue;
    }
    const abs = path.join(root, entry.path.replaceAll("/", path.sep));
    if (!fs.existsSync(abs)) {
      fail(`fixture file missing for ${id}: ${entry.path}`);
      missingFixtures += 1;
    }
  }
  if (missingFixtures === 0 && taxonomyIds.length === EXPECTED_FIXTURES) {
    pass("every taxonomy id has a fixture index entry and fixture file");
  }

  // Optional: when extracts exist, at least one typed extract references a package path
  const typedExtracts = extracts.filter(
    (e) => e.taxonomyId != null && e.taxonomyId !== "",
  );
  if (typedExtracts.length > 0) {
    const sample = typedExtracts[0];
    const abs = path.join(root, String(sample.path).replaceAll("/", path.sep));
    if (fs.existsSync(abs)) {
      pass(`typed extract package present (${sample.id})`);
    } else {
      fail(`typed extract path missing for ${sample.id}: ${sample.path}`);
    }
  } else {
    console.log("SKIP  typed extract path check (no typed extracts in index)");
  }
}

// (4c) ComponentDetail + PreviewFrame contracts (GAL-04 / D-06)
const componentDetailPath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "component-detail.tsx",
);
const previewFramePath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "preview-frame.tsx",
);

if (fs.existsSync(componentDetailPath)) {
  pass("ComponentDetail exists");
  const detailSrc = fs.readFileSync(componentDetailPath, "utf8");
  for (const label of ["Id", "Taxonomy", "Source", "Clone"]) {
    if (detailSrc.includes(label)) {
      pass(`ComponentDetail contains provenance label ${label}`);
    } else {
      fail(`ComponentDetail missing provenance label ${label}`);
    }
  }
  if (/Needs review/.test(detailSrc)) {
    pass("ComponentDetail includes Needs review chip copy");
  } else {
    fail('ComponentDetail must include "Needs review" chip copy');
  }
  if (/score/i.test(detailSrc)) {
    fail("component-detail must not mention score");
  } else {
    pass("component-detail has no score references");
  }
  // CTA-only ban — provenance label "Clone" is required (Pitfall 3)
  if (/Clone this|\/clone|Re-extract|\brecon\b/i.test(detailSrc)) {
    fail("component-detail must not mention clone/recon CTAs");
  } else {
    pass("component-detail has no clone/recon CTAs");
  }
} else {
  fail("src/components/gallery/component-detail.tsx missing");
}

// (4c2) GAL-02 browse branch — ExtractCardGrid + typedExtractsFor on /c/[id]
const extractCardPath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "extract-card.tsx",
);
const extractCardGridPath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "extract-card-grid.tsx",
);
const detailPagePath = path.join(
  root,
  "src",
  "app",
  "(gallery)",
  "c",
  "[id]",
  "page.tsx",
);

if (fs.existsSync(extractCardPath)) {
  const cardSrc = fs.readFileSync(extractCardPath, "utf8");
  if (cardSrc.includes("/c/") && (cardSrc.includes("export function ExtractCard") || cardSrc.includes("export function"))) {
    pass("ExtractCard exists and links to /c/");
  } else {
    fail("ExtractCard must export a component linking to /c/");
  }
} else {
  fail("src/components/gallery/extract-card.tsx missing");
}

if (fs.existsSync(extractCardGridPath)) {
  const gridSrc = fs.readFileSync(extractCardGridPath, "utf8");
  if (
    gridSrc.includes("ExtractCard") &&
    (gridSrc.includes("export function ExtractCardGrid") ||
      gridSrc.includes("ExtractCardGrid"))
  ) {
    pass("ExtractCardGrid exists and renders ExtractCard");
  } else {
    fail("ExtractCardGrid must export grid using ExtractCard");
  }
} else {
  fail("src/components/gallery/extract-card-grid.tsx missing");
}

if (fs.existsSync(detailPagePath)) {
  const pageSrc = fs.readFileSync(detailPagePath, "utf8");
  if (
    pageSrc.includes("typedExtractsFor") &&
    pageSrc.includes("ExtractCardGrid")
  ) {
    pass("/c/[id] page branches with typedExtractsFor + ExtractCardGrid");
  } else {
    fail(
      "/c/[id] page must use typedExtractsFor and ExtractCardGrid for taxonomy browse",
    );
  }
} else {
  fail("src/app/(gallery)/c/[id]/page.tsx missing");
}

if (fs.existsSync(previewFramePath)) {
  const frameSrc = fs.readFileSync(previewFramePath, "utf8");
  if (/src=\{`\/preview\/\$\{id\}`\}/.test(frameSrc) || frameSrc.includes("/preview/${id}")) {
    pass("PreviewFrame uses /preview/${id} src");
  } else {
    fail("PreviewFrame must set iframe src to /preview/${id}");
  }
} else {
  fail("src/components/gallery/preview-frame.tsx missing");
}

// Scan src/components for score in component-detail only already done;
// also ensure no page.tsx under preview
const srcComponentsDir = path.join(root, "src", "components");
if (fs.existsSync(srcComponentsDir)) {
  const detailOnly = path.join(srcComponentsDir, "gallery", "component-detail.tsx");
  // already checked detail; keep walk for accidental score widgets elsewhere in detail siblings
  void detailOnly;
}

// (4d) Sidebar filter + / hotkey (GAL-05 / D-09)
const gallerySidebarPath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "gallery-sidebar.tsx",
);
const sidebarSearchPath = path.join(
  root,
  "src",
  "components",
  "ui",
  "sidebar-search.tsx",
);

if (fs.existsSync(gallerySidebarPath)) {
  const sidebarSrc = fs.readFileSync(gallerySidebarPath, "utf8");
  if (sidebarSrc.includes("filterSections")) {
    pass("gallery-sidebar defines/uses filterSections");
  } else {
    fail("gallery-sidebar must define or use filterSections");
  }
  if (
    sidebarSrc.includes('e.key === "/"') ||
    sidebarSrc.includes("e.key === '/'") ||
    sidebarSrc.includes('key === "/"')
  ) {
    pass("gallery-sidebar listens for / keydown");
  } else {
    fail('gallery-sidebar must listen for keydown "/" to focus search');
  }
  if (
    sidebarSrc.includes("INPUT") &&
    sidebarSrc.includes("TEXTAREA") &&
    (sidebarSrc.includes("contentEditable") ||
      sidebarSrc.includes("isContentEditable"))
  ) {
    pass("gallery-sidebar typing guard present");
  } else {
    fail("gallery-sidebar must guard INPUT/TEXTAREA/contentEditable");
  }
  if (sidebarSrc.includes("No matches")) {
    pass("gallery-sidebar empty state includes No matches");
  } else {
    fail("gallery-sidebar empty state must include No matches");
  }
} else {
  fail("src/components/gallery/gallery-sidebar.tsx missing");
}

if (fs.existsSync(sidebarSearchPath)) {
  const searchSrc = fs.readFileSync(sidebarSearchPath, "utf8");
  if (searchSrc.includes("Search gallery")) {
    pass('sidebar-search placeholder Search gallery');
  } else {
    fail('sidebar-search must use placeholder "Search gallery"');
  }
} else {
  fail("src/components/ui/sidebar-search.tsx missing");
}

// (4e) Command palette ⌘K / Ctrl+K (GAL-05 / D-10)
const commandPalettePath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "command-palette.tsx",
);
const galleryShellPath = path.join(
  root,
  "src",
  "components",
  "gallery",
  "gallery-shell.tsx",
);

if (fs.existsSync(commandPalettePath)) {
  const paletteSrc = fs.readFileSync(commandPalettePath, "utf8");
  if (paletteSrc.includes("'use client'") || paletteSrc.includes('"use client"')) {
    pass("command-palette is a client component");
  } else {
    fail("command-palette must be a client component");
  }
  if (paletteSrc.includes("metaKey") || paletteSrc.includes("ctrlKey")) {
    pass("command-palette listens for metaKey/ctrlKey");
  } else {
    fail("command-palette must listen for metaKey or ctrlKey");
  }
  if (paletteSrc.includes("/c/")) {
    pass("command-palette navigates to /c/ routes");
  } else {
    fail("command-palette must navigate via /c/");
  }
  if (paletteSrc.includes("router.push")) {
    pass("command-palette uses router.push");
  } else {
    fail("command-palette must use router.push on select");
  }
  if (
    paletteSrc.includes("extractItems") ||
    /source.*extract|extract.*source/i.test(paletteSrc)
  ) {
    pass("command-palette merges extract search rows");
  } else {
    fail("command-palette must accept extractItems (or extract source rows)");
  }
  if (paletteSrc.includes("Search gallery")) {
    pass('command-palette placeholder Search gallery…');
  } else {
    fail('command-palette must use placeholder "Search gallery…"');
  }
} else {
  fail("src/components/gallery/command-palette.tsx missing");
}

if (fs.existsSync(galleryShellPath)) {
  const shellSrc = fs.readFileSync(galleryShellPath, "utf8");
  if (shellSrc.includes("CommandPalette")) {
    pass("gallery-shell mounts CommandPalette");
  } else {
    fail("gallery-shell must mount CommandPalette");
  }
  if (shellSrc.includes("extractItems")) {
    pass("gallery-shell accepts extractItems props");
  } else {
    fail("gallery-shell must accept extractItems from server layout");
  }
  if (
    shellSrc.includes("taxonomyId") ||
    shellSrc.includes("extractTaxonomyById")
  ) {
    pass("gallery-shell resolves composite active highlight via taxonomyId");
  } else {
    fail(
      "gallery-shell must map composite routes to taxonomyId for sidebar highlight",
    );
  }
} else {
  fail("src/components/gallery/gallery-shell.tsx missing");
}

// sidebar extract-aware search (D-08)
if (fs.existsSync(gallerySidebarPath)) {
  const sidebarExtractSrc = fs.readFileSync(gallerySidebarPath, "utf8");
  if (
    sidebarExtractSrc.includes("extractItems") ||
    /source.*extract|extractHits/i.test(sidebarExtractSrc)
  ) {
    pass("gallery-sidebar search includes extract rows");
  } else {
    fail("gallery-sidebar must accept extractItems for search hits");
  }
}

async function runHttpChecks(baseUrl) {
  const url = baseUrl.replace(/\/$/, "");
  const previewRes = await fetch(`${url}/preview/button`);
  if (previewRes.status === 200) {
    pass("/preview/button status 200");
  } else {
    fail(`/preview/button status ${previewRes.status} (expected 200)`);
  }
  const ct = previewRes.headers.get("content-type") ?? "";
  if (ct.startsWith("text/html")) {
    pass(`Content-Type starts with text/html (${ct})`);
  } else {
    fail(`Content-Type must start with text/html (got ${ct})`);
  }
  const body = await previewRes.text();
  if (body.includes("data-gallery-shell") || body.includes("Sidebar")) {
    fail("preview HTML must not include data-gallery-shell or Sidebar");
  } else {
    pass("preview HTML lacks gallery chrome markers");
  }

  const detailRes = await fetch(`${url}/c/button`);
  if (detailRes.status === 200) {
    pass("/c/button status 200");
  } else {
    fail(`/c/button status ${detailRes.status} (expected 200)`);
  }
}

async function waitForServer(baseUrl, attempts = 40) {
  const url = `${baseUrl.replace(/\/$/, "")}/preview/button`;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.status === 200 || res.status === 404) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not become ready at ${baseUrl}`);
}

// (6) optional HTTP checks — NEXT_SMOKE_URL or SMOKE_START_SERVER=1
const startServer = process.env.SMOKE_START_SERVER === "1";
let base = process.env.NEXT_SMOKE_URL;
let child = null;

if (startServer && !base) {
  base = "http://127.0.0.1:3000";
  // Prefer next binary directly — avoids npm.cmd spawn EINVAL on Windows
  const nextBin = path.join(
    root,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );
  child = spawn(process.execPath, [nextBin, "start", "-p", "3000", "-H", "127.0.0.1"], {
    cwd: root,
    env: { ...process.env },
    stdio: ["ignore", "pipe", "pipe"],
    shell: false,
    windowsHide: true,
  });
  console.log("INFO  Started next start for HTTP smoke (SMOKE_START_SERVER=1)");
}

if (base) {
  try {
    if (startServer) await waitForServer(base);
    await runHttpChecks(base);
  } catch (err) {
    fail(`HTTP checks failed: ${err instanceof Error ? err.message : String(err)}`);
  } finally {
    if (child && child.pid) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
          windowsHide: true,
        });
      } else {
        child.kill("SIGTERM");
      }
    }
  }
} else {
  console.log("SKIP  HTTP checks (set NEXT_SMOKE_URL or SMOKE_START_SERVER=1)");
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll smoke checks passed");
process.exit(0);
