"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from "react";
import type { Frame, ResizeHandle } from "@/lib/types";
import { mmToPx } from "@/lib/units";
import { useFrameAppearance } from "@/hooks/useFrameAppearance";
import { useEditorStore } from "@/store/editor-store";

interface Props {
  frame: Frame;
  zoom: number;
  selected: boolean;
  onPointerDown: (e: PointerEvent, frame: Frame) => void;
  onResizePointerDown: (
    e: PointerEvent,
    frame: Frame,
    handle: ResizeHandle,
  ) => void;
}

const HANDLES: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

export function FrameView({
  frame,
  zoom,
  selected,
  onPointerDown,
  onResizePointerDown,
}: Props) {
  const editingTextId = useEditorStore((s) => s.editingTextId);
  const setEditingText = useEditorStore((s) => s.setEditingText);
  const updateFrame = useEditorStore((s) => s.updateFrame);
  const doc = useEditorStore((s) => s.doc);
  const layer = doc.layers.find((l) => l.id === frame.layerId);
  const textRef = useRef<HTMLDivElement>(null);
  const editing = editingTextId === frame.id;
  const appearance = useFrameAppearance(frame, zoom);

  useEffect(() => {
    if (editing && textRef.current) {
      textRef.current.innerText = frame.content ?? "";
      textRef.current.focus();
    }
  }, [editing, frame.content, frame.id]);

  if (!frame.visible || layer?.visible === false) return null;

  const x = mmToPx(frame.x, zoom);
  const y = mmToPx(frame.y, zoom);
  const w = mmToPx(frame.width, zoom);
  const h = mmToPx(frame.height, zoom);
  const fromMaster = !!frame.fromMaster;
  const locked = frame.locked || !!layer?.locked || fromMaster;
  const shapeRadius = mmToPx(appearance.cornerRadius, zoom);

  return (
    <div
      data-frame-id={frame.id}
      className={`absolute ${locked ? "cursor-default" : "cursor-move"} ${
        selected ? "z-30" : "z-20"
      }`}
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: appearance.opacity,
        transform: frame.rotation ? `rotate(${frame.rotation}deg)` : undefined,
        outline: selected
          ? "1.5px solid #2F5D50"
          : fromMaster
            ? "1px dashed rgba(107,115,108,0.45)"
            : "1px solid transparent",
        outlineOffset: 0,
      }}
      onPointerDown={(e) => onPointerDown(e, frame)}
      onDoubleClick={(e) => {
        if (frame.type === "text" && !locked) {
          e.stopPropagation();
          setEditingText(frame.id);
          requestAnimationFrame(() => textRef.current?.focus());
        }
      }}
    >
      {frame.type === "rect" || frame.type === "line" ? (
        <div
          className="h-full w-full"
          style={{
            background:
              appearance.fill === "transparent"
                ? "transparent"
                : appearance.fill,
            border:
              appearance.strokeWidth > 0 &&
              appearance.stroke !== "transparent"
                ? `${mmToPx(appearance.strokeWidth, zoom)}px solid ${appearance.stroke}`
                : undefined,
            borderRadius: shapeRadius,
          }}
        />
      ) : null}

      {frame.type === "ellipse" ? (
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              appearance.fill === "transparent"
                ? "transparent"
                : appearance.fill,
            border:
              appearance.strokeWidth > 0 &&
              appearance.stroke !== "transparent"
                ? `${mmToPx(appearance.strokeWidth, zoom)}px solid ${appearance.stroke}`
                : undefined,
          }}
        />
      ) : null}

      {frame.type === "image" ? (
        <div
          className="h-full w-full overflow-hidden"
          style={{
            background: appearance.fill,
            border:
              appearance.strokeWidth > 0 &&
              appearance.stroke !== "transparent"
                ? `${mmToPx(appearance.strokeWidth, zoom)}px solid ${appearance.stroke}`
                : undefined,
            borderRadius: shapeRadius,
          }}
        >
          {frame.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={frame.src}
              alt={frame.name}
              draggable={false}
              className="pointer-events-none h-full w-full select-none"
              style={{ objectFit: frame.objectFit ?? "cover" }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] tracking-wide text-[#6B736C]">
              Sin imagen
            </div>
          )}
        </div>
      ) : null}

      {frame.type === "text" ? (
        <div
          ref={textRef}
          className={`h-full w-full overflow-hidden outline-none ${
            editing ? "cursor-text ring-1 ring-[#2F5D50]/50" : ""
          }`}
          style={{
            ...appearance.paragraphCSS,
            background:
              appearance.fill !== "transparent"
                ? appearance.fill
                : "transparent",
            border:
              appearance.strokeWidth > 0 &&
              appearance.stroke !== "transparent"
                ? `${mmToPx(appearance.strokeWidth, zoom)}px solid ${appearance.stroke}`
                : undefined,
            padding: mmToPx(1.5, zoom),
          }}
          contentEditable={editing}
          suppressContentEditableWarning
          onBlur={(e) => {
            updateFrame(frame.id, { content: e.currentTarget.innerText });
            setEditingText(null);
          }}
          onPointerDown={(e) => {
            if (editing) e.stopPropagation();
          }}
        >
          {!editing ? frame.content : undefined}
        </div>
      ) : null}

      {selected && !locked && (
        <>
          {HANDLES.map((handle) => {
            const size = 10;
            const style: CSSProperties = {
              width: size,
              height: size,
              position: "absolute",
              background: "#F7F3EC",
              border: "1.5px solid #2F5D50",
              borderRadius: 1,
              zIndex: 40,
            };
            if (handle.includes("n")) style.top = -size / 2;
            if (handle.includes("s")) style.bottom = -size / 2;
            if (handle.includes("w")) style.left = -size / 2;
            if (handle.includes("e")) style.right = -size / 2;
            if (handle === "n" || handle === "s") {
              style.left = "50%";
              style.marginLeft = -size / 2;
              style.cursor = "ns-resize";
            }
            if (handle === "e" || handle === "w") {
              style.top = "50%";
              style.marginTop = -size / 2;
              style.cursor = "ew-resize";
            }
            if (handle === "nw" || handle === "se") style.cursor = "nwse-resize";
            if (handle === "ne" || handle === "sw") style.cursor = "nesw-resize";

            return (
              <div
                key={handle}
                style={style}
                onPointerDown={(e) => onResizePointerDown(e, frame, handle)}
              />
            );
          })}
        </>
      )}
    </div>
  );
}
