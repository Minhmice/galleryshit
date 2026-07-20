"use client";

import { getCategoryIcon } from "@/lib/icons";
import { SidebarNavItem } from "@/components/ui/sidebar-nav-item";
import type { CategoryItem } from "@/data/taxonomy";

type SidebarCategoryItemProps = {
  item: CategoryItem;
  active?: boolean;
  onClick?: (id: string) => void;
  index?: number;
};

export function SidebarCategoryItem({
  item,
  active,
  onClick,
  index = 0,
}: SidebarCategoryItemProps) {
  const Icon = getCategoryIcon(item.icon);

  const trailing = item.badge ? (
    <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-blue-500/15 px-1.5 text-[11px] leading-none font-medium text-blue-300 transition-transform duration-200">
      {item.badge}
    </span>
  ) : item.count != null ? (
    <span className="ml-2 shrink-0 text-xs text-muted-foreground/70 tabular-nums transition-colors duration-150">
      {item.count}
    </span>
  ) : null;

  return (
    <SidebarNavItem
      id={item.id}
      label={item.label}
      href={item.href}
      active={active}
      onClick={onClick}
      icon={<Icon />}
      trailing={trailing}
      style={{ ["--i" as string]: Math.min(index, 12) }}
    />
  );
}
