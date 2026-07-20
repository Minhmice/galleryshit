/**
 * Shared taxonomy catalog reader for extract CLI.
 * Runtime source: taxonomy-catalog.json (generated from src/data/taxonomy.ts).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.join(__dirname, "taxonomy-catalog.json");

let _catalog = null;

export function loadCatalog() {
  if (_catalog) return _catalog;
  const raw = fs.readFileSync(CATALOG_PATH, "utf8");
  _catalog = JSON.parse(raw);
  return _catalog;
}

export const TAXONOMY_ID_COUNT = 81;

export function isKnownId(id) {
  if (!id) return false;
  const catalog = loadCatalog();
  return Object.prototype.hasOwnProperty.call(catalog.byId, id);
}

export function bucketForId(id) {
  const catalog = loadCatalog();
  const entry = catalog.byId?.[id];
  return entry ? entry.bucket : null;
}

export function labelForId(id) {
  const catalog = loadCatalog();
  const entry = catalog.byId?.[id];
  return entry ? entry.label : null;
}
