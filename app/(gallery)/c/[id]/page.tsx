import { ComponentDetail } from "@/components/gallery/component-detail";
import { ExtractCardGrid } from "@/components/gallery/extract-card-grid";
import {
  getEntry,
  getLibraryIndex,
  typedExtractsFor,
} from "@/data/library";
import { findTaxonomyItem } from "@/data/taxonomy";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ComponentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const taxonomyItem = findTaxonomyItem(id);
  const index = await getLibraryIndex();

  // D-04/D-06/D-12: taxonomy browse with ≥1 typed extract → grid; needs-review never supersedes
  if (taxonomyItem) {
    const typed = typedExtractsFor(index, id);
    if (typed.length >= 1) {
      return <ExtractCardGrid title={taxonomyItem.label} extracts={typed} />;
    }
  }

  const entry = await getEntry(id);
  return <ComponentDetail id={id} entry={entry} />;
}
