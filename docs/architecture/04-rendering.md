# 04 — Rendering Engine & Pipeline

## Goals

- Desktop-class pan/zoom smoothness
- Accurate print geometry (mm/pt)
- DOM for text editing; canvas for page chrome & images (hybrid)
- Swap backends without changing document model

## Pipeline stages

```mermaid
flowchart LR
  A[Document + Selection + Viewport] --> B[Page Window]
  B --> C[Resolve Styles]
  C --> D[Build Scene Graph]
  D --> E[Cull + LOD]
  E --> F[Backend Paint]
  F --> G[Overlay: handles guides snap]
```

1. **Page Window** — which pages intersect the viewport (virtualization).
2. **Resolve Styles** — cached resolved styles for visible objects.
3. **Scene Graph** — drawable nodes with world transforms.
4. **Cull + LOD** — skip offscreen; simplify at low zoom.
5. **Backend Paint** — DOM / Canvas / Export.
6. **Overlay** — selection, guides, snap (never baked into objects).

## Scene node (runtime only)

```ts
interface SceneNode {
  objectId: ObjectId;
  pageId: PageId;
  world: AffineTransform;
  bounds: Rect;
  resolved: ResolvedAppearance;
  drawable: DrawableKind;
  z: number;
  interactive: boolean;
}
```

## Backends

| Backend | Use |
|---------|-----|
| `DomBackend` | MVP + text editing caret |
| `CanvasBackend` (Konva) | Production page paint |
| `ExportBackend` | PDF/SVG/raster |

## Text strategy

- Display: shaped runs from text engine (initially CSS approximation).
- Edit: activate DOM contenteditable / custom editor on double-click.
- Commit: map DOM → text model spans → document command.

## Threading (future)

- Layout/text shaping in a Web Worker.
- Main thread only composites & hits-tests.
