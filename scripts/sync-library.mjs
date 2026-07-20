#!/usr/bin/env node
/**
 * Promote per-clone COMPONENTS/ packages into repo-root library/ + index.json.
 * CLI-only writer — Gallery never invokes this.
 *
 * Usage: node scripts/sync-library.mjs <hubPath...> [--clone slug]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { assertMeta } from "./lib/component-meta.mjs";
import {
  readLibraryIndex,
  writeLibraryIndex,
  upsertEntry,
  purgeOrphansForClone,
} from "./lib/library-index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const require = createRequire(path.join(__dirname, "package.json"));
const { Command } = require("commander");

const libraryItemsRoot = path.join(repoRoot, "library", "items");

function cleanSlug(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function assertUnderRoot(targetPath, rootPath) {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Refusing write outside library/items: ${resolved}`);
  }
  return resolved;
}

function assertSafeCompositeId(compositeId) {
  if (!compositeId || typeof compositeId !== "string") {
    throw new Error("Invalid composite id");
  }
  if (
    compositeId.includes("/") ||
    compositeId.includes("\\") ||
    compositeId.includes("..") ||
    path.isAbsolute(compositeId)
  ) {
    throw new Error(`Unsafe composite id: ${compositeId}`);
  }
  return compositeId;
}

function resolveCloneSlug(manifest, override) {
  const raw =
    override != null && String(override).trim() !== ""
      ? String(override).trim()
      : String(manifest.cloneSlug ?? "").trim();
  if (!raw) {
    throw new Error("cloneSlug is empty");
  }
  if (raw.includes("--")) {
    throw new Error(`cloneSlug must not contain "--": ${raw}`);
  }
  const slug = cleanSlug(raw);
  if (!slug) {
    throw new Error("cloneSlug is empty after kebab-case normalize");
  }
  return slug;
}

function readManifest(hubPath) {
  const absHub = path.resolve(hubPath);
  const manifestPath = path.join(absHub, "COMPONENTS", "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`COMPONENTS/manifest.json not found under ${absHub}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!Array.isArray(manifest.items)) {
    throw new Error(`Invalid hub manifest (missing items[]): ${manifestPath}`);
  }
  return { absHub, manifest };
}

/**
 * @param {string} hubPath
 * @param {{ clone?: string }} opts
 */
function syncHub(hubPath, opts) {
  const { absHub, manifest } = readManifest(hubPath);
  const cloneSlug = resolveCloneSlug(manifest, opts.clone);
  const displayHub = path.relative(repoRoot, absHub) || absHub;

  console.log(`Syncing ${cloneSlug} from ${displayHub}…`);

  fs.mkdirSync(libraryItemsRoot, { recursive: true });
  const index = readLibraryIndex(repoRoot);
  if (index.version < 2) {
    index.version = 2;
  }

  let written = 0;
  let replaced = 0;
  const keepIds = new Set();

  for (const item of manifest.items) {
    if (!item?.id || !item?.path) {
      throw new Error(`Hub manifest item missing id/path`);
    }
    const pkgSrc = path.join(absHub, "COMPONENTS", item.path);
    if (!fs.existsSync(pkgSrc) || !fs.statSync(pkgSrc).isDirectory()) {
      throw new Error(`Package dir missing: ${pkgSrc}`);
    }
    const metaPath = path.join(pkgSrc, "meta.json");
    if (!fs.existsSync(metaPath)) {
      throw new Error(`meta.json missing in ${pkgSrc}`);
    }
    const metaRaw = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    const meta = assertMeta(metaRaw);

    const compositeId = assertSafeCompositeId(`${cloneSlug}--${item.id}`);
    keepIds.add(compositeId);

    const dest = assertUnderRoot(
      path.join(libraryItemsRoot, compositeId),
      libraryItemsRoot,
    );
    const existed = fs.existsSync(dest);

    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(pkgSrc, dest, { recursive: true });

    const entryFile = meta.preview?.entry || "preview.html";
    const previewAbs = path.join(dest, entryFile);
    if (!fs.existsSync(previewAbs)) {
      throw new Error(`Preview entry missing after copy: ${previewAbs}`);
    }

    const taxonomyId =
      meta.taxonomyId !== undefined ? meta.taxonomyId : item.taxonomyId ?? null;
    const taxonomy =
      taxonomyId == null
        ? "needs-review"
        : meta.category || item.category || "ui";

    upsertEntry(index.entries, {
      id: compositeId,
      label: meta.label || item.id,
      taxonomy,
      taxonomyId,
      source: "extract",
      cloneSlug,
      path: path.posix.join("library", "items", compositeId, entryFile),
    });

    if (existed) {
      replaced += 1;
      console.log(`↻ ${compositeId} (replaced)`);
    } else if (taxonomyId == null) {
      written += 1;
      console.log(`↑ ${compositeId} [needs-review]`);
    } else {
      written += 1;
      console.log(`↑ ${compositeId}`);
    }
  }

  // D-11: purge only this cloneSlug's extracts absent from keepIds (never fixtures / other clones)
  const { entries: purgedEntries, removed } = purgeOrphansForClone(
    index.entries,
    cloneSlug,
    keepIds,
  );
  index.entries = purgedEntries;

  for (const orphan of removed) {
    const orphanId = String(orphan.id);
    assertSafeCompositeId(orphanId);
    const orphanDest = assertUnderRoot(
      path.join(libraryItemsRoot, orphanId),
      libraryItemsRoot,
    );
    fs.rmSync(orphanDest, { recursive: true, force: true });
    console.log(`✗ removed orphan ${orphanId}`);
  }

  const ids = index.entries.map((e) => e.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error(
      `Refusing to write library index with duplicate ids after sync of ${cloneSlug}`,
    );
  }

  writeLibraryIndex(repoRoot, index);

  console.log(
    `Done ${cloneSlug}: ${written} written, ${replaced} replaced, ${removed.length} orphans removed`,
  );
}

async function main() {
  const program = new Command();
  program
    .name("sync-library")
    .description(
      "Promote hub COMPONENTS/ packages into repo-root library/ + index.json.",
    )
    .argument(
      "<hubPath...>",
      "One or more clone hub paths containing COMPONENTS/manifest.json",
    )
    .option(
      "--clone <slug>",
      "Override cloneSlug (kebab-case); default from hub manifest",
    )
    .parse(process.argv);

  const hubs = program.args;
  const opts = program.opts();

  if (!hubs.length) {
    throw new Error("At least one hubPath is required");
  }

  for (const hubPath of hubs) {
    syncHub(hubPath, opts);
  }
}

main().catch((error) => {
  console.error(
    `Error: ${error.message}. Fix hub path or --clone slug (kebab-case).`,
  );
  process.exit(1);
});
