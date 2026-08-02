"use client";

import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { Frame, FrameType, ResizeHandle, Tool } from "@/lib/types";
import { mmToPx, pxToMm, roundMm } from "@/lib/units";
import { snapToGuides, computeColumnGuides } from "@/engine/layout/grids";
import { getPageFrames, useEditorStore } from "@/store/editor-store";
import { FrameView } from "./FrameView";
import { GridOverlay } from "./GridOverlay";

const toolToType: Partial<Record<Tool, FrameType>> = {
  text: "text",
  image: "image",
  rect: "rect",
  ellipse: "ellipse",
  line: "line",
};

const SNAP_THRESHOLD_MM = 1.2;

export function PageCanvas() {
  const doc = useEditorStore((s) => s.doc);
  const pageId = useEditorStore((s) => s.pageId);
  const zoom = useEditorStore((s) => s.zoom);
  const panX = useEditorStore((s) => s.panX);
  const panY = useEditorStore((s) => s.panY);
  const tool = useEditorStore((s) => s.tool);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const select = useEditorStore((s) => s.select);
  const clearSelection = useEditorStore((s) => s.clearSelection);
  const createFrame = useEditorStore((s) => s.createFrame);
  const moveFrames = useEditorStore((s) => s.moveFrames);
  const resizeFrame = useEditorStore((s) => s.resizeFrame);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const persist = useEditorStore((s) => s.persist);
  const setPan = useEditorStore((s) => s.setPan);
  const setTool = useEditorStore((s) => s.setTool);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    mode: "move" | "resize" | "pan";
    ids: string[];
    handle?: ResizeHandle;
    lastX: number;
    lastY: number;
    moved: boolean;
  } | null>(null);

  const pageW = mmToPx(doc.pageWidth, zoom);
  const pageH = mmToPx(doc.pageHeight, zoom);
  const frames = getPageFrames(doc, pageId);

  const snapGuidesX = useCallback(() => {
    const cols = computeColumnGuides(doc.pageWidth, {
      top: doc.grid.marginTop,
      right: doc.grid.marginRight,
      bottom: doc.grid.marginBottom,
      left: doc.grid.marginLeft,
    }, { count: doc.grid.columns, gutter: doc.grid.gutter });
    return [
      doc.grid.marginLeft,
      doc.pageWidth - doc.grid.marginRight,
      ...cols.flatMap((c) => [c.x, c.x + c.width]),
    ];
  }, [doc]);

  const snapGuidesY = useCallback(
    () => [
      doc.grid.marginTop,
      doc.pageHeight - doc.grid.marginBottom,
      doc.pageHeight / 2,
    ],
    [doc],
  );

  const endDrag = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.moved) persist();
    dragRef.current = null;
  }, [persist]);

  const onFramePointerDown = useCallback(
    (e: ReactPointerEvent, frame: Frame) => {
      e.stopPropagation();
      if (tool === "hand") return;
      if (frame.fromMaster || frame.locked) {
        select([frame.id], e.shiftKey);
        return;
      }
      const layer = doc.layers.find((l) => l.id === frame.layerId);
      if (layer?.locked) return;

      const ids =
        selectedIds.includes(frame.id) && !e.shiftKey
          ? selectedIds
          : e.shiftKey
            ? [...new Set([...selectedIds, frame.id])]
            : [frame.id];
      select(ids, false);

      if (tool !== "select") return;

      e.preventDefault();
      surfaceRef.current?.setPointerCapture(e.pointerId);
      pushHistory();
      dragRef.current = {
        mode: "move",
        ids,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
    },
    [tool, selectedIds, select, pushHistory, doc.layers],
  );

  const onResizePointerDown = useCallback(
    (e: ReactPointerEvent, frame: Frame, handle: ResizeHandle) => {
      e.stopPropagation();
      e.preventDefault();
      surfaceRef.current?.setPointerCapture(e.pointerId);
      pushHistory();
      select([frame.id]);
      dragRef.current = {
        mode: "resize",
        ids: [frame.id],
        handle,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
    },
    [pushHistory, select],
  );

  const onSurfacePointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    const createType = toolToType[tool];

    if (tool === "hand") {
      surfaceRef.current?.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: "pan",
        ids: [],
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false,
      };
      return;
    }

    if (createType) return;
    if (e.target === e.currentTarget) clearSelection();
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    const dxPx = e.clientX - drag.lastX;
    const dyPx = e.clientY - drag.lastY;
    if (dxPx === 0 && dyPx === 0) return;

    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.moved = true;

    if (drag.mode === "pan") {
      const { panX: px, panY: py } = useEditorStore.getState();
      setPan(px + dxPx, py + dyPx);
      return;
    }

    let dx = pxToMm(dxPx, zoom);
    let dy = pxToMm(dyPx, zoom);

    if (drag.mode === "move" && doc.grid.showColumnGuides) {
      const primary = doc.frames[drag.ids[0]];
      if (primary) {
        const snapped = snapToGuides(
          primary.x + dx,
          primary.y + dy,
          snapGuidesX(),
          snapGuidesY(),
          SNAP_THRESHOLD_MM,
        );
        dx = roundMm(snapped.x - primary.x);
        dy = roundMm(snapped.y - primary.y);
      }
    }

    if (drag.mode === "move") {
      moveFrames(drag.ids, dx, dy);
    } else if (drag.mode === "resize" && drag.handle) {
      resizeFrame(drag.ids[0], drag.handle, dx, dy);
    }
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    if (surfaceRef.current?.hasPointerCapture(e.pointerId)) {
      surfaceRef.current.releasePointerCapture(e.pointerId);
    }
    endDrag();
  };

  return (
    <div
      ref={surfaceRef}
      className="relative h-full w-full overflow-hidden touch-none select-none"
      style={{
        background:
          "radial-gradient(ellipse at 30% 20%, #d9d3c8 0%, #c4bdb0 45%, #b7b0a3 100%)",
        cursor:
          tool === "hand" ? "grab" : tool === "select" ? "default" : "crosshair",
      }}
      onPointerDown={onSurfacePointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={endDrag}
      onWheel={(e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const store = useEditorStore.getState();
          store.setZoom(store.zoom * (e.deltaY > 0 ? 0.92 : 1.08));
        }
      }}
      onDoubleClick={() => {
        if (tool !== "select") setTool("select");
      }}
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          transform: `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px))`,
        }}
      >
        <div
          data-page
          className="relative shadow-[0_24px_60px_rgba(26,34,40,0.28)]"
          style={{
            width: pageW,
            height: pageH,
            background: "#F7F3EC",
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (toolToType[tool]) {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = pxToMm(e.clientX - rect.left, zoom);
              const y = pxToMm(e.clientY - rect.top, zoom);
              createFrame(toolToType[tool]!, x, y);
            } else if (tool === "select") {
              clearSelection();
            }
          }}
        >
          <GridOverlay
            widthMm={doc.pageWidth}
            heightMm={doc.pageHeight}
            grid={doc.grid}
            zoom={zoom}
          />
          {frames.map((frame) => (
            <FrameView
              key={`${pageId}-${frame.id}-${frame.fromMaster ? "m" : "p"}`}
              frame={frame}
              zoom={zoom}
              selected={selectedIds.includes(frame.id)}
              onPointerDown={onFramePointerDown}
              onResizePointerDown={onResizePointerDown}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
