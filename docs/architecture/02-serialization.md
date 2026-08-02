# 02 — Document Serialization (`.pliego.json`)

## File envelope

```json
{
  "format": "pliego",
  "version": 1,
  "generator": "pliego@0.2.0",
  "savedAt": "2026-08-02T23:00:00.000Z",
  "document": { }
}
```

## Rules

1. **Stable IDs** — never regenerate on save.
2. **Normalized maps** — `objects`, `styles.*`, `swatches`, `assets` are objects keyed by ID.
3. **No computed fields** — resolved styles, layout boxes, folios are runtime-only.
4. **Assets** — linked assets store URI + metadata; embedded assets store content hash / blob ref.
5. **Migrations** — `migrate(doc, fromVersion → current)` runs on open.

## Asset references

```json
{
  "id": "asset_01",
  "kind": "image",
  "mode": "linked",
  "uri": "https://cdn.example/cover.jpg",
  "fileName": "cover.jpg",
  "widthPx": 4000,
  "heightPx": 3000,
  "mimeType": "image/jpeg",
  "contentHash": "sha256:…",
  "status": "ok"
}
```

## Export vs document

| Artifact | Contains |
|----------|----------|
| `.pliego.json` | Editable source of truth |
| Print PDF | Flattened production output |
| PNG/JPEG/SVG | Preview / digital slices |

## Compatibility

- v1 readers must ignore unknown fields.
- Breaking changes bump `version` and ship a migrator in `src/engine/document/serialization/migrate.ts`.
