import type { CSSProperties } from "react";
import type {
  CharacterStyle,
  ColorRef,
  EditorialDocument,
  Frame,
  ObjectStyle,
  ParagraphStyle,
} from "@/lib/types";
import { ptToPx } from "@/lib/units";
import { resolveColorRef, type ColorContext } from "./colors";
import { resolveStyle } from "./resolve";

export interface ResolvedAppearance {
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  opacity: number;
  paragraph?: ParagraphStyle;
  character?: CharacterStyle;
  objectStyle?: ObjectStyle;
  paragraphCSS: CSSProperties;
  dependsOn: string[];
}

function styleArrayToMap<T extends { id: string }>(arr: T[]): Record<string, T> {
  return Object.fromEntries(arr.map((s) => [s.id, s]));
}

function collectStyleChain(
  id: string | undefined,
  map: Record<string, { id: string; basedOn?: string }>,
): string[] {
  const chain: string[] = [];
  const seen = new Set<string>();
  let current = id;
  while (current) {
    if (seen.has(current)) break;
    seen.add(current);
    chain.push(current);
    current = map[current]?.basedOn;
  }
  return chain;
}

export function resolveParagraphStyle(
  doc: EditorialDocument,
  styleId: string | undefined,
): { style: ParagraphStyle | undefined; dependsOn: string[] } {
  const map = styleArrayToMap(doc.paragraphStyles);
  const dependsOn = collectStyleChain(styleId, map).map((id) => `style:paragraph:${id}`);
  const style = resolveStyle(styleId, map);
  return { style, dependsOn };
}

export function resolveCharacterStyle(
  doc: EditorialDocument,
  styleId: string | undefined,
): { style: CharacterStyle | undefined; dependsOn: string[] } {
  const map = styleArrayToMap(doc.characterStyles);
  const dependsOn = collectStyleChain(styleId, map).map((id) => `style:character:${id}`);
  const style = resolveStyle(styleId, map);
  return { style, dependsOn };
}

export function resolveObjectStyle(
  doc: EditorialDocument,
  styleId: string | undefined,
): { style: ObjectStyle | undefined; dependsOn: string[] } {
  const map = styleArrayToMap(doc.objectStyles);
  const dependsOn = collectStyleChain(styleId, map).map((id) => `style:object:${id}`);
  const style = resolveStyle(styleId, map);
  return { style, dependsOn };
}

function pickColor(
  local: ColorRef | undefined,
  fromStyle: ColorRef | undefined,
  ctx: ColorContext,
  fallback: string,
): string {
  if (local !== undefined) return resolveColorRef(local, ctx);
  if (fromStyle !== undefined) return resolveColorRef(fromStyle, ctx);
  return fallback;
}

export function resolveFrameAppearance(
  doc: EditorialDocument,
  frame: Frame,
  zoom = 1,
): ResolvedAppearance {
  const ctx: ColorContext = {
    swatches: doc.swatches,
    tokens: doc.tokens,
    themes: doc.themes,
    activeThemeId: doc.activeThemeId,
  };

  const dependsOn: string[] = [`theme:${doc.activeThemeId}`];
  doc.swatches.forEach((s) => dependsOn.push(`swatch:${s.id}`));

  const { style: para, dependsOn: paraDeps } = resolveParagraphStyle(
    doc,
    frame.paragraphStyleId,
  );
  const { style: char, dependsOn: charDeps } = resolveCharacterStyle(
    doc,
    frame.characterStyleId,
  );
  const { style: obj, dependsOn: objDeps } = resolveObjectStyle(
    doc,
    frame.objectStyleId,
  );

  dependsOn.push(...paraDeps, ...charDeps, ...objDeps);

  const fill = pickColor(
    frame.fill,
    obj?.fill,
    ctx,
    frame.type === "text" ? "transparent" : "#E8E2D8",
  );
  const stroke = pickColor(
    frame.stroke,
    obj?.stroke,
    ctx,
    "transparent",
  );
  const strokeWidth = frame.strokeWidth ?? obj?.strokeWidth ?? 0;
  const cornerRadius = frame.cornerRadius ?? obj?.cornerRadius ?? 0;
  const opacity = frame.opacity ?? obj?.opacity ?? 1;

  const fontFamily =
    char?.fontFamily ?? para?.fontFamily ?? "Source Serif 4";
  const fontSize = char?.fontSize ?? para?.fontSize ?? 10;
  const fontWeight = char?.fontWeight ?? para?.fontWeight ?? 400;
  const textColor = char?.color
    ? resolveColorRef(char.color, ctx)
    : para?.color
      ? resolveColorRef(para.color, ctx)
      : resolveColorRef({ token: "ink" }, ctx);

  const paragraphCSS: CSSProperties = {
    fontFamily: `"${fontFamily}", Georgia, serif`,
    fontSize: ptToPx(fontSize, zoom),
    fontWeight,
    fontStyle: char?.italic ? "italic" : "normal",
    textDecoration: char?.underline ? "underline" : "none",
    lineHeight: para?.lineHeight ?? 1.4,
    letterSpacing: `${(para?.letterSpacing ?? 0) * fontSize * (96 / 72) * zoom}px`,
    textAlign: para?.textAlign ?? "left",
    color: textColor,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    margin: 0,
    padding: 0,
  };

  return {
    fill,
    stroke,
    strokeWidth,
    cornerRadius,
    opacity,
    paragraph: para,
    character: char,
    objectStyle: obj,
    paragraphCSS,
    dependsOn,
  };
}
