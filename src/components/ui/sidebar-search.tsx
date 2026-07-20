"use client";

import { Search, X } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

type SidebarSearchProps = {
  className?: string;
  placeholder?: string;
  shortcut?: string;
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
};

export const SidebarSearch = forwardRef<HTMLInputElement, SidebarSearchProps>(
  function SidebarSearch(
    {
      className,
      placeholder = "Search gallery",
      shortcut = "/",
      value,
      onChange,
      onFocus,
    },
    ref,
  ) {
    return (
      <div className={cn("relative w-full", className)}>
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/60 transition-colors duration-200" />
        <input
          ref={ref}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          className="h-8 w-full rounded-md border-0 bg-muted pr-10 pl-9 text-sm font-medium text-foreground outline-none transition-[background-color,box-shadow] duration-200 placeholder:text-muted-foreground/50 hover:bg-muted/80 focus:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/20"
          aria-label={placeholder}
          autoComplete="off"
          spellCheck={false}
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors duration-150 hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-border/60 bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-opacity duration-200">
            {shortcut}
          </kbd>
        )}
      </div>
    );
  },
);
