# Phase 3: Sync & Cross-Clone Library - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md.

**Date:** 2026-07-19
**Phase:** 03-sync-cross-clone-library
**Areas discussed:** ids, fixtures, browse, sync-cli, preview, needs-review

---

## Library ids

| Option | Selected |
|--------|----------|
| Clone-scoped composite `{cloneSlug}--{hubLocalId}` | ✓ |
| Taxonomy slot only | |
| Hybrid taxonomy + composite | |

## Fixtures policy

| Option | Selected |
|--------|----------|
| Supersede fixtures when typed extracts exist | ✓ |
| Hard replace / delete fixtures | |
| Alongside forever | |

## Browse UX

| Option | Selected |
|--------|----------|
| Taxonomy sidebar + multi-extract list per type | ✓ |
| Library-first home grid | |
| Taxonomy 1:1 primary only | |

## Sync CLI

| Option | Selected |
|--------|----------|
| `sync <hub...> [--clone]`; replace-by-id; orphan purge per clone | ✓ |
| Config file of hubs | |
| Keep orphans until --prune | |

## Preview serving

| Option | Selected |
|--------|----------|
| Honor entry.path + sibling static assets | ✓ |
| Inline CSS/assets at sync | |

## needs-review on sync

| Option | Selected |
|--------|----------|
| Sync needs-review into library with chip | ✓ |
| Hub-only until typed | |

## Deferred Ideas

- Config-file hub lists, Phase 4 docs, v2 extract features
