/**
 * Zod schema + helpers for COMPONENTS package meta.json (D-05 / D-06).
 * Resolves zod from scripts/node_modules (scripts workspace).
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, "..", "package.json"));
const { z } = require("zod");

export const ComponentMetaSchema = z
  .object({
    id: z.string().min(1),
    cloneSlug: z.string().min(1),
    sourceUrl: z.union([z.string().url(), z.null()]),
    category: z.string().min(1),
    type: z.string().min(1),
    label: z.string(),
    taxonomyId: z.string().nullable(),
    confidence: z.enum(["high", "medium", "low"]),
    preview: z
      .object({
        entry: z.string().min(1).default("preview.html"),
      })
      .default({ entry: "preview.html" }),
    assets: z.array(z.string()),
    extractedAt: z.string().min(1),
    schemaVersion: z.literal(1),
    notes: z.string(),
  })
  .strict();

export function safeParseMeta(data) {
  return ComponentMetaSchema.safeParse(data);
}

export function assertMeta(data) {
  const result = ComponentMetaSchema.safeParse(data);
  if (!result.success) {
    const msg = result.error?.issues
      ? result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")
      : String(result.error);
    throw new Error(`Invalid component meta: ${msg}`);
  }
  return result.data;
}
