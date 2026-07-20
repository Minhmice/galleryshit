import Link from "next/link";
import type { LibraryEntry } from "@/data/library";
import { cn } from "@/lib/cn";

type ExtractCardProps = {
  entry: LibraryEntry;
  className?: string;
};

export function ExtractCard({ entry, className }: ExtractCardProps) {
  const needsReview =
    entry.source === "extract" &&
    (entry.taxonomyId == null || entry.taxonomyId === "");

  return (
    <Link
      href={`/c/${entry.id}`}
      className={cn(
        "flex flex-col gap-2 rounded-md border border-border bg-card p-4 text-left transition-colors duration-150 hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20",
        className,
      )}
    >
      <span className="text-sm font-medium text-foreground">{entry.label}</span>
      <span className="text-xs font-medium text-muted-foreground">
        {entry.cloneSlug ?? "—"}
      </span>
      {needsReview && (
        <span className="inline-flex h-5 w-fit items-center rounded-full bg-amber-500/15 px-1.5 text-[11px] leading-none font-medium text-amber-200">
          Needs review
        </span>
      )}
    </Link>
  );
}
