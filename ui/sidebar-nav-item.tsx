"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type SidebarNavItemProps = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  active?: boolean;
  trailing?: ReactNode;
  onClick?: (id: string) => void;
  className?: string;
  style?: CSSProperties;
};

export function SidebarNavItem({
  id,
  label,
  href = "#",
  icon,
  active = false,
  trailing,
  onClick,
  className,
  style,
}: SidebarNavItemProps) {
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(id);
      }}
      style={style}
      className={cn(
        "nav-item-enter flex h-8 w-full items-center rounded-md pr-2 pl-0.5 text-sm font-medium",
        "transition-[background-color,color,transform] duration-150 ease-out",
        "active:scale-[0.98]",
        active
          ? "bg-foreground/5 text-foreground"
          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "mr-2 flex h-4 w-4 shrink-0 items-center justify-center transition-transform duration-200 ease-out [&_svg]:h-4 [&_svg]:w-4",
          active && "scale-110",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-left">{label}</span>
      {trailing}
    </a>
  );
}
