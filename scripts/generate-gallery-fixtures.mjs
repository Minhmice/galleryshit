#!/usr/bin/env node
/**
 * Generate library/fixtures/<id>/preview.html + library/index.json
 * for every Gallery taxonomy id (81 total). Windows-safe Node ESM.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

/** @typedef {{ id: string, label: string, taxonomy: 'top' | 'marketing' | 'ui' }} CatalogEntry */

/** @type {CatalogEntry[]} */
const CATALOG = [
  // Top nav (3)
  { id: "featured", label: "Featured", taxonomy: "top" },
  { id: "newest", label: "Newest", taxonomy: "top" },
  { id: "top-authors", label: "Top Authors", taxonomy: "top" },
  // Marketing Blocks (29)
  { id: "announcement", label: "Announcements", taxonomy: "marketing" },
  { id: "ascii", label: "ASCII Art", taxonomy: "marketing" },
  { id: "background", label: "Backgrounds", taxonomy: "marketing" },
  { id: "border", label: "Borders", taxonomy: "marketing" },
  { id: "cta", label: "Calls to Action", taxonomy: "marketing" },
  { id: "clients", label: "Clients", taxonomy: "marketing" },
  { id: "comparison", label: "Comparisons", taxonomy: "marketing" },
  { id: "dock", label: "Docks", taxonomy: "marketing" },
  { id: "faq", label: "FAQs", taxonomy: "marketing" },
  { id: "features", label: "Features", taxonomy: "marketing" },
  { id: "footer", label: "Footers", taxonomy: "marketing" },
  { id: "gallery", label: "Galleries", taxonomy: "marketing" },
  { id: "gradients", label: "Gradients", taxonomy: "marketing" },
  { id: "hero", label: "Heroes", taxonomy: "marketing" },
  { id: "hook", label: "Hooks", taxonomy: "marketing" },
  { id: "image", label: "Images", taxonomy: "marketing" },
  { id: "map", label: "Maps", taxonomy: "marketing" },
  { id: "marquee", label: "Marquees", taxonomy: "marketing" },
  { id: "navigation-menu", label: "Navigation Menus", taxonomy: "marketing" },
  { id: "pricing-section", label: "Pricing Sections", taxonomy: "marketing" },
  { id: "scroll-area", label: "Scroll Areas", taxonomy: "marketing" },
  { id: "shaders", label: "Shaders", taxonomy: "marketing" },
  { id: "stat", label: "Stats & KPIs", taxonomy: "marketing" },
  { id: "steps", label: "Steppers", taxonomy: "marketing" },
  { id: "team", label: "Team Sections", taxonomy: "marketing" },
  { id: "testimonials", label: "Testimonials", taxonomy: "marketing" },
  { id: "text", label: "Texts", taxonomy: "marketing" },
  { id: "timeline", label: "Timelines", taxonomy: "marketing" },
  { id: "video", label: "Videos", taxonomy: "marketing" },
  // UI Components (49)
  { id: "accordion", label: "Accordions", taxonomy: "ui" },
  { id: "ai-chat", label: "AI Chats", taxonomy: "ui" },
  { id: "alert", label: "Alerts", taxonomy: "ui" },
  { id: "avatar", label: "Avatars", taxonomy: "ui" },
  { id: "badge", label: "Badges", taxonomy: "ui" },
  { id: "button", label: "Buttons", taxonomy: "ui" },
  { id: "calendar", label: "Calendars", taxonomy: "ui" },
  { id: "card", label: "Cards", taxonomy: "ui" },
  { id: "carousel", label: "Carousels", taxonomy: "ui" },
  { id: "data-visualization", label: "Charts & Data Viz", taxonomy: "ui" },
  { id: "checkbox", label: "Checkboxes", taxonomy: "ui" },
  { id: "cursor", label: "Cursors", taxonomy: "ui" },
  { id: "dashboard", label: "Dashboards", taxonomy: "ui" },
  { id: "date-picker", label: "Date Pickers", taxonomy: "ui" },
  { id: "modal", label: "Dialogs / Modals", taxonomy: "ui" },
  { id: "dropdown", label: "Dropdowns", taxonomy: "ui" },
  { id: "empty-state", label: "Empty States", taxonomy: "ui" },
  { id: "file-tree", label: "File Trees", taxonomy: "ui" },
  { id: "upload-download", label: "File Uploads", taxonomy: "ui" },
  { id: "form", label: "Forms", taxonomy: "ui" },
  { id: "globe", label: "Globes", taxonomy: "ui" },
  { id: "grid", label: "Grids & Bento", taxonomy: "ui" },
  { id: "icon", label: "Icons", taxonomy: "ui" },
  { id: "input", label: "Inputs", taxonomy: "ui" },
  { id: "link", label: "Links", taxonomy: "ui" },
  { id: "list", label: "Lists", taxonomy: "ui" },
  { id: "menu", label: "Menus", taxonomy: "ui" },
  { id: "notification", label: "Notifications", taxonomy: "ui" },
  { id: "number", label: "Numbers", taxonomy: "ui" },
  { id: "onboarding", label: "Onboarding", taxonomy: "ui" },
  { id: "pagination", label: "Paginations", taxonomy: "ui" },
  { id: "popover", label: "Popovers", taxonomy: "ui" },
  { id: "profile", label: "Profiles", taxonomy: "ui" },
  { id: "progress", label: "Progress", taxonomy: "ui" },
  { id: "radio-group", label: "Radio Groups", taxonomy: "ui" },
  { id: "search", label: "Search Bars", taxonomy: "ui" },
  { id: "select", label: "Selects", taxonomy: "ui" },
  { id: "sidebar", label: "Sidebars", taxonomy: "ui" },
  { id: "sign-in", label: "Sign Ins", taxonomy: "ui" },
  { id: "sign-up", label: "Sign ups", taxonomy: "ui" },
  { id: "slider", label: "Sliders", taxonomy: "ui" },
  { id: "spinner", label: "Spinner Loaders", taxonomy: "ui" },
  { id: "table", label: "Tables", taxonomy: "ui" },
  { id: "tabs", label: "Tabs", taxonomy: "ui" },
  { id: "chip", label: "Tags", taxonomy: "ui" },
  { id: "textarea", label: "Text Areas", taxonomy: "ui" },
  { id: "toast", label: "Toasts", taxonomy: "ui" },
  { id: "toggle", label: "Toggles", taxonomy: "ui" },
  { id: "tooltip", label: "Tooltips", taxonomy: "ui" },
];

const EXPECTED = 81;

function escapeHtml(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function stubHtml(label) {
  const safe = escapeHtml(label);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safe}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, -apple-system, sans-serif;
      background: #fafafa;
      color: #18181b;
    }
    main {
      max-width: 36rem;
      padding: 2rem;
      text-align: center;
    }
    h1 { font-size: 1.5rem; font-weight: 600; margin: 0 0 0.75rem; }
    .stub {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.5;
      color: #52525b;
    }
  </style>
</head>
<body>
  <main>
    <h1>${safe}</h1>
    <p class="stub">Stub preview — This category has a placeholder fixture until extract/sync fills a real package.</p>
  </main>
</body>
</html>
`;
}

if (CATALOG.length !== EXPECTED) {
  console.error(
    `Catalog length ${CATALOG.length} !== ${EXPECTED}. Fix CATALOG before generating.`,
  );
  process.exit(1);
}

const ids = new Set(CATALOG.map((e) => e.id));
if (ids.size !== CATALOG.length) {
  console.error("Duplicate ids in CATALOG");
  process.exit(1);
}

const fixturesRoot = path.join(root, "library", "fixtures");
const itemsRoot = path.join(root, "library", "items");
fs.mkdirSync(fixturesRoot, { recursive: true });
// Never delete library/items/ — sync-owned extracts (D-05)

const indexPath = path.join(root, "library", "index.json");

/** Preserve source:extract rows from an existing index (sync merge safety). */
function readPreservedExtracts() {
  if (!fs.existsSync(indexPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    const entries = Array.isArray(raw.entries) ? raw.entries : [];
    return entries.filter((e) => e && e.source === "extract");
  } catch {
    return [];
  }
}

const preservedExtracts = readPreservedExtracts();

/** @type {{ version: number, entries: Array<Record<string, unknown>> }} */
const index = { version: 2, entries: [] };

for (const entry of CATALOG) {
  const dir = path.join(fixturesRoot, entry.id);
  fs.mkdirSync(dir, { recursive: true });
  const relPath = path.posix.join("library", "fixtures", entry.id, "preview.html");
  const absPath = path.join(dir, "preview.html");
  fs.writeFileSync(absPath, stubHtml(entry.label), "utf8");
  index.entries.push({
    id: entry.id,
    label: entry.label,
    taxonomy: entry.taxonomy,
    taxonomyId: entry.id,
    source: "fixture",
    cloneSlug: null,
    path: relPath,
  });
}

// Merge preserved extracts after refreshed fixtures (never wipe sync rows)
for (const extract of preservedExtracts) {
  index.entries.push(extract);
}

fs.writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");

console.log(
  `Wrote ${CATALOG.length} fixtures + preserved ${preservedExtracts.length} extract(s) → library/index.json` +
    (fs.existsSync(itemsRoot) ? " (library/items/ untouched)" : ""),
);
process.exit(0);
