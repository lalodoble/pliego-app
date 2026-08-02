import type { ColorRef, ColorSwatch, DesignToken, DocumentTheme } from "@/lib/types";

export interface ColorContext {
  swatches: ColorSwatch[];
  tokens: DesignToken[];
  themes: DocumentTheme[];
  activeThemeId: string;
}

export function isSwatchRef(ref: ColorRef): ref is { swatchId: string } {
  return typeof ref === "object" && ref !== null && "swatchId" in ref;
}

export function isTokenRef(ref: ColorRef): ref is { token: string } {
  return typeof ref === "object" && ref !== null && "token" in ref;
}

export function resolveTokenValue(
  tokenId: string,
  ctx: ColorContext,
): string | number | undefined {
  const theme = ctx.themes.find((t) => t.id === ctx.activeThemeId);
  if (theme?.overrides[tokenId] !== undefined) {
    return theme.overrides[tokenId];
  }
  const token = ctx.tokens.find((t) => t.id === tokenId);
  return token?.value;
}

export function resolveColorRef(ref: ColorRef | undefined, ctx: ColorContext): string {
  if (!ref) return "transparent";
  if (typeof ref === "string") return ref;
  if (isSwatchRef(ref)) {
    const sw = ctx.swatches.find((s) => s.id === ref.swatchId);
    return sw?.hex ?? "#000000";
  }
  if (isTokenRef(ref)) {
    const value = resolveTokenValue(ref.token, ctx);
    if (value === undefined) return "#000000";
    if (typeof value === "number") return String(value);
    if (value.startsWith("#") || value === "transparent") return value;
    return resolveColorRef({ swatchId: value }, ctx);
  }
  return "#000000";
}

export function colorRefLabel(
  ref: ColorRef | undefined,
  ctx: ColorContext,
): string {
  if (!ref) return "—";
  if (typeof ref === "string") return ref;
  if (isSwatchRef(ref)) {
    return ctx.swatches.find((s) => s.id === ref.swatchId)?.name ?? "Muestra";
  }
  if (isTokenRef(ref)) {
    return ctx.tokens.find((t) => t.id === ref.token)?.name ?? ref.token;
  }
  return "—";
}
