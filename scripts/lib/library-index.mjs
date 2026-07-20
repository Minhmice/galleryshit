/**
 * Helpers for repo-root library/index.json merge (Phase 3 sync).
 */
import fs from "node:fs";
import path from "node:path";

/**
 * @param {string} repoRoot
 * @returns {{ version: number, entries: Array<Record<string, unknown>> }}
 */
export function readLibraryIndex(repoRoot) {
  const indexPath = path.join(repoRoot, "library", "index.json");
  if (!fs.existsSync(indexPath)) {
    return { version: 2, entries: [] };
  }
  const raw = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const entries = Array.isArray(raw.entries) ? raw.entries : [];
  return {
    version: typeof raw.version === "number" ? raw.version : 2,
    entries,
  };
}

/**
 * @param {string} repoRoot
 * @param {{ version: number, entries: Array<Record<string, unknown>> }} index
 */
export function writeLibraryIndex(repoRoot, index) {
  const libraryDir = path.join(repoRoot, "library");
  fs.mkdirSync(libraryDir, { recursive: true });
  const indexPath = path.join(libraryDir, "index.json");
  const payload = {
    version: index.version ?? 2,
    entries: Array.isArray(index.entries) ? index.entries : [],
  };
  fs.writeFileSync(indexPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

/**
 * Upsert by id (replace existing row with same id).
 * @param {Array<Record<string, unknown>>} entries
 * @param {Record<string, unknown>} entry
 */
export function upsertEntry(entries, entry) {
  const id = entry.id;
  const idx = entries.findIndex((e) => e.id === id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  return entries;
}

/**
 * D-11 orphan purge: drop extract rows for one cloneSlug whose ids are not in keepIds.
 * Fixtures and other clones always stay in `kept`.
 * @param {Array<Record<string, unknown>>} entries
 * @param {string} cloneSlug
 * @param {Set<string>} keepIds
 * @returns {{ entries: Array<Record<string, unknown>>, removed: Array<Record<string, unknown>> }}
 */
export function purgeOrphansForClone(entries, cloneSlug, keepIds) {
  const removed = [];
  const kept = [];
  for (const entry of entries) {
    if (
      entry.source === "extract" &&
      entry.cloneSlug === cloneSlug &&
      !keepIds.has(entry.id)
    ) {
      removed.push(entry);
    } else {
      kept.push(entry);
    }
  }
  return { entries: kept, removed };
}
