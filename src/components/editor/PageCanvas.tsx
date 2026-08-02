"use client";

import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { Frame, FrameType, ResizeHandle, Tool } from "@/lib/types";
import { mmToPx, pxToMm } from "@/lib/units";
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

  const dragRef = useRef<{
    mode: "move" | "resize" | "pan" | "create";
    ids: string[];
    handle?: ResizeHandle;
    lastX: number;
    lastY: number;
    startX: number;
    startY: number;
    createType?: FrameType;
  } | null>(null);

  const pageW = mmToPx(doc.pageWidth, zoom);
  const pageH = mmToPx(doc.pageHeight, zoom);
  const frames = getPageFrames(doc, pageId);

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

      pushHistory();
      dragRef.current = {
        mode: "move",
        ids,
        lastX: e.clientX,
        lastY: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
      };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [tool, selectedIds, select, pushHistory, doc.layers],
  );

  const onResizePointerDown = useCallback(
    (e: ReactPointerEvent, frame: Frame, handle: ResizeHandle) => {
      e.stopPropagation();
      pushHistory();
      select([frame.id]);
      dragRef.current = {
        mode: "resize",
        ids: [frame.id],
        handle,
        lastX: e.clientX,
        lastY: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
      };
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [pushHistory, select],
  );

  const onPasteboardPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    const createType = toolToType[tool];

    if (tool === "hand") {
      dragRef.current = {
        mode: "pan",
        ids: [],
        lastX: e.clientX,
        lastY: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
      };
      return;
    }

    if (createType) {
      const pageEl = (e.currentTarget as HTMLElement).querySelector(
        "[data-page]",
      ) as HTMLElement | null;
      if (!pageEl) return;
      const rect = pageEl.getBoundingClientRect();
      const x = pxToMm(e.clientX - rect.left, zoom);
      const y = pxToMm(e.clientY - rect.top, zoom);
      if (x < 0 || y < 0 || x > doc.pageWidth || y > doc.pageHeight) {
        clearSelection();
        return;
      }
      createFrame(createType, x, y);
      return;
    }

    clearSelection();
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dxPx = e.clientX - drag.lastX;
    const dyPx = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    if (drag.mode === "pan") {
      setPan(panX + dxPx, panY + dyPx);
      return;
    }

    const dx = pxToMm(dxPx, zoom);
    const dy = pxToMm(dyPx, zoom);

    if (drag.mode === "move") {
      moveFrames(drag.ids, dx, dy);
    } else if (drag.mode === "resize" && drag.handle) {
      resizeFrame(drag.ids[0], drag.handle, dx, dy);
    }
  };

  const onPointerUp = () => {
    if (dragRef.current) {
      persist();
      dragRef.current = null;
    }
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 30% 20%, #d9d3c8 0%, #c4bdb0 45%, #b7b0a3 100%)",
        cursor: tool === "hand" ? "grab" : tool === "select" ? "default" : "crosshair",
      }}
      onPointerDown={onPasteboardPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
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
            // allow create on page surface
            if (toolToType[tool]) {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              const x = pxToMm(e.clientX - rect.left, zoom);
              const y = pxToMm(e.clientY - rect.top, zoom);
              const type = toolToType[tool]!;
              createFrame(type, x, y);
            } else if (tool === "select") {
              e.stopPropagation();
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
