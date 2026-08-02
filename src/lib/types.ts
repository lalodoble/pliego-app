export type Tool =
  | "select"
  | "hand"
  | "text"
  | "image"
  | "rect"
  | "ellipse"
  | "line";

export type FrameType = "text" | "image" | "rect" | "ellipse" | "line";

export type TextAlign = "left" | "center" | "right" | "justify";

export interface ParagraphStyle {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number; // pt
  fontWeight: number;
  lineHeight: number; // multiplier
  letterSpacing: number; // em
  textAlign: TextAlign;
  color: string;
  spaceAfter: number; // pt
}

export interface CharacterStyle {
  id: string;
  name: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  italic?: boolean;
  underline?: boolean;
  color?: string;
}

export interface ObjectStyle {
  id: string;
  name: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  cornerRadius: number;
}

export interface ColorSwatch {
  id: string;
  name: string;
  hex: string;
}

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface DocumentGrid {
  columns: number;
  gutter: number; // mm
  marginTop: number;
  marginRight: number;
  marginBottom: number;
  marginLeft: number;
  baselineIncrement: number; // pt
  showColumnGuides: boolean;
  showMargins: boolean;
  showBaseline: boolean;
  showRulers: boolean;
}

export interface Frame {
  id: string;
  type: FrameType;
  name: string;
  x: number; // mm
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  visible: boolean;
  layerId: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  objectStyleId?: string;
  paragraphStyleId?: string;
  characterStyleId?: string;
  content?: string;
  src?: string;
  objectFit?: "cover" | "contain" | "fill";
  fromMaster?: boolean;
  masterFrameId?: string;
}

export interface MasterPage {
  id: string;
  name: string;
  frameIds: string[];
}

export interface Page {
  id: string;
  name: string;
  masterId?: string;
  frameIds: string[];
}

export interface EditorialDocument {
  id: string;
  name: string;
  pageWidth: number; // mm
  pageHeight: number; // mm
  grid: DocumentGrid;
  pages: Page[];
  masters: MasterPage[];
  layers: Layer[];
  frames: Record<string, Frame>;
  paragraphStyles: ParagraphStyle[];
  characterStyles: CharacterStyle[];
  objectStyles: ObjectStyle[];
  swatches: ColorSwatch[];
}

export type ResizeHandle =
  | "nw"
  | "n"
  | "ne"
  | "e"
  | "se"
  | "s"
  | "sw"
  | "w";
