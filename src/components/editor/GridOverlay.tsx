"use client";

import type { DocumentGrid } from "@/lib/types";
import { mmToPx, ptToPx } from "@/lib/units";

interface Props {
  widthMm: number;
  heightMm: number;
  grid: DocumentGrid;
  zoom: number;
}

export function GridOverlay({ widthMm, heightMm, grid, zoom }: Props) {
  const w = mmToPx(widthMm, zoom);
  const h = mmToPx(heightMm, zoom);
  const mt = mmToPx(grid.marginTop, zoom);
  const mr = mmToPx(grid.marginRight, zoom);
  const mb = mmToPx(grid.marginBottom, zoom);
  const ml = mmToPx(grid.marginLeft, zoom);
  const gutter = mmToPx(grid.gutter, zoom);
  const contentW = w - ml - mr;
  const colW =
    (contentW - gutter * Math.max(0, grid.columns - 1)) /
    Math.max(1, grid.columns);

  const baselines: number[] = [];
  if (grid.showBaseline) {
    const step = ptToPx(grid.baselineIncrement, zoom);
    for (let y = mt; y < h - mb; y += step) baselines.push(y);
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-10"
      width={w}
      height={h}
      aria-hidden
    >
      {grid.showMargins && (
        <rect
          x={ml}
          y={mt}
          width={contentW}
          height={h - mt - mb}
          fill="none"
          stroke="rgba(47, 93, 80, 0.35)"
          strokeWidth={1}
          strokeDasharray="4 3"
        />
      )}
      {grid.showColumnGuides &&
        Array.from({ length: grid.columns }).map((_, i) => {
          const x = ml + i * (colW + gutter);
          return (
            <g key={i}>
              <rect
                x={x}
                y={mt}
                width={colW}
                height={h - mt - mb}
                fill="rgba(47, 93, 80, 0.04)"
                stroke="rgba(47, 93, 80, 0.28)"
                strokeWidth={1}
              />
            </g>
          );
        })}
      {baselines.map((y) => (
        <line
          key={y}
          x1={ml}
          x2={w - mr}
          y1={y}
          y2={y}
          stroke="rgba(166, 93, 63, 0.18)"
          strokeWidth={1}
        />
      ))}
    </svg>
  );
}
