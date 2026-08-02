"use client";

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { nanoid } from "nanoid";
import type {
  EditorialDocument,
  Frame,
  FrameType,
  ParagraphStyle,
  ObjectStyle,
  CharacterStyle,
  ColorSwatch,
  Tool,
  ResizeHandle,
  DocumentGrid,
} from "@/lib/types";
import { createBlankDocument, createDemoDocument } from "@/lib/demo-document";
import { migrateDocument, loadFromIndexedDB, saveToIndexedDB } from "@/lib/migrate-document";
import { clamp, roundMm } from "@/lib/units";
import {
  bumpDocRevision,
  invalidateAllStyles,
  invalidateStyle,
  invalidateSwatch,
  invalidateTheme,
} from "@/store/style-engine";

const HISTORY_LIMIT = 60;
const STORAGE_KEY = "pliego-document-v1";

type HistorySnap = EditorialDocument;

interface EditorState {
  doc: EditorialDocument;
  pageId: string;
  selectedIds: string[];
  tool: Tool;
  zoom: number;
  panX: number;
  panY: number;
  editingTextId: string | null;
  past: HistorySnap[];
  future: HistorySnap[];
  hydrated: boolean;

  hydrate: () => void;
  persist: () => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  setTool: (tool: Tool) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  selectPage: (pageId: string) => void;
  select: (ids: string[], additive?: boolean) => void;
  clearSelection: () => void;
  setEditingText: (id: string | null) => void;

  renameDocument: (name: string) => void;
  updateGrid: (patch: Partial<DocumentGrid>) => void;
  setPageSize: (width: number, height: number) => void;

  addPage: (afterId?: string) => void;
  duplicatePage: (pageId: string) => void;
  deletePage: (pageId: string) => void;
  renamePage: (pageId: string, name: string) => void;
  applyMaster: (pageId: string, masterId: string | undefined) => void;

  addLayer: () => void;
  renameLayer: (layerId: string, name: string) => void;
  toggleLayerVisible: (layerId: string) => void;
  toggleLayerLocked: (layerId: string) => void;
  reorderLayer: (layerId: string, direction: -1 | 1) => void;

  createFrame: (
    type: FrameType,
    x: number,
    y: number,
    width?: number,
    height?: number,
    extras?: Partial<Frame>,
  ) => string;
  updateFrame: (id: string, patch: Partial<Frame>) => void;
  updateFrames: (ids: string[], patch: Partial<Frame>) => void;
  moveFrames: (ids: string[], dx: number, dy: number) => void;
  resizeFrame: (
    id: string,
    handle: ResizeHandle,
    dx: number,
    dy: number,
  ) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  bringForward: () => void;
  sendBackward: () => void;
  assignLayer: (frameIds: string[], layerId: string) => void;

  applyParagraphStyle: (styleId: string) => void;
  applyObjectStyle: (styleId: string) => void;
  applyCharacterStyle: (styleId: string) => void;
  applySwatchFill: (swatchId: string) => void;
  applySwatchStroke: (swatchId: string) => void;

  setTheme: (themeId: string) => void;
  updateToken: (tokenId: string, value: string | number) => void;

  styleEpoch: number;
  editingStyle: { kind: "paragraph" | "character" | "object"; id: string } | null;

  setEditingStyle: (
    style: { kind: "paragraph" | "character" | "object"; id: string } | null,
  ) => void;

  upsertParagraphStyle: (style: ParagraphStyle) => void;
  upsertObjectStyle: (style: ObjectStyle) => void;
  upsertCharacterStyle: (style: CharacterStyle) => void;
  addSwatch: (swatch?: Partial<ColorSwatch>) => void;
  updateSwatch: (id: string, patch: Partial<ColorSwatch>) => void;
  deleteStyle: (
    kind: "paragraph" | "character" | "object" | "swatch",
    id: string,
  ) => void;

  loadDemo: () => void;
  newDocument: () => void;
  exportJSON: () => string;
  importJSON: (raw: string) => boolean;
}

function cloneDoc(doc: EditorialDocument): EditorialDocument {
  return structuredClone(doc);
}

function defaultSize(type: FrameType): { width: number; height: number } {
  switch (type) {
    case "text":
      return { width: 60, height: 30 };
    case "image":
      return { width: 70, height: 50 };
    case "line":
      return { width: 60, height: 0.35 };
    default:
      return { width: 40, height: 40 };
  }
}

function frameName(type: FrameType, n: number): string {
  const labels: Record<FrameType, string> = {
    text: "Texto",
    image: "Imagen",
    rect: "Rectángulo",
    ellipse: "Elipse",
    line: "Línea",
  };
  return `${labels[type]} ${n}`;
}

export const useEditorStore = create<EditorState>()(
  immer((set, get) => {
    const demo = createDemoDocument();
    return {
      doc: demo,
      pageId: demo.pages[0].id,
      selectedIds: [],
      tool: "select",
      zoom: 0.85,
      panX: 0,
      panY: 0,
      editingTextId: null,
      past: [],
      future: [],
      hydrated: false,
      styleEpoch: 0,
      editingStyle: null,

      setEditingStyle: (style) =>
        set((s) => {
          s.editingStyle = style;
          if (style) {
            s.selectedIds = [];
            s.editingTextId = null;
          }
        }),

      hydrate: () => {
        if (typeof window === "undefined") return;
        void (async () => {
          try {
            const idbDoc = await loadFromIndexedDB();
            if (idbDoc?.pages?.length && idbDoc.frames) {
              const doc = migrateDocument(idbDoc);
              invalidateAllStyles();
              set((s) => {
                s.doc = doc;
                s.pageId = doc.pages[0].id;
                s.selectedIds = [];
                s.hydrated = true;
                s.styleEpoch += 1;
              });
              return;
            }
          } catch {
            /* indexeddb unavailable */
          }
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
              const parsed = migrateDocument(JSON.parse(raw) as EditorialDocument);
              if (parsed?.pages?.length && parsed.frames) {
                invalidateAllStyles();
                set((s) => {
                  s.doc = parsed;
                  s.pageId = parsed.pages[0].id;
                  s.selectedIds = [];
                  s.hydrated = true;
                  s.styleEpoch += 1;
                });
                return;
              }
            }
          } catch {
            /* ignore corrupt storage */
          }
          set((s) => {
            s.hydrated = true;
          });
        })();
      },

      persist: () => {
        if (typeof window === "undefined") return;
        const doc = get().doc;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
        } catch {
          /* quota */
        }
        void saveToIndexedDB(doc).catch(() => {
          /* indexeddb unavailable */
        });
      },

      pushHistory: () => {
        set((s) => {
          s.past.push(cloneDoc(s.doc));
          if (s.past.length > HISTORY_LIMIT) s.past.shift();
          s.future = [];
        });
      },

      undo: () => {
        const { past, doc } = get();
        if (!past.length) return;
        const prev = past[past.length - 1];
        set((s) => {
          s.future.unshift(cloneDoc(doc));
          s.past.pop();
          s.doc = cloneDoc(prev);
          s.selectedIds = s.selectedIds.filter((id) => !!s.doc.frames[id]);
          if (!s.doc.pages.find((p) => p.id === s.pageId)) {
            s.pageId = s.doc.pages[0]?.id ?? "";
          }
        });
        get().persist();
      },

      redo: () => {
        const { future, doc } = get();
        if (!future.length) return;
        const next = future[0];
        set((s) => {
          s.past.push(cloneDoc(doc));
          s.future.shift();
          s.doc = cloneDoc(next);
          s.selectedIds = s.selectedIds.filter((id) => !!s.doc.frames[id]);
        });
        get().persist();
      },

      setTool: (tool) =>
        set((s) => {
          s.tool = tool;
          if (tool !== "select") s.editingTextId = null;
        }),

      setZoom: (zoom) =>
        set((s) => {
          s.zoom = clamp(zoom, 0.15, 4);
        }),

      setPan: (x, y) =>
        set((s) => {
          s.panX = x;
          s.panY = y;
        }),

      selectPage: (pageId) =>
        set((s) => {
          if (!s.doc.pages.find((p) => p.id === pageId)) return;
          s.pageId = pageId;
          s.selectedIds = [];
          s.editingTextId = null;
        }),

      select: (ids, additive) =>
        set((s) => {
          if (additive) {
            const setIds = new Set(s.selectedIds);
            ids.forEach((id) => {
              if (setIds.has(id)) setIds.delete(id);
              else setIds.add(id);
            });
            s.selectedIds = [...setIds];
          } else {
            s.selectedIds = ids;
          }
          s.editingTextId = null;
          if (ids.length) s.editingStyle = null;
        }),

      clearSelection: () =>
        set((s) => {
          s.selectedIds = [];
          s.editingTextId = null;
        }),

      setEditingText: (id) =>
        set((s) => {
          s.editingTextId = id;
          if (id) s.selectedIds = [id];
        }),

      renameDocument: (name) => {
        get().pushHistory();
        set((s) => {
          s.doc.name = name;
        });
        get().persist();
      },

      updateGrid: (patch) => {
        get().pushHistory();
        set((s) => {
          Object.assign(s.doc.grid, patch);
        });
        get().persist();
      },

      setPageSize: (width, height) => {
        get().pushHistory();
        set((s) => {
          s.doc.pageWidth = width;
          s.doc.pageHeight = height;
        });
        get().persist();
      },

      addPage: (afterId) => {
        get().pushHistory();
        const newId = nanoid(10);
        set((s) => {
          const idx = afterId
            ? s.doc.pages.findIndex((p) => p.id === afterId)
            : s.doc.pages.length - 1;
          const masterId = s.doc.masters[0]?.id;
          const page = {
            id: newId,
            name: `Página ${s.doc.pages.length + 1}`,
            masterId,
            frameIds: [] as string[],
          };
          s.doc.pages.splice(idx + 1, 0, page);
          s.pageId = newId;
          s.selectedIds = [];
        });
        get().persist();
      },

      duplicatePage: (pageId) => {
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === pageId);
          if (!page) return;
          const newPageId = nanoid(10);
          const newFrameIds: string[] = [];
          page.frameIds.forEach((fid) => {
            const src = s.doc.frames[fid];
            if (!src || src.fromMaster) return;
            const nid = nanoid(10);
            s.doc.frames[nid] = {
              ...structuredClone(src),
              id: nid,
              name: `${src.name} copia`,
            };
            newFrameIds.push(nid);
          });
          const idx = s.doc.pages.findIndex((p) => p.id === pageId);
          s.doc.pages.splice(idx + 1, 0, {
            id: newPageId,
            name: `${page.name} copia`,
            masterId: page.masterId,
            frameIds: newFrameIds,
          });
          s.pageId = newPageId;
        });
        get().persist();
      },

      deletePage: (pageId) => {
        if (get().doc.pages.length <= 1) return;
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === pageId);
          if (!page) return;
          page.frameIds.forEach((fid) => {
            delete s.doc.frames[fid];
          });
          s.doc.pages = s.doc.pages.filter((p) => p.id !== pageId);
          if (s.pageId === pageId) s.pageId = s.doc.pages[0].id;
          s.selectedIds = [];
        });
        get().persist();
      },

      renamePage: (pageId, name) => {
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === pageId);
          if (page) page.name = name;
        });
        get().persist();
      },

      applyMaster: (pageId, masterId) => {
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === pageId);
          if (page) page.masterId = masterId;
        });
        get().persist();
      },

      addLayer: () => {
        get().pushHistory();
        set((s) => {
          const order = s.doc.layers.length;
          s.doc.layers.push({
            id: nanoid(10),
            name: `Capa ${order + 1}`,
            visible: true,
            locked: false,
            order,
          });
        });
        get().persist();
      },

      renameLayer: (layerId, name) => {
        get().pushHistory();
        set((s) => {
          const layer = s.doc.layers.find((l) => l.id === layerId);
          if (layer) layer.name = name;
        });
        get().persist();
      },

      toggleLayerVisible: (layerId) => {
        get().pushHistory();
        set((s) => {
          const layer = s.doc.layers.find((l) => l.id === layerId);
          if (layer) layer.visible = !layer.visible;
        });
        get().persist();
      },

      toggleLayerLocked: (layerId) => {
        get().pushHistory();
        set((s) => {
          const layer = s.doc.layers.find((l) => l.id === layerId);
          if (layer) layer.locked = !layer.locked;
        });
        get().persist();
      },

      reorderLayer: (layerId, direction) => {
        get().pushHistory();
        set((s) => {
          const sorted = [...s.doc.layers].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((l) => l.id === layerId);
          const swap = idx + direction;
          if (idx < 0 || swap < 0 || swap >= sorted.length) return;
          const tmp = sorted[idx].order;
          sorted[idx].order = sorted[swap].order;
          sorted[swap].order = tmp;
        });
        get().persist();
      },

      createFrame: (type, x, y, width, height, extras) => {
        get().pushHistory();
        const nid = nanoid(10);
        const size = defaultSize(type);
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === s.pageId);
          if (!page) return;
          const layer =
            [...s.doc.layers].sort((a, b) => b.order - a.order).find((l) => !l.locked) ??
            s.doc.layers[0];
          const count =
            Object.values(s.doc.frames).filter((f) => f.type === type).length +
            1;
          const para = s.doc.paragraphStyles[0];
          const obj = s.doc.objectStyles[0];
          const frame: Frame = {
            id: nid,
            type,
            name: extras?.name ?? frameName(type, count),
            x: roundMm(x),
            y: roundMm(y),
            width: roundMm(width ?? size.width),
            height: roundMm(height ?? size.height),
            rotation: extras?.rotation ?? 0,
            opacity: extras?.opacity ?? 1,
            locked: extras?.locked ?? false,
            visible: extras?.visible ?? true,
            layerId: extras?.layerId ?? layer.id,
            fill: extras?.fill,
            stroke: extras?.stroke,
            strokeWidth: extras?.strokeWidth,
            cornerRadius: extras?.cornerRadius,
            paragraphStyleId:
              type === "text"
                ? (extras?.paragraphStyleId ?? para?.id)
                : undefined,
            objectStyleId:
              type !== "text" ? (extras?.objectStyleId ?? obj?.id) : undefined,
            content:
              type === "text"
                ? (extras?.content ?? "Escribí aquí. Doble clic para editar.")
                : undefined,
            objectFit:
              type === "image" ? (extras?.objectFit ?? "cover") : undefined,
            src: type === "image" ? extras?.src : undefined,
          };
          s.doc.frames[nid] = frame;
          page.frameIds.push(nid);
          s.selectedIds = [nid];
          s.tool = "select";
          if (type === "text") s.editingTextId = nid;
        });
        get().persist();
        return nid;
      },

      updateFrame: (id, patch) => {
        get().pushHistory();
        set((s) => {
          const frame = s.doc.frames[id];
          if (!frame || frame.locked || frame.fromMaster) return;
          Object.assign(frame, patch);
          if (
            "fill" in patch ||
            "stroke" in patch ||
            "strokeWidth" in patch ||
            "cornerRadius" in patch ||
            "paragraphStyleId" in patch ||
            "characterStyleId" in patch ||
            "objectStyleId" in patch ||
            "opacity" in patch
          ) {
            s.styleEpoch += 1;
          }
        });
        get().persist();
      },

      updateFrames: (ids, patch) => {
        get().pushHistory();
        set((s) => {
          ids.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.locked || frame.fromMaster) return;
            Object.assign(frame, patch);
          });
        });
        get().persist();
      },

      moveFrames: (ids, dx, dy) => {
        // history pushed by caller on pointerdown for continuous drag
        set((s) => {
          ids.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.locked || frame.fromMaster) return;
            const layer = s.doc.layers.find((l) => l.id === frame.layerId);
            if (layer?.locked) return;
            frame.x = roundMm(frame.x + dx);
            frame.y = roundMm(frame.y + dy);
          });
        });
      },

      resizeFrame: (id, handle, dx, dy) => {
        set((s) => {
          const frame = s.doc.frames[id];
          if (!frame || frame.locked || frame.fromMaster) return;
          let { x, y, width, height } = frame;
          if (handle.includes("e")) width = Math.max(4, width + dx);
          if (handle.includes("s")) height = Math.max(4, height + dy);
          if (handle.includes("w")) {
            const nw = Math.max(4, width - dx);
            x += width - nw;
            width = nw;
          }
          if (handle.includes("n")) {
            const nh = Math.max(4, height - dy);
            y += height - nh;
            height = nh;
          }
          frame.x = roundMm(x);
          frame.y = roundMm(y);
          frame.width = roundMm(width);
          frame.height = roundMm(height);
        });
      },

      deleteSelected: () => {
        const { selectedIds } = get();
        if (!selectedIds.length) return;
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.fromMaster || frame.locked) return;
            delete s.doc.frames[id];
            s.doc.pages.forEach((p) => {
              p.frameIds = p.frameIds.filter((fid) => fid !== id);
            });
            s.doc.masters.forEach((m) => {
              m.frameIds = m.frameIds.filter((fid) => fid !== id);
            });
          });
          s.selectedIds = [];
          s.editingTextId = null;
        });
        get().persist();
      },

      duplicateSelected: () => {
        const { selectedIds, pageId } = get();
        if (!selectedIds.length) return;
        get().pushHistory();
        const created: string[] = [];
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === pageId);
          if (!page) return;
          selectedIds.forEach((id) => {
            const src = s.doc.frames[id];
            if (!src || src.fromMaster) return;
            const nid = nanoid(10);
            s.doc.frames[nid] = {
              ...src,
              id: nid,
              x: roundMm(src.x + 5),
              y: roundMm(src.y + 5),
              name: `${src.name} copia`,
            };
            page.frameIds.push(nid);
            created.push(nid);
          });
          s.selectedIds = created;
        });
        get().persist();
      },

      bringForward: () => {
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === s.pageId);
          if (!page || s.selectedIds.length !== 1) return;
          const id = s.selectedIds[0];
          const idx = page.frameIds.indexOf(id);
          if (idx < 0 || idx >= page.frameIds.length - 1) return;
          [page.frameIds[idx], page.frameIds[idx + 1]] = [
            page.frameIds[idx + 1],
            page.frameIds[idx],
          ];
        });
        get().persist();
      },

      sendBackward: () => {
        get().pushHistory();
        set((s) => {
          const page = s.doc.pages.find((p) => p.id === s.pageId);
          if (!page || s.selectedIds.length !== 1) return;
          const id = s.selectedIds[0];
          const idx = page.frameIds.indexOf(id);
          if (idx <= 0) return;
          [page.frameIds[idx - 1], page.frameIds[idx]] = [
            page.frameIds[idx],
            page.frameIds[idx - 1],
          ];
        });
        get().persist();
      },

      assignLayer: (frameIds, layerId) => {
        get().pushHistory();
        set((s) => {
          frameIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (frame && !frame.fromMaster) frame.layerId = layerId;
          });
        });
        get().persist();
      },

      applyParagraphStyle: (styleId) => {
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (frame?.type === "text" && !frame.fromMaster) {
              frame.paragraphStyleId = styleId;
            }
          });
          invalidateStyle(styleId, "paragraph");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      applyObjectStyle: (styleId) => {
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.fromMaster || frame.type === "text") return;
            frame.objectStyleId = styleId;
            frame.fill = undefined;
            frame.stroke = undefined;
            frame.strokeWidth = undefined;
            frame.cornerRadius = undefined;
          });
          invalidateStyle(styleId, "object");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      applyCharacterStyle: (styleId) => {
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (frame?.type === "text" && !frame.fromMaster) {
              frame.characterStyleId = styleId;
            }
          });
          invalidateStyle(styleId, "character");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      applySwatchFill: (swatchId) => {
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.fromMaster) return;
            frame.fill = { swatchId };
          });
          invalidateSwatch(swatchId);
          s.styleEpoch += 1;
        });
        get().persist();
      },

      applySwatchStroke: (swatchId) => {
        get().pushHistory();
        set((s) => {
          s.selectedIds.forEach((id) => {
            const frame = s.doc.frames[id];
            if (!frame || frame.fromMaster) return;
            frame.stroke = { swatchId };
            if (!frame.strokeWidth) frame.strokeWidth = 0.35;
          });
          invalidateSwatch(swatchId);
          s.styleEpoch += 1;
        });
        get().persist();
      },

      upsertParagraphStyle: (style) => {
        get().pushHistory();
        set((s) => {
          const idx = s.doc.paragraphStyles.findIndex((p) => p.id === style.id);
          if (idx >= 0) s.doc.paragraphStyles[idx] = style;
          else s.doc.paragraphStyles.push(style);
          invalidateStyle(style.id, "paragraph");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      upsertObjectStyle: (style) => {
        get().pushHistory();
        set((s) => {
          const idx = s.doc.objectStyles.findIndex((p) => p.id === style.id);
          if (idx >= 0) s.doc.objectStyles[idx] = style;
          else s.doc.objectStyles.push(style);
          invalidateStyle(style.id, "object");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      upsertCharacterStyle: (style) => {
        get().pushHistory();
        set((s) => {
          const idx = s.doc.characterStyles.findIndex((p) => p.id === style.id);
          if (idx >= 0) s.doc.characterStyles[idx] = style;
          else s.doc.characterStyles.push(style);
          invalidateStyle(style.id, "character");
          s.styleEpoch += 1;
        });
        get().persist();
      },

      addSwatch: (swatch) => {
        get().pushHistory();
        set((s) => {
          const id = nanoid(10);
          s.doc.swatches.push({
            id,
            name: swatch?.name ?? `Color ${s.doc.swatches.length + 1}`,
            hex: swatch?.hex ?? "#2F5D50",
          });
        });
        get().persist();
      },

      updateSwatch: (id, patch) => {
        get().pushHistory();
        set((s) => {
          const sw = s.doc.swatches.find((c) => c.id === id);
          if (sw) Object.assign(sw, patch);
          invalidateSwatch(id);
          s.styleEpoch += 1;
        });
        get().persist();
      },

      deleteStyle: (kind, id) => {
        get().pushHistory();
        set((s) => {
          if (kind === "paragraph") {
            s.doc.paragraphStyles = s.doc.paragraphStyles.filter(
              (p) => p.id !== id,
            );
            invalidateStyle(id, "paragraph");
          } else if (kind === "character") {
            s.doc.characterStyles = s.doc.characterStyles.filter(
              (p) => p.id !== id,
            );
            invalidateStyle(id, "character");
          } else if (kind === "object") {
            s.doc.objectStyles = s.doc.objectStyles.filter((p) => p.id !== id);
            invalidateStyle(id, "object");
          } else {
            s.doc.swatches = s.doc.swatches.filter((p) => p.id !== id);
            invalidateSwatch(id);
          }
          s.styleEpoch += 1;
        });
        get().persist();
      },

      setTheme: (themeId) => {
        get().pushHistory();
        set((s) => {
          if (!s.doc.themes.find((t) => t.id === themeId)) return;
          s.doc.activeThemeId = themeId;
          invalidateTheme(themeId);
          bumpDocRevision();
          s.styleEpoch += 1;
        });
        get().persist();
      },

      updateToken: (tokenId, value) => {
        get().pushHistory();
        set((s) => {
          const token = s.doc.tokens.find((t) => t.id === tokenId);
          if (token) token.value = value;
          invalidateAllStyles();
          s.styleEpoch += 1;
        });
        get().persist();
      },

      loadDemo: () => {
        const demoDoc = createDemoDocument();
        invalidateAllStyles();
        set((s) => {
          s.past = [];
          s.future = [];
          s.doc = demoDoc;
          s.pageId = demoDoc.pages[0].id;
          s.selectedIds = [];
          s.editingTextId = null;
          s.styleEpoch += 1;
        });
        get().persist();
      },

      newDocument: () => {
        const blank = createBlankDocument();
        invalidateAllStyles();
        set((s) => {
          s.past = [];
          s.future = [];
          s.doc = blank;
          s.pageId = blank.pages[0].id;
          s.selectedIds = [];
          s.editingTextId = null;
          s.styleEpoch += 1;
        });
        get().persist();
      },

      exportJSON: () => JSON.stringify(get().doc, null, 2),

      importJSON: (raw) => {
        try {
          const parsed = migrateDocument(JSON.parse(raw) as EditorialDocument);
          if (!parsed.pages?.length || !parsed.frames) return false;
          invalidateAllStyles();
          set((s) => {
            s.past.push(cloneDoc(s.doc));
            s.future = [];
            s.doc = parsed;
            s.pageId = parsed.pages[0].id;
            s.selectedIds = [];
            s.styleEpoch += 1;
          });
          get().persist();
          return true;
        } catch {
          return false;
        }
      },
    };
  }),
);

/** Resolve frames for a page including master items (read-only clones). */
export function getPageFrames(
  doc: EditorialDocument,
  pageId: string,
): Frame[] {
  const page = doc.pages.find((p) => p.id === pageId);
  if (!page) return [];
  const master = page.masterId
    ? doc.masters.find((m) => m.id === page.masterId)
    : undefined;

  const layerOrder = new Map(doc.layers.map((l) => [l.id, l.order]));
  const masterFrames = (master?.frameIds ?? [])
    .map((id) => doc.frames[id])
    .filter(Boolean)
    .map((f) => ({
      ...f,
      fromMaster: true,
      // folio numbers
      content:
        f.name.startsWith("Folio")
          ? String(doc.pages.findIndex((p) => p.id === pageId) + 1)
          : f.content,
    }));

  const pageFrames = page.frameIds
    .map((id) => doc.frames[id])
    .filter(Boolean);

  return [...masterFrames, ...pageFrames].sort((a, b) => {
    const lo = (layerOrder.get(a.layerId) ?? 0) - (layerOrder.get(b.layerId) ?? 0);
    if (lo !== 0) return lo;
    return 0;
  });
}
