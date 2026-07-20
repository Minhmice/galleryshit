import { PreviewFrame } from "@/components/gallery/preview-frame";
import type { LibraryEntry } from "@/data/library";
import {
  findTaxonomyItem,
  resolveTitle,
  taxonomyBucketForId,
} from "@/data/taxonomy";

type ComponentDetailProps = {
  id: string;
  entry: LibraryEntry | null;
};

export function ComponentDetail({ id, entry }: ComponentDetailProps) {
  const taxonomyItem = findTaxonomyItem(id);
  const isExtract = entry?.source === "extract";
  const title = isExtract
    ? (entry.label ?? resolveTitle(id))
    : (taxonomyItem?.label ?? resolveTitle(id));
  const taxonomyValue =
    entry?.taxonomyId ??
    entry?.taxonomy ??
    taxonomyBucketForId(id) ??
    "—";
  const source = entry?.source ?? null;
  const cloneSlug = entry?.cloneSlug ?? null;
  const needsReview =
    isExtract && (entry.taxonomyId == null || entry.taxonomyId === "");
  const available = entry !== null;

  if (!available) {
    return (
      <main className="main-enter flex min-h-0 flex-1 flex-col p-6">
        <h1 className="text-2xl font-medium tracking-tight text-balance">
          {title}
        </h1>
        <div
          className="mt-4 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
          role="alert"
        >
          <p className="font-medium text-foreground">Preview unavailable.</p>
          <p className="mt-1">
            No package HTML for this id. Pick another item from the sidebar or
            sync library entry.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="main-enter flex min-h-0 flex-1 flex-col p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-medium tracking-tight text-balance">
          {title}
        </h1>
        {needsReview && (
          <span className="inline-flex h-5 items-center rounded-full bg-amber-500/15 px-1.5 text-[11px] leading-none font-medium text-amber-200">
            Needs review
          </span>
        )}
      </div>

      {source === "fixture" && (
        <div className="mt-3 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Stub preview</p>
          <p className="mt-1">
            This category has a placeholder fixture until extract/sync fills a
            real package.
          </p>
        </div>
      )}

      <div className="mt-4 min-h-0 flex-1 overflow-hidden">
        <PreviewFrame id={id} title={`Preview ${title}`} />
      </div>

      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Id</dt>
          <dd className="mt-1 text-foreground">{id}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Taxonomy</dt>
          <dd className="mt-1 capitalize text-foreground">
            {taxonomyValue === null || taxonomyValue === ""
              ? "—"
              : taxonomyValue}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Source</dt>
          <dd className="mt-1 text-foreground">{source ?? "fixture"}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Clone</dt>
          <dd className="mt-1 text-foreground">{cloneSlug ?? "—"}</dd>
        </div>
      </dl>
    </main>
  );
}
