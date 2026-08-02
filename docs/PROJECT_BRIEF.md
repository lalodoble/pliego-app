# Pliego — AI Project Brief

> Professional web editorial publishing platform. Not an image editor. Not a presentation tool. A desktop-class DTP application for magazines, books, catalogs, newspapers, brochures, manuals and reports.

## Guiding principle

**Any global change should be possible from a single place.** Users must never manually edit hundreds of pages or objects. Everything is style-driven and reusable.

## Priorities

1. Architecture foundations (this phase)
2. Global style system + typography engine
3. Layout / grids / masters / pages
4. Objects, images, tables
5. Editorial automation
6. Export / print readiness
7. Collaboration & AI (future)

## Stack

- React + TypeScript (Next.js app shell)
- Modular `src/engine/*` core (UI-agnostic)
- Canvas rendering target (Konva/Fabric later); DOM for text editing MVP
- Normalized JSON document format (`.pliego.json`)
- Command-based state + patch history for scale
- Plugin host from day one

See [architecture/00-overview.md](./architecture/00-overview.md).
