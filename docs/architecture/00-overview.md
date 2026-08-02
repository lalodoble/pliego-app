# 00 — Architecture Overview

## Goal

Build **Pliego** as a modular, high-performance editorial publishing engine with a thin React shell. The engine must outlive any single UI toolkit and remain fast for 300+ page documents.

## Layered system

```mermaid
flowchart TB
  subgraph shell [App Shell - React]
    UI[Panels / Tools / Inspector]
    CmdPalette[Command Palette]
  end

  subgraph engine [Engine - UI agnostic]
    State[State + Commands + History]
    Doc[Document Model]
    Styles[Style Resolver]
    Layout[Layout / Grids / Snap]
    Text[Text Engine]
    Render[Render Pipeline]
    Assets[Asset Registry]
    Plugins[Plugin Host]
    Export[Export Pipeline]
  end

  subgraph backends [Backends]
    DOM[DOM Text Editor]
    Canvas[Canvas Scene - Konva later]
    PDF[PDF / Raster Export]
  end

  UI --> State
  CmdPalette --> State
  State --> Doc
  State --> Styles
  Doc --> Styles
  Doc --> Layout
  Doc --> Text
  Styles --> Render
  Layout --> Render
  Text --> Render
  Render --> DOM
  Render --> Canvas
  Export --> PDF
  Plugins --> State
  Plugins --> Doc
  Assets --> Doc
```

## Design rules

| Rule | Meaning |
|------|---------|
| Normalize by ID | Pages, objects, styles, assets are maps keyed by stable IDs |
| Sparse overrides | Instances store deltas, not full style copies |
| Commands, not patches-of-UI | All mutations go through command objects |
| Resolve lazily | Style/layout resolution is cached and invalidated by tags |
| Virtualize viewport | Only visible pages/objects enter the drawable list |
| Engine owns truth | React components are views over engine state |

## Package map (`src/engine`)

| Module | Responsibility |
|--------|----------------|
| `core` | IDs, units, geometry, shared primitives |
| `document` | Pages, masters, sections, serialization |
| `styles` | Inheritance, tokens, resolution |
| `layout` | Grids, guides, snap, alignment |
| `text` | Typography model + text engine interface |
| `render` | Scene graph, pipeline, backends |
| `state` | Store, selection, history, commands |
| `assets` | Linked/embedded asset registry |
| `plugins` | Plugin API + host lifecycle |
| `export` | PDF/SVG/raster export interfaces |

## Migration from MVP

The current DOM editor (`src/components/editor`, `src/store`) remains the interactive shell. New work lands in `src/engine/*`. Adapters bridge MVP ↔ engine until the canvas renderer replaces DOM page painting.

## Phase gate

**No major feature UI until:**

1. Document schema v1 frozen
2. Style resolver implemented
3. Command + history path in place
4. Render pipeline interface stable
5. Plugin host bootstrapped
