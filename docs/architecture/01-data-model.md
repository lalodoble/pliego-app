# 01 — Document Data Model

## Principles

- **Normalized**: objects, styles, assets live in ID maps; pages/masters hold ordered ID lists.
- **Referential**: frames reference styles/assets by ID; never embed full style trees.
- **Versioned**: every file declares `format` + `version` for migrations.
- **Print-aware**: bleed, slug, safe area, facing pages exist in v1 even if UI is partial.

## Top-level document

```ts
interface PliegoDocument {
  id: DocumentId;
  name: string;
  units: "mm" | "in" | "pt" | "px";
  colorMode: "rgb" | "cmyk"; // cmyk reserved
  facingPages: boolean;
  startPageNumber: number;
  bleed: BoxInsets;   // mm
  slug: BoxInsets;
  safeArea: BoxInsets;
  presets: DocumentPresetRef[];
  sections: Section[];
  masters: MasterPage[];
  pages: Page[];
  layers: Layer[];
  objects: Record<ObjectId, PageObject>;
  styles: StyleSheet;
  swatches: Record<SwatchId, Swatch>;
  variables: Record<VariableId, TextVariable | NumberVariable>;
  assets: Record<AssetId, AssetRef>;
  components: Record<ComponentId, ComponentDef>;
  meta: DocumentMeta;
}
```

## Pages & masters

```ts
interface Page {
  id: PageId;
  name: string;
  sectionId?: SectionId;
  masterId?: MasterId;
  width: number;   // allows alternate sizes
  height: number;
  margin: BoxInsets;
  columns: ColumnGrid;
  objectIds: ObjectId[]; // z-order bottom → top
  overrides: MasterOverride[]; // detached/overridden master items
}

interface MasterPage {
  id: MasterId;
  name: string;
  basedOn?: MasterId; // master inheritance
  width: number;
  height: number;
  margin: BoxInsets;
  columns: ColumnGrid;
  objectIds: ObjectId[];
  isPrimary: boolean;
}
```

## Objects

Discriminated union, all share `ObjectBase`:

```ts
interface ObjectBase {
  id: ObjectId;
  name: string;
  type: ObjectType;
  layerId: LayerId;
  x: number; y: number;
  width: number; height: number;
  rotation: number;
  skewX: number; skewY: number;
  transformOrigin: Point; // 0..1
  opacity: number;
  blendMode: BlendMode;
  locked: boolean;
  visible: boolean;
  objectStyleId?: StyleId;
  localStyle?: ObjectStyleDelta; // sparse override
  effects?: Effect[];
  fromMaster?: boolean;
  masterObjectId?: ObjectId;
}

type PageObject =
  | TextFrame
  | ImageFrame
  | ShapeObject
  | PathObject
  | GroupObject
  | TableObject;
```

## Sections & numbering

```ts
interface Section {
  id: SectionId;
  name: string;
  startPageId: PageId;
  pageNumberStart?: number;
  pageNumberStyle: "arabic" | "roman" | "alpha";
  prefix?: string;
  includeInTOC: boolean;
}
```

## Why this scales

- Page with 200 objects stores ~200 IDs + shared style refs, not 200 style copies.
- Master changes propagate by reference; page overrides are explicit detach records.
- Alternate layouts / multiple sizes are first-class page geometry fields.
