import { ExtractCard } from "@/components/gallery/extract-card";
import type { LibraryEntry } from "@/data/library";

type ExtractCardGridProps = {
  title: string;
  extracts: LibraryEntry[];
};

export function ExtractCardGrid({ title, extracts }: ExtractCardGridProps) {
  const count = extracts.length;

  return (
    <main className="main-enter flex min-h-0 flex-1 flex-col p-6">
      <h1 className="text-2xl font-medium tracking-tight text-balance">
        {title}
      </h1>
      {count > 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          {count} extract{count === 1 ? "" : "s"} across clones for this type.
        </p>
      )}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {extracts.map((entry) => (
          <ExtractCard key={entry.id} entry={entry} />
        ))}
      </div>
    </main>
  );
}
