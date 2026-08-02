import type {
  AssetId,
  ComponentId,
  DocumentId,
  LayerId,
  MasterId,
  ObjectId,
  PageId,
  SectionId,
  StyleId,
  SwatchId,
  VariableId,
} from "../core/ids";
import type { BoxInsets, Point } from "../core/geometry";
import type { Unit } from "../core/units";
import type { StyleSheet, EngineColorRef } from "../styles/types";

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten";

export type ObjectType =
  | "text"
  | "image"
  | "rect"
  | "ellipse"
  | "path"
  | "group"
  | "table"
  | "line";

export interface DocumentMeta {
  author?: string;
  createdAt: string;
  modifiedAt: string;
  keywords?: string[];
}

export interface ColumnGrid {
  count: number;
  gutter: number;
}

export interface Layer {
  id: LayerId;
  name: string;
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface Section {
  id: SectionId;
  name: string;
  startPageId: PageId;
  pageNumberStart?: number;
  pageNumberStyle: "arabic" | "roman" | "alpha";
  prefix?: string;
  includeInTOC: boolean;
}

export interface MasterOverride {
  masterObjectId: ObjectId;
  /** sparse local object patch or detach */
  detached?: boolean;
  patch?: Partial<PageObject>;
}

export interface Page {
  id: PageId;
  name: string;
  sectionId?: SectionId;
  masterId?: MasterId;
  width: number;
  height: number;
  margin: BoxInsets;
  columns: ColumnGrid;
  objectIds: ObjectId[];
  overrides: MasterOverride[];
}

export interface MasterPage {
  id: MasterId;
  name: string;
  basedOn?: MasterId;
  width: number;
  height: number;
  margin: BoxInsets;
  columns: ColumnGrid;
  objectIds: ObjectId[];
  isPrimary: boolean;
}

export interface EffectShadow {
  kind: "shadow";
  x: number;
  y: number;
  blur: number;
  color: string;
  opacity: number;
}

export type Effect = EffectShadow;

export interface ObjectBase {
  id: ObjectId;
  name: string;
  type: ObjectType;
  layerId: LayerId;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  skewX: number;
  skewY: number;
  transformOrigin: Point;
  opacity: number;
  blendMode: BlendMode;
  locked: boolean;
  visible: boolean;
  objectStyleId?: StyleId;
  localStyle?: Record<string, unknown>;
  effects?: Effect[];
  fromMaster?: boolean;
  masterObjectId?: ObjectId;
}

export interface TextFrame extends ObjectBase {
  type: "text";
  paragraphStyleId?: StyleId;
  characterStyleId?: StyleId;
  content: string;
  /** future: rich spans model */
  spans?: TextSpan[];
}

export interface TextSpan {
  start: number;
  end: number;
  characterStyleId?: StyleId;
  local?: Record<string, unknown>;
}

export interface ImageFrame extends ObjectBase {
  type: "image";
  assetId?: AssetId;
  /** temporary / demo URI when asset not registered */
  src?: string;
  fit: "content" | "fill" | "stretch" | "proportional";
  crop?: { x: number; y: number; scale: number };
}

export interface ShapeObject extends ObjectBase {
  type: "rect" | "ellipse" | "line";
  fill?: EngineColorRef;
  stroke?: EngineColorRef;
  strokeWidth?: number;
  cornerRadius?: number;
}

export interface PathObject extends ObjectBase {
  type: "path";
  d: string;
  fill?: EngineColorRef;
  stroke?: EngineColorRef;
  strokeWidth?: number;
}

export interface GroupObject extends ObjectBase {
  type: "group";
  childIds: ObjectId[];
}

export interface TableObject extends ObjectBase {
  type: "table";
  rows: number;
  cols: number;
  tableStyleId?: StyleId;
  cells: TableCell[];
}

export interface TableCell {
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
  cellStyleId?: StyleId;
  content: string;
}

export type PageObject =
  | TextFrame
  | ImageFrame
  | ShapeObject
  | PathObject
  | GroupObject
  | TableObject;

export interface Swatch {
  id: SwatchId;
  name: string;
  space: "rgb" | "cmyk" | "lab";
  value: string; // #hex for rgb MVP; future components array
}

export interface AssetRef {
  id: AssetId;
  kind: "image" | "font" | "icon" | "other";
  mode: "linked" | "embedded";
  uri?: string;
  fileName?: string;
  mimeType?: string;
  widthPx?: number;
  heightPx?: number;
  contentHash?: string;
  status: "ok" | "missing" | "modified" | "loading";
}

export interface TextVariable {
  id: VariableId;
  kind: "text";
  name: string;
  value: string;
}

export interface NumberVariable {
  id: VariableId;
  kind: "number";
  name: string;
  value: number;
}

export interface ComponentDef {
  id: ComponentId;
  name: string;
  objectIds: ObjectId[];
}

export interface PliegoDocument {
  id: DocumentId;
  name: string;
  units: Unit;
  colorMode: "rgb" | "cmyk";
  facingPages: boolean;
  startPageNumber: number;
  bleed: BoxInsets;
  slug: BoxInsets;
  safeArea: BoxInsets;
  sections: Section[];
  masters: MasterPage[];
  pages: Page[];
  layers: Layer[];
  objects: Record<string, PageObject>;
  styles: StyleSheet;
  swatches: Record<string, Swatch>;
  variables: Record<string, TextVariable | NumberVariable>;
  assets: Record<string, AssetRef>;
  components: Record<string, ComponentDef>;
  meta: DocumentMeta;
}

export interface PliegoFile {
  format: "pliego";
  version: number;
  generator: string;
  savedAt: string;
  document: PliegoDocument;
}

export const PLIEGO_FORMAT_VERSION = 1;
