import { GalleryShell } from "@/components/gallery/gallery-shell";
import { getLibraryIndex } from "@/data/library";

export default async function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const index = await getLibraryIndex();
  const extractItems = index.entries
    .filter((e) => e.source === "extract")
    .map((e) => ({
      id: e.id,
      label: e.label,
      cloneSlug: e.cloneSlug ?? null,
      taxonomyId: e.taxonomyId ?? null,
    }));

  return <GalleryShell extractItems={extractItems}>{children}</GalleryShell>;
}
