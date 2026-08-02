"use client";

import { useEditorStore } from "@/store/editor-store";

export function PagesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const pageId = useEditorStore((s) => s.pageId);
  const selectPage = useEditorStore((s) => s.selectPage);
  const addPage = useEditorStore((s) => s.addPage);
  const duplicatePage = useEditorStore((s) => s.duplicatePage);
  const deletePage = useEditorStore((s) => s.deletePage);
  const renamePage = useEditorStore((s) => s.renamePage);
  const applyMaster = useEditorStore((s) => s.applyMaster);

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Páginas</h3>
        <button type="button" className="panel-btn" onClick={() => addPage(pageId)}>
          +
        </button>
      </header>
      <ul className="flex flex-col gap-2 px-2 pb-3">
        {doc.pages.map((page, index) => {
          const active = page.id === pageId;
          return (
            <li key={page.id}>
              <button
                type="button"
                onClick={() => selectPage(page.id)}
                className={`group flex w-full items-stretch gap-2 rounded-md border p-1.5 text-left transition ${
                  active
                    ? "border-[#2F5D50] bg-[#e7efe9]"
                    : "border-transparent bg-[#f3eee6] hover:border-[#d0c9bb]"
                }`}
              >
                <div
                  className="relative shrink-0 overflow-hidden rounded-sm border border-[#d0c9bb] bg-[#F7F3EC] shadow-sm"
                  style={{
                    width: 42,
                    height: (42 * doc.pageHeight) / doc.pageWidth,
                  }}
                >
                  <div className="absolute inset-x-1 top-1 h-1 bg-[#1A2228]/20" />
                  <div className="absolute inset-x-1 top-3 h-0.5 bg-[#1A2228]/10" />
                  <div className="absolute inset-x-1 top-4 h-0.5 bg-[#1A2228]/10" />
                  <span className="absolute bottom-0.5 right-1 text-[9px] text-[#6B736C]">
                    {index + 1}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <input
                    className="w-full bg-transparent text-[12px] font-medium text-[#1A2228] outline-none"
                    value={page.name}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => renamePage(page.id, e.target.value)}
                  />
                  <select
                    className="mt-1 w-full rounded border border-[#d8d2c6] bg-white/70 px-1 py-0.5 text-[10px] text-[#3A454D]"
                    value={page.masterId ?? ""}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      applyMaster(page.id, e.target.value || undefined)
                    }
                  >
                    <option value="">Sin maestro</option>
                    {doc.masters.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </button>
              <div className="mt-1 flex gap-1 px-1">
                <button
                  type="button"
                  className="panel-mini"
                  onClick={() => duplicatePage(page.id)}
                >
                  Duplicar
                </button>
                <button
                  type="button"
                  className="panel-mini"
                  disabled={doc.pages.length <= 1}
                  onClick={() => deletePage(page.id)}
                >
                  Borrar
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
