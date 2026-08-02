# 05 — State Management

## Why not “one giant Zustand doc blob forever”

Full-document snapshots in undo history explode memory at 300 pages. Pliego uses:

1. **Normalized document store**
2. **Commands** as the only mutation API
3. **Patch / inverse-patch history** (Immer patches or custom ops)
4. **Ephemeral UI state** separate from document truth

## Stores

| Store | Persisted? | Contents |
|-------|------------|----------|
| `DocumentStore` | Yes | `PliegoDocument` |
| `HistoryStore` | Session | patch stacks |
| `SelectionStore` | No | selected IDs, editing text id |
| `ViewportStore` | No | zoom, pan, active page |
| `UiStore` | Partial | panels, tool, theme |
| `AssetStore` | Yes (refs) | registry + load status |

## Command pattern

```ts
interface Command {
  id: string;
  label: string;
  do(ctx: EngineContext): void;
  // history captured via patches automatically
}
```

Examples: `UpdateParagraphStyle`, `MoveObjects`, `ApplyMaster`, `InsertPage`, `RelinkAsset`.

## Transactional edits

Drag/resize:

1. `beginTransaction("move")` on pointerdown
2. Many ephemeral updates (no history spam)
3. `commitTransaction()` → one history entry

## Autosave & versions

- Debounced serialize to `localStorage` / IndexedDB / cloud.
- Version history stores compact patches + periodic checkpoints.
- Collaboration later: CRDT or OT on the same command/op layer.
