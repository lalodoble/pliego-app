export type Unit = "mm" | "in" | "pt" | "px";

/** Screen CSS pixels at 96 DPI. */
export function toPx(value: number, unit: Unit, zoom = 1): number {
  switch (unit) {
    case "mm":
      return (value / 25.4) * 96 * zoom;
    case "in":
      return value * 96 * zoom;
    case "pt":
      return value * (96 / 72) * zoom;
    case "px":
      return value * zoom;
  }
}

export function fromPx(px: number, unit: Unit, zoom = 1): number {
  switch (unit) {
    case "mm":
      return (px / (96 * zoom)) * 25.4;
    case "in":
      return px / (96 * zoom);
    case "pt":
      return px / ((96 / 72) * zoom);
    case "px":
      return px / zoom;
  }
}

export const PAGE_PRESETS = [
  { name: "A4", width: 210, height: 297, unit: "mm" as const },
  { name: "A5", width: 148, height: 210, unit: "mm" as const },
  { name: "Letter", width: 215.9, height: 279.4, unit: "mm" as const },
  { name: "Tabloid", width: 279.4, height: 431.8, unit: "mm" as const },
] as const;
