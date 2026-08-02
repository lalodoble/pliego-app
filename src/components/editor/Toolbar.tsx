"use client";

import type { Tool } from "@/lib/types";
import { useEditorStore } from "@/store/editor-store";

const tools: { id: Tool; label: string; shortcut: string; icon: string }[] = [
  { id: "select", label: "Seleccionar", shortcut: "V", icon: "↖" },
  { id: "hand", label: "Mano", shortcut: "H", icon: "✥" },
  { id: "text", label: "Texto", shortcut: "T", icon: "T" },
  { id: "image", label: "Imagen", shortcut: "I", icon: "▣" },
  { id: "rect", label: "Rectángulo", shortcut: "R", icon: "▭" },
  { id: "ellipse", label: "Elipse", shortcut: "E", icon: "○" },
  { id: "line", label: "Línea", shortcut: "L", icon: "/" },
];

export function Toolbar() {
  const tool = useEditorStore((s) => s.tool);
  const setTool = useEditorStore((s) => s.setTool);
  const createFrame = useEditorStore((s) => s.createFrame);
  const pageId = useEditorStore((s) => s.pageId);
  const doc = useEditorStore((s) => s.doc);

  const onImageUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const page = doc.pages.find((p) => p.id === pageId);
    if (!page) return;
    createFrame("image", 30, 40, 80, 55, { src: url, name: file.name });
  };

  return (
    <aside className="flex w-14 flex-col items-center gap-1 border-r border-[#d8d2c6] bg-[#efeae1] py-3">
      <div className="mb-2 font-[family-name:var(--font-display)] text-[11px] font-semibold tracking-[0.18em] text-[#2F5D50]">
        P
      </div>
      {tools.map((t) => (
        <button
          key={t.id}
          type="button"
          title={`${t.label} (${t.shortcut})`}
          onClick={() => setTool(t.id)}
          className={`flex h-10 w-10 flex-col items-center justify-center rounded-md text-sm transition ${
            tool === t.id
              ? "bg-[#1A2228] text-[#F7F3EC]"
              : "text-[#1A2228] hover:bg-[#e2dbcf]"
          }`}
        >
          <span className="leading-none">{t.icon}</span>
          <span className="mt-0.5 text-[8px] opacity-70">{t.shortcut}</span>
        </button>
      ))}
      <div className="my-2 h-px w-8 bg-[#d0c9bb]" />
      <label
        title="Subir foto"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-lg text-[#1A2228] hover:bg-[#e2dbcf]"
      >
        ↑
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onImageUpload(e.target.files?.[0] ?? null)}
        />
      </label>
    </aside>
  );
}
