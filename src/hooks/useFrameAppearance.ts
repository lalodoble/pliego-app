"use client";

import { useMemo } from "react";
import type { Frame } from "@/lib/types";
import { resolveAppearance } from "@/store/style-engine";
import { useEditorStore } from "@/store/editor-store";

export function useFrameAppearance(frame: Frame, zoom: number) {
  const doc = useEditorStore((s) => s.doc);
  const styleEpoch = useEditorStore((s) => s.styleEpoch);

  return useMemo(
    () => resolveAppearance(doc, frame, zoom, styleEpoch),
    [doc, frame, zoom, styleEpoch],
  );
}

export function useOptionalFrameAppearance(
  frame: Frame | undefined,
  zoom: number,
) {
  const doc = useEditorStore((s) => s.doc);
  const styleEpoch = useEditorStore((s) => s.styleEpoch);

  return useMemo(() => {
    if (!frame) return null;
    return resolveAppearance(doc, frame, zoom, styleEpoch);
  }, [doc, frame, zoom, styleEpoch]);
}
