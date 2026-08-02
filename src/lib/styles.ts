import type { CSSProperties } from "react";
import type {
  CharacterStyle,
  Frame,
  ParagraphStyle,
} from "./types";
import { ptToPx } from "./units";

export function paragraphCSS(
  style: ParagraphStyle | undefined,
  char: CharacterStyle | undefined,
  zoom: number,
  fillOverride?: string,
): CSSProperties {
  const fontFamily =
    char?.fontFamily ?? style?.fontFamily ?? "Source Serif 4, Georgia, serif";
  const fontSize = char?.fontSize ?? style?.fontSize ?? 10;
  const fontWeight = char?.fontWeight ?? style?.fontWeight ?? 400;
  const color = char?.color ?? (fillOverride && fillOverride !== "transparent"
    ? fillOverride
    : undefined) ?? style?.color ?? "#1A2228";

  return {
    fontFamily: `"${fontFamily}", Georgia, serif`,
    fontSize: ptToPx(fontSize, zoom),
    fontWeight,
    fontStyle: char?.italic ? "italic" : "normal",
    textDecoration: char?.underline ? "underline" : "none",
    lineHeight: style?.lineHeight ?? 1.4,
    letterSpacing: `${(style?.letterSpacing ?? 0) * fontSize * (96 / 72) * zoom}px`,
    textAlign: style?.textAlign ?? "left",
    color,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    margin: 0,
    padding: 0,
  };
}

export function resolveParagraph(
  frame: Frame,
  styles: ParagraphStyle[],
): ParagraphStyle | undefined {
  return styles.find((s) => s.id === frame.paragraphStyleId);
}

export function resolveCharacter(
  frame: Frame,
  styles: CharacterStyle[],
): CharacterStyle | undefined {
  return styles.find((s) => s.id === frame.characterStyleId);
}
