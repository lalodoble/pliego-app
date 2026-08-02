"use client";

import { useRef } from "react";
import { useEditorStore } from "@/store/editor-store";

export function TopBar() {
  const doc = useEditorStore((s) => s.doc);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const renameDocument = useEditorStore((s) => s.renameDocument);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const loadDemo = useEditorStore((s) => s.loadDemo);
  const newDocument = useEditorStore((s) => s.newDocument);
  const exportJSON = useEditorStore((s) => s.exportJSON);
  const importJSON = useEditorStore((s) => s.importJSON);
  const pageId = useEditorStore((s) => s.pageId);
  const fileRef = useRef<HTMLInputElement>(null);

  const pageIndex = doc.pages.findIndex((p) => p.id === pageId) + 1;

  const download = () => {
    const blob = new Blob([exportJSON()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.name.replace(/\s+/g, "-").toLowerCase()}.pliego.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header className="flex h-12 items-center gap-3 border-b border-[#d8d2c6] bg-[#efeae1] px-3">
      <div className="flex items-baseline gap-2">
        <span className="font-[family-name:var(--font-display)] text-xl tracking-tight text-[#1A2228]">
          Pliego
        </span>
        <span className="hidden text-[11px] tracking-[0.14em] text-[#6B736C] sm:inline">
          EDITORIAL
        </span>
      </div>

      <input
        className="min-w-0 flex-1 truncate bg-transparent text-[13px] font-medium text-[#1A2228] outline-none md:max-w-xs"
        value={doc.name}
        onChange={(e) => renameDocument(e.target.value)}
      />

      <div className="hidden items-center gap-1 md:flex">
        <button type="button" className="top-btn" disabled={!past.length} onClick={undo}>
          Deshacer
        </button>
        <button type="button" className="top-btn" disabled={!future.length} onClick={redo}>
          Rehacer
        </button>
        <button type="button" className="top-btn" onClick={duplicateSelected}>
          Duplicar
        </button>
        <button type="button" className="top-btn" onClick={deleteSelected}>
          Borrar
        </button>
        <button type="button" className="top-btn" onClick={bringForward}>
          Adelante
        </button>
        <button type="button" className="top-btn" onClick={sendBackward}>
          Atrás
        </button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden text-[11px] text-[#6B736C] lg:inline">
          Pág. {pageIndex}/{doc.pages.length} · {doc.pageWidth}×{doc.pageHeight} mm
        </span>
        <div className="flex items-center gap-1 rounded-md border border-[#d0c9bb] bg-white/50 px-1">
          <button type="button" className="top-btn" onClick={() => setZoom(zoom / 1.1)}>
            −
          </button>
          <button
            type="button"
            className="min-w-[52px] text-center text-[12px] tabular-nums"
            onClick={() => setZoom(0.85)}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" className="top-btn" onClick={() => setZoom(zoom * 1.1)}>
            +
          </button>
        </div>
        <button type="button" className="top-btn" onClick={newDocument}>
          Nuevo
        </button>
        <button type="button" className="top-btn" onClick={loadDemo}>
          Demo
        </button>
        <button type="button" className="top-btn" onClick={() => fileRef.current?.click()}>
          Abrir
        </button>
        <button
          type="button"
          className="rounded-md bg-[#1A2228] px-2.5 py-1 text-[12px] font-medium text-[#F7F3EC] hover:bg-[#2F5D50]"
          onClick={download}
        >
          Guardar
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const text = await file.text();
            importJSON(text);
            e.target.value = "";
          }}
        />
      </div>
    </header>
  );
}
