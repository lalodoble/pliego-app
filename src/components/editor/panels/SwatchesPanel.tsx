"use client";

import { useEditorStore } from "@/store/editor-store";

export function SwatchesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const addSwatch = useEditorStore((s) => s.addSwatch);
  const updateSwatch = useEditorStore((s) => s.updateSwatch);
  const deleteStyle = useEditorStore((s) => s.deleteStyle);
  const applySwatchFill = useEditorStore((s) => s.applySwatchFill);
  const applySwatchStroke = useEditorStore((s) => s.applySwatchStroke);
  const selectedIds = useEditorStore((s) => s.selectedIds);

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Muestras</h3>
        <button type="button" className="panel-btn" onClick={() => addSwatch()}>
          +
        </button>
      </header>
      <div className="grid grid-cols-4 gap-1.5 px-2 pb-3">
        {doc.swatches.map((swatch) => (
          <div key={swatch.id} className="group relative">
            <button
              type="button"
              title={`${swatch.name} — clic: relleno · Alt+clic: trazo`}
              className="aspect-square w-full rounded-md border border-[#d0c9bb] shadow-sm"
              style={{ background: swatch.hex }}
              disabled={!selectedIds.length}
              onClick={(e) => {
                if (e.altKey) applySwatchStroke(swatch.hex);
                else applySwatchFill(swatch.hex);
              }}
            />
            <input
              className="mt-0.5 w-full truncate bg-transparent text-center text-[9px] text-[#5C656C] outline-none"
              value={swatch.name}
              onChange={(e) =>
                updateSwatch(swatch.id, { name: e.target.value })
              }
            />
            <button
              type="button"
              className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-[#1A2228] text-[10px] text-white group-hover:flex"
              onClick={() => deleteStyle("swatch", swatch.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <p className="px-2 pb-3 text-[10px] leading-snug text-[#8A8478]">
        Seleccioná un marco y aplicá color. Alt+clic aplica al trazo.
      </p>
    </section>
  );
}
