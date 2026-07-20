"use client";

import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { GallerySidebar } from "@/components/gallery/gallery-sidebar";
import { GalleryHeader } from "@/components/gallery/gallery-header";
import { CommandPalette } from "@/components/gallery/command-palette";
import { resolveTitle } from "@/data/taxonomy";

export type ExtractSearchItem = {
  id: string;
  label: string;
  cloneSlug?: string | null;
  taxonomyId?: string | null;
};

function activeIdFromPath(pathname: string): string {
  if (pathname === "/" || pathname === "") return "featured";
  const match = pathname.match(/^\/c\/([^/]+)\/?$/);
  return match?.[1] ?? "featured";
}

type GalleryShellProps = {
  children: ReactNode;
  extractItems?: ExtractSearchItem[];
};

export function GalleryShell({
  children,
  extractItems = [],
}: GalleryShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const pathId = activeIdFromPath(pathname);

  const extractTaxonomyById = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const item of extractItems) {
      map.set(item.id, item.taxonomyId ?? null);
    }
    return map;
  }, [extractItems]);

  // Pitfall 5: composite routes highlight taxonomyId; needs-review highlights none
  const activeId = useMemo(() => {
    if (!extractTaxonomyById.has(pathId)) return pathId;
    return extractTaxonomyById.get(pathId) ?? "";
  }, [extractTaxonomyById, pathId]);

  const headerTitle = useMemo(() => {
    const extract = extractItems.find((e) => e.id === pathId);
    if (extract) return extract.label;
    return resolveTitle(pathId);
  }, [extractItems, pathId]);

  return (
    <div
      data-gallery-shell
      className="flex h-full min-h-svh bg-background text-foreground"
    >
      <GallerySidebar
        activeId={activeId}
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        extractItems={extractItems}
        onNavigate={(id) => {
          router.push(id === "featured" ? "/" : `/c/${id}`);
        }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <GalleryHeader title={headerTitle} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
      </div>
      <CommandPalette extractItems={extractItems} />
    </div>
  );
}
