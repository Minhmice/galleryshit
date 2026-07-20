# Graph Report - .  (2026-07-20)

## Corpus Check
- 42 files · ~22,159 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 81 nodes · 115 edges · 11 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## God Nodes (most connected - your core abstractions)
1. `GET()` - 6 edges
2. `onKeyDown()` - 4 edges
3. `getLibraryIndex()` - 4 edges
4. `getEntry()` - 4 edges
5. `close()` - 3 edges
6. `navigateTo()` - 3 edges
7. `hasTraversal()` - 3 edges
8. `isAllowedPreviewId()` - 3 edges
9. `setOpen()` - 2 edges
10. `onKeyDown()` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities

### Community 0 - "Community 0"
Cohesion: 0.15
Nodes (2): onKeyDown(), setOpen()

### Community 1 - "Community 1"
Cohesion: 0.14
Nodes (2): onKeyDown(), setOpen()

### Community 2 - "Community 2"
Cohesion: 0.2
Nodes (0): 

### Community 3 - "Community 3"
Cohesion: 0.31
Nodes (6): getEntry(), getLibraryIndex(), hasTraversal(), indexPath(), isAllowedPreviewId(), listLibraryIds()

### Community 4 - "Community 4"
Cohesion: 0.43
Nodes (6): buildCatalog(), close(), isTypingTarget(), navigateTo(), onKeyDown(), taxonomyItems()

### Community 5 - "Community 5"
Cohesion: 0.29
Nodes (2): activeIdFromPath(), GalleryShell()

### Community 6 - "Community 6"
Cohesion: 0.52
Nodes (6): contentTypeFor(), GET(), hasUnsafeAssetSegments(), html404(), isInsideRoot(), soft404()

### Community 7 - "Community 7"
Cohesion: 1.0
Nodes (0): 

### Community 8 - "Community 8"
Cohesion: 1.0
Nodes (0): 

### Community 9 - "Community 9"
Cohesion: 1.0
Nodes (0): 

### Community 10 - "Community 10"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **Thin community `Community 7`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 8`** (1 nodes): `next.config.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 9`** (1 nodes): `vite.config.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 10`** (1 nodes): `main.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._