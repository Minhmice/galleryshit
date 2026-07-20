"use client";

import { cn } from "@/lib/cn";

type SidebarLogoProps = {
  className?: string;
  href?: string;
  onClick?: () => void;
};

export function SidebarLogo({
  className,
  href = "/",
  onClick,
}: SidebarLogoProps) {
  const mark = (
    <span className="text-[15px] font-semibold tracking-[0.08em] text-foreground">
      Gallery
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        className={cn(
          "inline-flex items-center transition-opacity duration-200 hover:opacity-80",
          className,
        )}
        aria-label="Gallery home"
      >
        {mark}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center transition-opacity duration-200 hover:opacity-80",
        className,
      )}
      aria-label="Gallery home"
    >
      {mark}
    </button>
  );
}
