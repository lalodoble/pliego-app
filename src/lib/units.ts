/** Convert millimeters to CSS pixels at 96 DPI (screen). */
export function mmToPx(mm: number, zoom = 1): number {
  return (mm / 25.4) * 96 * zoom;
}

export function pxToMm(px: number, zoom = 1): number {
  return (px / (96 * zoom)) * 25.4;
}

export function ptToPx(pt: number, zoom = 1): number {
  return pt * (96 / 72) * zoom;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundMm(value: number, precision = 2): number {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

export const PAGE_PRESETS = [
  { name: "A4", width: 210, height: 297 },
  { name: "A5", width: 148, height: 210 },
  { name: "Letter", width: 215.9, height: 279.4 },
  { name: "Tabloid", width: 279.4, height: 431.8 },
  { name: "Square 210", width: 210, height: 210 },
] as const;
