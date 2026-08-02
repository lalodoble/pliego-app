# 07 — Performance Strategy

## Targets

| Scenario | Expectation |
|----------|-------------|
| 300-page book | Open < 2s from IndexedDB checkpoint |
| Pan/zoom | 60fps with visible pages only |
| Style change affecting 5k frames | < 100ms resolve + dirty paint |
| Undo | Instant for last 100 ops |

## Techniques

### 1. Viewport virtualization
Only pages near the viewport build scene graphs. Offscreen pages keep data only.

### 2. Spatial index
Per-page R-tree / grid hash for hit-testing and culling.

### 3. Style memoization
`ResolvedStyleCache` keyed by `(styleId, localHash, tokenGeneration)`.

### 4. Structural sharing
Immer (or equivalent) so unchanged page subtrees keep reference equality.

### 5. Patch history
Store inverse patches, not full document clones. Checkpoints every N ops.

### 6. Asset decoding cache
Images decoded once; GPU/canvas bitmaps pooled; thumbnails for navigator.

### 7. LOD
At zoom < 25%, rasterize static pages to tiles; skip baseline grids text glyphs.

### 8. Workers
Text shaping, PDF export, GREP styles, TOC generation off main thread.

### 9. Incremental serialization
Autosave dirty pages/objects only when cloud sync lands.

## Budgets (engineering)

- Main-thread script per frame: < 8ms
- Scene rebuild for one page: < 4ms typical
- Max history patches retained: 500 (+ checkpoints)
