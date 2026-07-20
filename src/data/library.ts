import { readFile } from "node:fs/promises";
import path from "node:path";

export type LibraryEntry = {
  id: string;
  label: string;
  taxonomy: string;
  source: string;
  path: string;
  taxonomyId?: string | null;
  cloneSlug?: string | null;
};

export type LibraryIndex = {
  version: number;
  entries: LibraryEntry[];
};

function indexPath(): string {
  return path.join(process.cwd(), "library", "index.json");
}

export async function getLibraryIndex(): Promise<LibraryIndex> {
  const raw = await readFile(indexPath(), "utf8");
  return JSON.parse(raw) as LibraryIndex;
}

function hasTraversal(id: string): boolean {
  if (!id || id.includes("\0")) return true;
  if (path.isAbsolute(id)) return true;
  const segments = id.split(/[/\\]/);
  return segments.some((s) => s === ".." || s === "");
}

export async function getEntry(id: string): Promise<LibraryEntry | null> {
  if (hasTraversal(id)) return null;
  const index = await getLibraryIndex();
  return index.entries.find((e) => e.id === id) ?? null;
}

export async function isAllowedPreviewId(id: string): Promise<boolean> {
  if (hasTraversal(id)) return false;
  const entry = await getEntry(id);
  return entry !== null;
}

/** Typed extracts for a taxonomy slot (excludes needs-review / null taxonomyId). */
export function typedExtractsFor(
  index: LibraryIndex,
  taxonomyId: string,
): LibraryEntry[] {
  return index.entries.filter(
    (e) => e.source === "extract" && e.taxonomyId === taxonomyId,
  );
}

/** Ids present in the library index (full fixture catalog + extracts). */
export async function listLibraryIds(): Promise<string[]> {
  const index = await getLibraryIndex();
  return index.entries.map((e) => e.id);
}
