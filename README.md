# Pliego

Professional **web editorial publishing** platform — magazines, books, catalogs, newspapers, brochures. Style-driven, multi-page, production-oriented (InDesign-class workflow in the browser).

> Guiding principle: **any global change should be possible from a single place.**

## Docs

- [Project brief](./docs/PROJECT_BRIEF.md)
- [Architecture index](./docs/architecture/README.md)
- [Roadmap](./docs/architecture/08-roadmap.md)

## Development

```bash
npm install
npm run dev
```

- Landing: http://localhost:3000
- Studio: http://localhost:3000/editor

## Architecture (engine first)

Core lives in `src/engine/` (UI-agnostic):

| Module | Role |
|--------|------|
| `document` | Pages, masters, sections, `.pliego.json` |
| `styles` | Inheritance, tokens, resolution cache |
| `state` | Commands + patch history |
| `render` | Scene pipeline + backends |
| `layout` | Grids, guides, snap |
| `plugins` | Extensibility host |
| `export` | PDF / SVG / raster registry |

The React editor under `src/components/editor` is the current shell (MVP). New features should land in the engine, then wire through adapters.

## MVP capabilities (shipping now)

- Multi-page docs, master pages, layers
- Text / image / shape frames
- Paragraph, character, object styles
- Column + baseline grids
- Color swatches, local persistence, JSON save/open

## Shortcuts

| Key | Action |
|-----|--------|
| V / H / T / I / R / E / L | Tools |
| ⌘/Ctrl Z · Y | Undo / redo |
| ⌘/Ctrl D | Duplicate |
| Del | Delete |
| Arrows (+ Shift) | Nudge 1 mm / 5 mm |
| ⌘/Ctrl + wheel | Zoom |
