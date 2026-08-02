"use client";

import { resolveColorRef } from "@/engine/styles/colors";
import { useEditorStore } from "@/store/editor-store";

export function SwatchesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const addSwatch = useEditorStore((s) => s.addSwatch);
  const updateSwatch = useEditorStore((s) => s.updateSwatch);
  const deleteStyle = useEditorStore((s) => s.deleteStyle);
  const applySwatchFill = useEditorStore((s) => s.applySwatchFill);
  const applySwatchStroke = useEditorStore((s) => s.applySwatchStroke);
  const selectedIds = useEditorStore((s) => s.selectedIds);

  const colorCtx = {
    swatches: doc.swatches,
    tokens: doc.tokens,
    themes: doc.themes,
    activeThemeId: doc.activeThemeId,
  };

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Muestras</h3>
        <button type="button" className="panel-btn" onClick={() => addSwatch()}>
          +
        </button>
      </header>
      <p className="px-2 pb-2 text-[10px] leading-snug text-[#8A8478]">
        Cambiar el color de una muestra actualiza todo el documento donde esté
        referenciada.
      </p>
      <div className="space-y-2 px-2 pb-3">
        {doc.swatches.map((swatch) => {
          const usage = Object.values(doc.frames).filter(
            (f) =>
              (typeof f.fill === "object" &&
                "swatchId" in f.fill &&
                f.fill.swatchId === swatch.id) ||
              (typeof f.stroke === "object" &&
                "swatchId" in f.stroke &&
                f.stroke.swatchId === swatch.id),
          ).length;
          const styleUsage = [
            ...doc.paragraphStyles,
            ...doc.characterStyles,
            ...doc.objectStyles,
          ].filter((s) => {
            const vals = [
              "color" in s ? s.color : undefined,
              "fill" in s ? s.fill : undefined,
              "stroke" in s ? s.stroke : undefined,
            ];
            return vals.some(
              (v) =>
                v &&
                typeof v === "object" &&
                "swatchId" in v &&
                v.swatchId === swatch.id,
            );
          }).length;

          return (
            <div
              key={swatch.id}
              className="group flex items-center gap-2 rounded border border-[#e2dbcf] bg-white/60 p-1.5"
            >
              <input
                type="color"
                className="h-8 w-8 shrink-0 cursor-pointer"
                value={swatch.hex}
                title="Editar color global"
                onChange={(e) => updateSwatch(swatch.id, { hex: e.target.value })}
              />
              <div className="min-w-0 flex-1">
                <input
                  className="w-full truncate bg-transparent text-[11px] font-medium text-[#1A2228] outline-none"
                  value={swatch.name}
                  onChange={(e) =>
                    updateSwatch(swatch.id, { name: e.target.value })
                  }
                />
                <p className="text-[9px] text-[#8A8478]">
                  {styleUsage + usage} uso{styleUsage + usage !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                type="button"
                title="Aplicar relleno"
                disabled={!selectedIds.length}
                className="panel-mini"
                onClick={() => applySwatchFill(swatch.id)}
              >
                R
              </button>
              <button
                type="button"
                title="Aplicar trazo"
                disabled={!selectedIds.length}
                className="panel-mini"
                onClick={() => applySwatchStroke(swatch.id)}
              >
                T
              </button>
              <button
                type="button"
                className="panel-mini opacity-0 group-hover:opacity-100"
                onClick={() => deleteStyle("swatch", swatch.id)}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
      <p className="px-2 pb-3 text-[10px] leading-snug text-[#8A8478]">
        Vista previa:{" "}
        {doc.swatches
          .slice(0, 3)
          .map((s) => resolveColorRef({ swatchId: s.id }, colorCtx))
          .join(" · ")}
      </p>
    </section>
  );
}
