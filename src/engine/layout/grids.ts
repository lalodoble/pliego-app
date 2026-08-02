import type { BoxInsets } from "../core/geometry";
import type { ColumnGrid } from "../document/types";

export interface ColumnGuide {
  x: number;
  width: number;
}

export function computeColumnGuides(
  pageWidth: number,
  margin: BoxInsets,
  columns: ColumnGrid,
): ColumnGuide[] {
  const contentW = pageWidth - margin.left - margin.right;
  const gutters = Math.max(0, columns.count - 1) * columns.gutter;
  const colW = (contentW - gutters) / Math.max(1, columns.count);
  return Array.from({ length: columns.count }, (_, i) => ({
    x: margin.left + i * (colW + columns.gutter),
    width: colW,
  }));
}

export function computeBaselineYs(
  pageHeight: number,
  margin: BoxInsets,
  incrementPt: number,
  ptToDocUnit: (pt: number) => number,
): number[] {
  const step = ptToDocUnit(incrementPt);
  const ys: number[] = [];
  for (let y = margin.top; y < pageHeight - margin.bottom; y += step) {
    ys.push(y);
  }
  return ys;
}

export interface SnapResult {
  x: number;
  y: number;
  snappedX: boolean;
  snappedY: boolean;
}

export function snapToGuides(
  x: number,
  y: number,
  guidesX: number[],
  guidesY: number[],
  threshold: number,
): SnapResult {
  let outX = x;
  let outY = y;
  let snappedX = false;
  let snappedY = false;
  for (const gx of guidesX) {
    if (Math.abs(x - gx) <= threshold) {
      outX = gx;
      snappedX = true;
      break;
    }
  }
  for (const gy of guidesY) {
    if (Math.abs(y - gy) <= threshold) {
      outY = gy;
      snappedY = true;
      break;
    }
  }
  return { x: outX, y: outY, snappedX, snappedY };
}
