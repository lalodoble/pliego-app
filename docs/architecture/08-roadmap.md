# 08 — Implementation Roadmap

Build in this order. Do not skip foundations for shiny UI.

## Phase 0 — Foundations (current)

- [x] Architecture docs
- [x] Document model types
- [x] Serialization envelope + migrator stub
- [x] Style inheritance resolver + cache
- [x] Patch history
- [x] Command pattern
- [x] Render pipeline interface
- [x] Plugin host
- [x] Export registry
- [ ] Bridge MVP store → engine document
- [ ] IndexedDB persistence

## Phase 1 — Style-driven core

- [ ] Paragraph / character / object styles fully wired in UI
- [ ] Swatch references instead of raw colors
- [ ] Design tokens + theme swap
- [ ] Style change invalidates scene cache only

## Phase 2 — Pages & layout

- [ ] Facing pages, sections, bleed/slug UI
- [ ] Master inheritance + overrides
- [ ] Rulers, smart guides, snap
- [ ] Multi-page navigator virtualization

## Phase 3 — Typography engine

- [ ] Rich text spans model
- [ ] Nested / GREP styles
- [ ] Hyphenation + justification
- [ ] Baseline grid adherence
- [ ] Find & replace typography

## Phase 4 — Objects & images

- [ ] Groups, paths, transforms origin
- [ ] Linked assets + relink
- [ ] Non-destructive crop
- [ ] Effects (shadows)

## Phase 5 — Tables & automation

- [ ] Table/cell styles
- [ ] TOC, running headers, variables
- [ ] Data merge CSV

## Phase 6 — Canvas renderer & export

- [ ] Konva/Canvas backend
- [ ] Print PDF exporter
- [ ] SVG / raster export

## Phase 7 — Collaboration & AI (future)

- [ ] Real-time ops
- [ ] Comments / versions
- [ ] AI layout assists as plugins
