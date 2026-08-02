import type { StyleId, SwatchId } from "../core/ids";

export type TextAlign = "left" | "center" | "right" | "justify";

export type EngineColorRef =
  | string
  | { swatchId: SwatchId | string }
  | { token: string };

export interface ParagraphStyle {
  id: StyleId;
  name: string;
  basedOn?: StyleId;
  fontFamily: string;
  fontSize: number; // pt
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number; // tracking in em
  wordSpacing?: number;
  textAlign: TextAlign;
  color: EngineColorRef;
  spaceBefore: number;
  spaceAfter: number;
  firstLineIndent: number;
  hyphenate: boolean;
  keepWithNext: boolean;
  widows: number;
  orphans: number;
  dropCap?: { chars: number; lines: number };
  baselineShift: number;
  openType?: Record<string, boolean>;
}

export interface CharacterStyle {
  id: StyleId;
  name: string;
  basedOn?: StyleId;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  italic?: boolean;
  underline?: boolean;
  color?: EngineColorRef;
  kerning?: number;
  tracking?: number;
  baselineShift?: number;
  openType?: Record<string, boolean>;
}

export interface ObjectStyle {
  id: StyleId;
  name: string;
  basedOn?: StyleId;
  fill: EngineColorRef | "transparent";
  stroke: EngineColorRef | "transparent";
  strokeWidth: number;
  opacity: number;
  cornerRadius: number;
  blendMode?: string;
}

export interface TableStyle {
  id: StyleId;
  name: string;
  basedOn?: StyleId;
  borderColor: string;
  borderWidth: number;
  alternatingFill?: string;
}

export interface CellStyle {
  id: StyleId;
  name: string;
  basedOn?: StyleId;
  fill?: string;
  padding: number;
  paragraphStyleId?: StyleId;
}

export interface DesignToken {
  id: string;
  name: string;
  value: string | number;
  group?: string;
}

export interface StyleSheet {
  paragraph: Record<string, ParagraphStyle>;
  character: Record<string, CharacterStyle>;
  object: Record<string, ObjectStyle>;
  table: Record<string, TableStyle>;
  cell: Record<string, CellStyle>;
  tokens: Record<string, DesignToken>;
}
