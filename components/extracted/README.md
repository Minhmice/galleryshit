# Extracted components (future)

Place React (or package) ports of skill-extracted components here, keyed to `components.md` / `src/data/taxonomy.ts` ids.

## Layout

| Folder | Source |
|--------|--------|
| `top/` | Top nav (Featured, Newest, Top Authors) |
| `marketing/` | Marketing Blocks |
| `ui/` | UI Components |

Each taxonomy id is a folder. Drop extracts under:

```
src/components/extracted/{bucket}/{taxonomyId}/{localSlug}/
```

Gallery chrome lives in `../gallery/`. Shared primitives live in `../ui/`.
Synced preview packages still live under repo-root `library/` — this tree is for **in-app React ports**, not the iframe HTML packages.
