# 21st.dev Components Sidebar Clone

Local learning clone of the [21st.dev community components sidebar](https://21st.dev/community/components/featured).

## Run

```bash
cd demo
npm install
npm run dev
```

## Reusable folders

| Folder | Role |
|--------|------|
| `src/components/sidebar-logo` | Brand mark |
| `src/components/sidebar-search` | Search trigger + `/` shortcut |
| `src/components/sidebar-nav-item` | Single nav row |
| `src/components/sidebar-section` | Section heading + list |
| `src/components/sidebar-category-item` | Category row with count / New badge |
| `src/components/sidebar-agents-card` | Bottom agents promo card |
| `src/components/components-sidebar` | Composer |
| `src/data/categories.ts` | Category data |

Copy any folder + `lib/cn.ts` / `lib/icons.ts` as needed into another React + Tailwind app.

## Notes

- Visual/faithful local clone — do not redeploy publicly as 21st
- Icons approximated with lucide-react (original uses lucide + custom SVGs)
- Logo is a text mark (`21ST`); original uses a custom SVG wordmark
- Search filters categories live; `/` focuses search; Esc clears
- Close collapses to a narrow rail; reopen from the rail button
- Motion: panel/rail enter, staggered filter rows, agents card expand, active press feedback; respects `prefers-reduced-motion`
