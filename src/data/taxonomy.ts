export type CategoryItem = {
  id: string;
  label: string;
  href: string;
  count?: number;
  badge?: "New";
  icon: string;
};

export type CategorySection = {
  id: string;
  title: string;
  items: CategoryItem[];
};

export const topNavItems: CategoryItem[] = [
  { id: "featured", label: "Featured", href: "/", icon: "sparkles" },
  { id: "newest", label: "Newest", href: "/c/newest", icon: "clock" },
  {
    id: "top-authors",
    label: "Top Authors",
    href: "/c/top-authors",
    icon: "users",
  },
];

export const categorySections: CategorySection[] = [
  {
    id: "marketing",
    title: "Marketing Blocks",
    items: [
      {
        id: "announcement",
        label: "Announcements",
        href: "/c/announcement",
        count: 13,
        icon: "megaphone",
      },
      {
        id: "ascii",
        label: "ASCII Art",
        href: "/c/ascii",
        badge: "New",
        icon: "grid-3x3",
      },
      {
        id: "background",
        label: "Backgrounds",
        href: "/c/background",
        count: 103,
        icon: "image",
      },
      {
        id: "border",
        label: "Borders",
        href: "/c/border",
        count: 32,
        icon: "square",
      },
      {
        id: "cta",
        label: "Calls to Action",
        href: "/c/cta",
        count: 69,
        icon: "megaphone",
      },
      {
        id: "clients",
        label: "Clients",
        href: "/c/clients",
        count: 27,
        icon: "building-2",
      },
      {
        id: "comparison",
        label: "Comparisons",
        href: "/c/comparison",
        count: 8,
        icon: "columns-2",
      },
      {
        id: "dock",
        label: "Docks",
        href: "/c/dock",
        count: 27,
        icon: "panel-bottom",
      },
      {
        id: "faq",
        label: "FAQs",
        href: "/c/faq",
        count: 39,
        icon: "circle-help",
      },
      {
        id: "features",
        label: "Features",
        href: "/c/features",
        count: 112,
        icon: "layout-grid",
      },
      {
        id: "footer",
        label: "Footers",
        href: "/c/footer",
        count: 53,
        icon: "panel-bottom",
      },
      {
        id: "gallery",
        label: "Galleries",
        href: "/c/gallery",
        count: 40,
        icon: "images",
      },
      {
        id: "gradients",
        label: "Gradients",
        href: "/c/gradients",
        badge: "New",
        icon: "blend",
      },
      {
        id: "hero",
        label: "Heroes",
        href: "/c/hero",
        count: 306,
        icon: "sparkle",
      },
      {
        id: "hook",
        label: "Hooks",
        href: "/c/hook",
        count: 26,
        icon: "hook",
      },
      {
        id: "image",
        label: "Images",
        href: "/c/image",
        count: 123,
        icon: "image",
      },
      {
        id: "map",
        label: "Maps",
        href: "/c/map",
        count: 50,
        icon: "map",
      },
      {
        id: "marquee",
        label: "Marquees",
        href: "/c/marquee",
        count: 16,
        icon: "gallery-horizontal-end",
      },
      {
        id: "navigation-menu",
        label: "Navigation Menus",
        href: "/c/navigation-menu",
        count: 17,
        icon: "menu",
      },
      {
        id: "pricing-section",
        label: "Pricing Sections",
        href: "/c/pricing-section",
        count: 53,
        icon: "circle-dollar-sign",
      },
      {
        id: "scroll-area",
        label: "Scroll Areas",
        href: "/c/scroll-area",
        count: 38,
        icon: "mouse",
      },
      {
        id: "shaders",
        label: "Shaders",
        href: "/c/shaders",
        badge: "New",
        icon: "sparkles",
      },
      {
        id: "stat",
        label: "Stats & KPIs",
        href: "/c/stat",
        count: 28,
        icon: "chart-column",
      },
      {
        id: "steps",
        label: "Steppers",
        href: "/c/steps",
        count: 24,
        icon: "list-ordered",
      },
      {
        id: "team",
        label: "Team Sections",
        href: "/c/team",
        count: 15,
        icon: "users",
      },
      {
        id: "testimonials",
        label: "Testimonials",
        href: "/c/testimonials",
        count: 55,
        icon: "quote",
      },
      {
        id: "text",
        label: "Texts",
        href: "/c/text",
        count: 140,
        icon: "type",
      },
      {
        id: "timeline",
        label: "Timelines",
        href: "/c/timeline",
        count: 20,
        icon: "git-commit-horizontal",
      },
      {
        id: "video",
        label: "Videos",
        href: "/c/video",
        count: 31,
        icon: "video",
      },
    ],
  },
  {
    id: "ui",
    title: "UI Components",
    items: [
      {
        id: "accordion",
        label: "Accordions",
        href: "/c/accordion",
        count: 152,
        icon: "rows-3",
      },
      {
        id: "ai-chat",
        label: "AI Chats",
        href: "/c/ai-chat",
        count: 77,
        icon: "messages-square",
      },
      {
        id: "alert",
        label: "Alerts",
        href: "/c/alert",
        count: 80,
        icon: "triangle-alert",
      },
      {
        id: "avatar",
        label: "Avatars",
        href: "/c/avatar",
        count: 147,
        icon: "circle-user",
      },
      {
        id: "badge",
        label: "Badges",
        href: "/c/badge",
        count: 132,
        icon: "badge-check",
      },
      {
        id: "button",
        label: "Buttons",
        href: "/c/button",
        count: 588,
        icon: "mouse-pointer-click",
      },
      {
        id: "calendar",
        label: "Calendars",
        href: "/c/calendar",
        count: 174,
        icon: "calendar",
      },
      {
        id: "card",
        label: "Cards",
        href: "/c/card",
        count: 503,
        icon: "rectangle-horizontal",
      },
      {
        id: "carousel",
        label: "Carousels",
        href: "/c/carousel",
        count: 78,
        icon: "gallery-horizontal",
      },
      {
        id: "data-visualization",
        label: "Charts & Data Viz",
        href: "/c/data-visualization",
        count: 94,
        icon: "chart-pie",
      },
      {
        id: "checkbox",
        label: "Checkboxes",
        href: "/c/checkbox",
        count: 116,
        icon: "square-check",
      },
      {
        id: "cursor",
        label: "Cursors",
        href: "/c/cursor",
        count: 52,
        icon: "mouse-pointer",
      },
      {
        id: "dashboard",
        label: "Dashboards",
        href: "/c/dashboard",
        count: 36,
        icon: "layout-dashboard",
      },
      {
        id: "date-picker",
        label: "Date Pickers",
        href: "/c/date-picker",
        count: 56,
        icon: "calendar-days",
      },
      {
        id: "modal",
        label: "Dialogs / Modals",
        href: "/c/modal",
        count: 94,
        icon: "app-window",
      },
      {
        id: "dropdown",
        label: "Dropdowns",
        href: "/c/dropdown",
        count: 85,
        icon: "chevron-down",
      },
      {
        id: "empty-state",
        label: "Empty States",
        href: "/c/empty-state",
        count: 16,
        icon: "inbox",
      },
      {
        id: "file-tree",
        label: "File Trees",
        href: "/c/file-tree",
        count: 30,
        icon: "folder-tree",
      },
      {
        id: "upload-download",
        label: "File Uploads",
        href: "/c/upload-download",
        count: 9,
        icon: "upload",
      },
      {
        id: "form",
        label: "Forms",
        href: "/c/form",
        count: 185,
        icon: "file-input",
      },
      {
        id: "globe",
        label: "Globes",
        href: "/c/globe",
        count: 20,
        icon: "globe",
      },
      {
        id: "grid",
        label: "Grids & Bento",
        href: "/c/grid",
        count: 62,
        icon: "layout-grid",
      },
      {
        id: "icon",
        label: "Icons",
        href: "/c/icon",
        count: 23,
        icon: "component",
      },
      {
        id: "input",
        label: "Inputs",
        href: "/c/input",
        count: 362,
        icon: "text-cursor-input",
      },
      {
        id: "link",
        label: "Links",
        href: "/c/link",
        count: 47,
        icon: "link",
      },
      {
        id: "list",
        label: "Lists",
        href: "/c/list",
        count: 39,
        icon: "list",
      },
      {
        id: "menu",
        label: "Menus",
        href: "/c/menu",
        count: 107,
        icon: "ellipsis",
      },
      {
        id: "notification",
        label: "Notifications",
        href: "/c/notification",
        count: 49,
        icon: "bell",
      },
      {
        id: "number",
        label: "Numbers",
        href: "/c/number",
        count: 27,
        icon: "hash",
      },
      {
        id: "onboarding",
        label: "Onboarding",
        href: "/c/onboarding",
        count: 15,
        icon: "footprints",
      },
      {
        id: "pagination",
        label: "Paginations",
        href: "/c/pagination",
        count: 53,
        icon: "chevrons-left-right",
      },
      {
        id: "popover",
        label: "Popovers",
        href: "/c/popover",
        count: 55,
        icon: "message-square",
      },
      {
        id: "profile",
        label: "Profiles",
        href: "/c/profile",
        count: 45,
        icon: "user-round",
      },
      {
        id: "progress",
        label: "Progress",
        href: "/c/progress",
        count: 46,
        icon: "loader",
      },
      {
        id: "radio-group",
        label: "Radio Groups",
        href: "/c/radio-group",
        count: 70,
        icon: "circle-dot",
      },
      {
        id: "search",
        label: "Search Bars",
        href: "/c/search",
        count: 56,
        icon: "search",
      },
      {
        id: "select",
        label: "Selects",
        href: "/c/select",
        count: 146,
        icon: "chevrons-up-down",
      },
      {
        id: "sidebar",
        label: "Sidebars",
        href: "/c/sidebar",
        count: 24,
        icon: "panel-left",
      },
      {
        id: "sign-in",
        label: "Sign Ins",
        href: "/c/sign-in",
        count: 34,
        icon: "log-in",
      },
      {
        id: "sign-up",
        label: "Sign ups",
        href: "/c/sign-up",
        count: 24,
        icon: "user-plus",
      },
      {
        id: "slider",
        label: "Sliders",
        href: "/c/slider",
        count: 105,
        icon: "sliders-horizontal",
      },
      {
        id: "spinner",
        label: "Spinner Loaders",
        href: "/c/spinner",
        count: 37,
        icon: "loader-circle",
      },
      {
        id: "table",
        label: "Tables",
        href: "/c/table",
        count: 76,
        icon: "table",
      },
      {
        id: "tabs",
        label: "Tabs",
        href: "/c/tabs",
        count: 146,
        icon: "layout-grid",
      },
      {
        id: "chip",
        label: "Tags",
        href: "/c/chip",
        count: 11,
        icon: "tag",
      },
      {
        id: "textarea",
        label: "Text Areas",
        href: "/c/textarea",
        count: 79,
        icon: "text",
      },
      {
        id: "toast",
        label: "Toasts",
        href: "/c/toast",
        count: 33,
        icon: "bell",
      },
      {
        id: "toggle",
        label: "Toggles",
        href: "/c/toggle",
        count: 83,
        icon: "toggle-left",
      },
      {
        id: "tooltip",
        label: "Tooltips",
        href: "/c/tooltip",
        count: 81,
        icon: "message-circle",
      },
    ],
  },
];

/** Flat list of every taxonomy id (top nav + all section items). */
export function listTaxonomyIds(): string[] {
  return [
    ...topNavItems.map((i) => i.id),
    ...categorySections.flatMap((s) => s.items.map((i) => i.id)),
  ];
}

export const TAXONOMY_ID_COUNT = 81;

export function resolveTitle(activeId: string): string {
  const top = topNavItems.find((i) => i.id === activeId);
  if (top) return top.label;
  for (const section of categorySections) {
    const hit = section.items.find((i) => i.id === activeId);
    if (hit) return hit.label;
  }
  return activeId.replace(/-/g, " ");
}

export function findTaxonomyItem(id: string): CategoryItem | undefined {
  const top = topNavItems.find((i) => i.id === id);
  if (top) return top;
  for (const section of categorySections) {
    const hit = section.items.find((i) => i.id === id);
    if (hit) return hit;
  }
  return undefined;
}

export function taxonomyBucketForId(
  id: string,
): "top" | "marketing" | "ui" | null {
  if (topNavItems.some((i) => i.id === id)) return "top";
  for (const section of categorySections) {
    if (section.items.some((i) => i.id === id)) {
      return section.id === "marketing" ? "marketing" : "ui";
    }
  }
  return null;
}
