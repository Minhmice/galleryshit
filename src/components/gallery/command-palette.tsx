"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  categorySections,
  topNavItems,
  type CategoryItem,
} from "@/data/taxonomy";
import { cn } from "@/lib/cn";
import type { ExtractSearchItem } from "@/components/gallery/gallery-shell";

type PaletteItem = {
  id: string;
  label: string;
  meta?: string;
};

function taxonomyItems(): CategoryItem[] {
  return [
    ...topNavItems,
    ...categorySections.flatMap((section) => section.items),
  ];
}

function buildCatalog(extractItems: ExtractSearchItem[]): PaletteItem[] {
  const tax = taxonomyItems().map((item) => ({
    id: item.id,
    label: item.label,
  }));
  const seen = new Set(tax.map((t) => t.id));
  const extracts: PaletteItem[] = [];
  for (const entry of extractItems) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    extracts.push({
      id: entry.id,
      label: entry.label,
      meta: entry.cloneSlug ?? undefined,
    });
  }
  return [...tax, ...extracts];
}

function filterItems(items: PaletteItem[], query: string): PaletteItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      (item.meta?.toLowerCase().includes(q) ?? false),
  );
}

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return (
    el?.tagName === "INPUT" ||
    el?.tagName === "TEXTAREA" ||
    Boolean(el?.isContentEditable)
  );
}

type CommandPaletteProps = {
  extractItems?: ExtractSearchItem[];
};

export function CommandPalette({
  extractItems = [],
}: CommandPaletteProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const catalog = useMemo(
    () => buildCatalog(extractItems),
    [extractItems],
  );
  const filtered = useMemo(
    () => filterItems(catalog, query),
    [catalog, query],
  );

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const navigateTo = (id: string) => {
    // T-03-09: allowlist taxonomy ∪ index extract ids only
    const allowed = catalog.some((item) => item.id === id);
    if (!allowed) return;
    router.push(id === "featured" ? "/" : `/c/${id}`);
    close();
  };

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const active = listRef.current?.querySelector("[data-active='true']");
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, filtered]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const typing = isTypingTarget(e.target);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (!open && typing) return;
        e.preventDefault();
        if (open) {
          close();
        } else {
          setOpen(true);
        }
        return;
      }

      if (!open) return;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) =>
          filtered.length === 0 ? 0 : Math.min(i + 1, filtered.length - 1),
        );
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        return;
      }

      if (e.key === "Enter") {
        const item = filtered[activeIndex];
        if (!item) return;
        e.preventDefault();
        navigateTo(item.id);
      }
    };

    // Capture phase so Esc closes palette before sidebar clears its query
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, filtered, activeIndex, catalog]);

  if (!open) return null;

  return (
    <div
      data-command-palette
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/70 px-4 pt-[15vh] backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search gallery"
        className="flex w-full max-w-lg flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-[0_16px_48px_-12px_rgba(0,0,0,0.55)]"
      >
        <div className="border-b border-border px-3 py-2">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gallery…"
            className="h-10 w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground/60"
            aria-label="Search gallery"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <ul
          ref={listRef}
          className="max-h-72 overflow-y-auto p-1.5"
          role="listbox"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              <p className="font-medium text-foreground">No matches</p>
              <p className="mt-1">
                No matches for <span className="text-foreground">“{query}”</span>
                .
              </p>
            </li>
          ) : (
            filtered.map((item, index) => {
              const active = index === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    data-active={active ? "true" : "false"}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors duration-100",
                      active
                        ? "bg-foreground/10 text-foreground"
                        : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
                    )}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => navigateTo(item.id)}
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-medium">{item.label}</span>
                      {item.meta ? (
                        <span className="truncate text-[11px] opacity-60">
                          {item.meta}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 truncate font-mono text-[11px] opacity-60">
                      {item.id === "featured" ? "/" : `/c/${item.id}`}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex items-center gap-3 border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
          <span>
            <kbd className="rounded border border-border/60 bg-background px-1 py-0.5">
              ↑↓
            </kbd>{" "}
            move
          </span>
          <span>
            <kbd className="rounded border border-border/60 bg-background px-1 py-0.5">
              ↵
            </kbd>{" "}
            open
          </span>
          <span>
            <kbd className="rounded border border-border/60 bg-background px-1 py-0.5">
              Esc
            </kbd>{" "}
            close
          </span>
        </div>
      </div>
    </div>
  );
}
