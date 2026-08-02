# 03 — Global Style System & Inheritance

## Highest priority

Changing a style updates every linked element instantly. Instances never store full style copies unless overridden.

## Style kinds

| Kind | Applies to |
|------|------------|
| Paragraph | Text runs / frames |
| Character | Inline ranges |
| Nested / GREP | Auto character application |
| Object | Frames, shapes, groups |
| Table / Cell | Tables |
| Effect presets | Shadows, strokes (referenced) |
| Tokens | Colors, spacing, type ramps |

## Inheritance chain

```
Root style → basedOn… → Style → Instance local delta → Resolved style
```

```ts
function resolveStyle<T>(
  id: StyleId,
  sheet: StyleMap<T>,
  local?: DeepPartial<T>,
  cache: StyleCache
): T {
  const chain = collectBasedOnChain(id, sheet); // root → leaf
  const base = chain.reduce((acc, s) => mergeStyle(acc, s), defaults<T>());
  return local ? mergeStyle(base, local) : base;
}
```

## Tokens & swatches

- Swatches are named color references (`swatchId`), not raw hex in styles when possible.
- Design tokens (`--ink`, `--body-size`) can bind style fields for themes.
- Themes swap token values; styles stay stable.

## Invalidation

Style edits emit tags:

- `style:<id>`
- `style-tree:<rootId>`
- `token:<id>`
- `swatch:<id>`

Render/text caches subscribe to tags and drop only affected entries.

## Non-destructive overrides

- Clear override → falls back to style.
- “Break link” converts resolved values into a local delta and clears `styleId` (explicit, rare).
- Master object overrides follow the same delta model.
