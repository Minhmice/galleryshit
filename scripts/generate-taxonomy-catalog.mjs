#!/usr/bin/env node
/**
 * One-shot generator: src/data/taxonomy.ts → scripts/lib/taxonomy-catalog.json
 * Run from repo root: node scripts/generate-taxonomy-catalog.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const taxonomyPath = path.join(root, "src", "data", "taxonomy.ts");
const outPath = path.join(root, "scripts", "lib", "taxonomy-catalog.json");

const src = fs.readFileSync(taxonomyPath, "utf8");

const topMatch = src.match(/export const topNavItems[^=]*=\s*\[([\s\S]*?)\];/);
if (!topMatch) throw new Error("topNavItems not found");

const secMatch = src.match(
  /export const categorySections[^=]*=\s*\[([\s\S]*?)\];\s*\n\s*\/\*\*/,
);
if (!secMatch) throw new Error("categorySections not found");

function itemEntries(block) {
  const entries = [];
  const re =
    /\{\s*id:\s*["']([a-z0-9-]+)["']\s*,\s*label:\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(block)) !== null) {
    entries.push({ id: m[1], label: m[2] });
  }
  return entries;
}

const byId = {};
const ids = [];

for (const item of itemEntries(topMatch[1])) {
  byId[item.id] = { label: item.label, bucket: "top" };
  ids.push(item.id);
}

const sectionsBlock = secMatch[1];
const sectionRe =
  /\{\s*id:\s*["'](marketing|ui)["'][\s\S]*?items:\s*\[([\s\S]*?)\]\s*,?\s*\}/g;
let sm;
while ((sm = sectionRe.exec(sectionsBlock)) !== null) {
  const bucket = sm[1] === "marketing" ? "marketing" : "ui";
  for (const item of itemEntries(sm[2])) {
    byId[item.id] = { label: item.label, bucket };
    ids.push(item.id);
  }
}

const unique = [...new Set(ids)];
if (unique.length !== 81) {
  throw new Error(`Expected 81 ids, got ${unique.length}`);
}

const catalog = { version: 1, ids: unique, byId };
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Wrote ${outPath} (${unique.length} ids)`);
