"use client";

import { ChevronLeft, PanelLeft, PanelLeftClose } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  categorySections as defaultSections,
  topNavItems as defaultTopNav,
  type CategorySection,
  type CategoryItem,
} from "@/data/taxonomy";
import { getCategoryIcon } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { SidebarAgentsCard } from "@/components/gallery/sidebar-agents-card";
import { SidebarCategoryItem } from "@/components/gallery/sidebar-category-item";
import {
  SidebarLogo,
  SidebarNavItem,
  SidebarSearch,
  SidebarSection,
} from "@/components/ui";
import type { ExtractSearchItem } from "@/components/gallery/gallery-shell";

export type GallerySidebarProps = {
  activeId?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onNavigate?: (id: string) => void;
  categories?: CategorySection[];
  topNav?: CategoryItem[];
  extractItems?: ExtractSearchItem[];
  className?: string;
  showAgentsCard?: boolean;
};

function filterSections(
  sections: CategorySection[],
  query: string,
): CategorySection[] {
  const q = query.trim().toLowerCase();
  if (!q) return sections;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q),
      ),
    }))
    .filter((section) => section.items.length > 0);
}

function filterExtracts(
  extracts: ExtractSearchItem[],
  query: string,
): ExtractSearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return extracts.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      (item.cloneSlug?.toLowerCase().includes(q) ?? false),
  );
}

export function GallerySidebar({
  activeId = "featured",
  open: openControlled,
  defaultOpen = true,
  onOpenChange,
  onNavigate,
  categories = defaultSections,
  topNav = defaultTopNav,
  extractItems = [],
  className,
  showAgentsCard = true,
}: GallerySidebarProps) {
  const [openUncontrolled, setOpenUncontrolled] = useState(defaultOpen);
  const open = openControlled ?? openUncontrolled;
  const setOpen = (next: boolean) => {
    onOpenChange?.(next);
    if (openControlled === undefined) setOpenUncontrolled(next);
  };

  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = useMemo(
    () => filterSections(categories, query),
    [categories, query],
  );
  const extractHits = useMemo(
    () => filterExtracts(extractItems, query),
    [extractItems, query],
  );
  const totalHits =
    filtered.reduce((n, s) => n + s.items.length, 0) + extractHits.length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (!open) setOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
        return;
      }

      if (e.key === "Escape") {
        if (query) {
          setQuery("");
          return;
        }
        if (document.activeElement === searchRef.current) {
          searchRef.current?.blur();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, query]);

  if (!open) {
    return (
      <aside
        className={cn(
          "sidebar-rail relative flex h-full w-12 shrink-0 flex-col items-center gap-3 border-r border-border bg-background py-3",
          className,
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-[background-color,color,transform] duration-200 hover:bg-foreground/5 hover:text-foreground active:scale-95"
          aria-label="Open sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
        <SidebarLogo
          className="rotate-0 writing-vertical opacity-80"
          href={undefined}
          onClick={() => setOpen(true)}
        />
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        "sidebar-panel relative flex h-full w-[240px] shrink-0 flex-col overflow-hidden border-r border-border bg-background text-xs",
        className,
      )}
    >
      <div className="flex shrink-0 flex-col gap-2 px-3 pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <SidebarLogo
            onClick={() => {
              onNavigate?.("featured");
            }}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-[background-color,color,transform] duration-200 hover:bg-foreground/5 hover:text-foreground active:scale-95"
            aria-label="Close sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setQuery("");
            onNavigate?.("featured");
          }}
          className="flex h-7 items-center gap-1 self-start rounded-md px-0.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Gallery
        </button>
        <SidebarSearch ref={searchRef} value={query} onChange={setQuery} />
        {!query && (
          <nav className="mt-1 flex flex-col gap-0.5">
            {topNav.map((item, i) => {
              const Icon = getCategoryIcon(item.icon);
              return (
                <SidebarNavItem
                  key={item.id}
                  id={item.id}
                  label={item.label}
                  href={item.href}
                  active={activeId === item.id}
                  onClick={onNavigate}
                  icon={<Icon />}
                  style={{ ["--i" as string]: i }}
                />
              );
            })}
          </nav>
        )}
      </div>

      <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto py-3">
        {query && totalHits === 0 ? (
          <div className="empty-fade px-4 py-8 text-center text-sm text-muted-foreground">
            <p className="font-medium text-foreground">No matches</p>
            <p className="mt-1">
              No matches for <span className="text-foreground">“{query}”</span>.
              Clear search (Esc) or try another term.
            </p>
          </div>
        ) : (
          <div key={query} className="flex flex-col gap-4">
            {filtered.map((section) => (
              <SidebarSection key={section.id} title={section.title}>
                {section.items.map((item, index) => (
                  <SidebarCategoryItem
                    key={item.id}
                    item={item}
                    active={activeId === item.id}
                    onClick={(id) => {
                      onNavigate?.(id);
                      if (query) setQuery("");
                    }}
                    index={index}
                  />
                ))}
              </SidebarSection>
            ))}
            {extractHits.length > 0 && (
              <SidebarSection title="Extracts">
                {extractHits.map((item, index) => (
                  <SidebarNavItem
                    key={item.id}
                    id={item.id}
                    label={item.label}
                    href={`/c/${item.id}`}
                    active={false}
                    onClick={(id) => {
                      onNavigate?.(id);
                      setQuery("");
                    }}
                    trailing={
                      item.cloneSlug ? (
                        <span className="ml-2 shrink-0 text-xs text-muted-foreground/70">
                          {item.cloneSlug}
                        </span>
                      ) : null
                    }
                    style={{ ["--i" as string]: Math.min(index, 12) }}
                  />
                ))}
              </SidebarSection>
            )}
          </div>
        )}
      </div>

      {showAgentsCard && !query && (
        <SidebarAgentsCard
          onGetStarted={() => {
            if (!open) setOpen(true);
            requestAnimationFrame(() => searchRef.current?.focus());
          }}
        />
      )}
    </aside>
  );
}

export { SidebarAgentsCard } from "@/components/gallery/sidebar-agents-card";
export { SidebarCategoryItem } from "@/components/gallery/sidebar-category-item";
export {
  SidebarLogo,
  SidebarNavItem,
  SidebarSearch,
  SidebarSection,
} from "@/components/ui";
