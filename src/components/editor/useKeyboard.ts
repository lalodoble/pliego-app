"use client";

import { useEffect } from "react";
import type { Tool } from "@/lib/types";
import { useEditorStore } from "@/store/editor-store";

const toolKeys: Record<string, Tool> = {
  v: "select",
  h: "hand",
  t: "text",
  i: "image",
  r: "rect",
  e: "ellipse",
  l: "line",
};

export function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT");

      const mod = e.metaKey || e.ctrlKey;
      const store = useEditorStore.getState();

      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        store.undo();
        return;
      }
      if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        e.preventDefault();
        store.redo();
        return;
      }
      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        store.duplicateSelected();
        return;
      }
      if (mod && e.key === "=") {
        e.preventDefault();
        store.setZoom(store.zoom * 1.1);
        return;
      }
      if (mod && e.key === "-") {
        e.preventDefault();
        store.setZoom(store.zoom / 1.1);
        return;
      }

      if (typing) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        store.deleteSelected();
        return;
      }
      if (e.key === "Escape") {
        store.clearSelection();
        store.setTool("select");
        store.setEditingText(null);
        return;
      }

      const tool = toolKeys[e.key.toLowerCase()];
      if (tool && !mod) {
        e.preventDefault();
        store.setTool(tool);
      }

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        if (!store.selectedIds.length) return;
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const dx =
          e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy =
          e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        store.pushHistory();
        store.moveFrames(store.selectedIds, dx, dy);
        store.persist();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
