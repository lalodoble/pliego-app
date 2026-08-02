"use client";

import type { ReactNode } from "react";
import { resolveColorRef } from "@/engine/styles/colors";
import { useOptionalFrameAppearance } from "@/hooks/useFrameAppearance";
import { useEditorStore } from "@/store/editor-store";
import { PAGE_PRESETS } from "@/lib/units";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid grid-cols-[72px_1fr] items-center gap-2 text-[11px]">
      <span className="text-[#6B736C]">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded border border-[#d8d2c6] bg-white/80 px-1.5 py-1 text-[12px] text-[#1A2228] outline-none focus:border-[#2F5D50]";

export function PropertiesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const updateFrame = useEditorStore((s) => s.updateFrame);
  const updateGrid = useEditorStore((s) => s.updateGrid);
  const setPageSize = useEditorStore((s) => s.setPageSize);
  const upsertParagraphStyle = useEditorStore((s) => s.upsertParagraphStyle);

  const frame =
    selectedIds.length === 1 ? doc.frames[selectedIds[0]] : undefined;
  const appearance = useOptionalFrameAppearance(frame, 1);
  const colorCtx = {
    swatches: doc.swatches,
    tokens: doc.tokens,
    themes: doc.themes,
    activeThemeId: doc.activeThemeId,
  };
  const para = frame?.paragraphStyleId
    ? doc.paragraphStyles.find((p) => p.id === frame.paragraphStyleId)
    : undefined;

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Propiedades</h3>
      </header>
      <div className="space-y-3 px-2 pb-3">
        {!frame && (
          <div className="space-y-2">
            <h4 className="panel-sub">Documento</h4>
            <Field label="Formato">
              <select
                className={inputClass}
                value={`${doc.pageWidth}x${doc.pageHeight}`}
                onChange={(e) => {
                  const preset = PAGE_PRESETS.find(
                    (p) => `${p.width}x${p.height}` === e.target.value,
                  );
                  if (preset) setPageSize(preset.width, preset.height);
                }}
              >
                {PAGE_PRESETS.map((p) => (
                  <option key={p.name} value={`${p.width}x${p.height}`}>
                    {p.name} ({p.width}×{p.height} mm)
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Columnas">
              <input
                type="number"
                min={1}
                max={12}
                className={inputClass}
                value={doc.grid.columns}
                onChange={(e) =>
                  updateGrid({ columns: Number(e.target.value) || 1 })
                }
              />
            </Field>
            <Field label="Medianil">
              <input
                type="number"
                min={0}
                step={0.5}
                className={inputClass}
                value={doc.grid.gutter}
                onChange={(e) =>
                  updateGrid({ gutter: Number(e.target.value) || 0 })
                }
              />
            </Field>
            {(
              [
                ["marginTop", "Margen sup."],
                ["marginBottom", "Margen inf."],
                ["marginLeft", "Margen izq."],
                ["marginRight", "Margen der."],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  type="number"
                  min={0}
                  step={1}
                  className={inputClass}
                  value={doc.grid[key]}
                  onChange={(e) =>
                    updateGrid({ [key]: Number(e.target.value) || 0 })
                  }
                />
              </Field>
            ))}
            <Field label="Baseline">
              <input
                type="number"
                min={4}
                className={inputClass}
                value={doc.grid.baselineIncrement}
                onChange={(e) =>
                  updateGrid({
                    baselineIncrement: Number(e.target.value) || 12,
                  })
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-1 pt-1">
              {(
                [
                  ["showColumnGuides", "Columnas"],
                  ["showMargins", "Márgenes"],
                  ["showBaseline", "Baseline"],
                  ["showRulers", "Reglas"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-1.5 text-[11px] text-[#3A454D]"
                >
                  <input
                    type="checkbox"
                    checked={doc.grid[key]}
                    onChange={(e) => updateGrid({ [key]: e.target.checked })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        )}

        {frame && (
          <div className="space-y-2">
            <h4 className="panel-sub">{frame.name}</h4>
            <Field label="Nombre">
              <input
                className={inputClass}
                value={frame.name}
                disabled={frame.fromMaster}
                onChange={(e) => updateFrame(frame.id, { name: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["x", "X"],
                  ["y", "Y"],
                  ["width", "An"],
                  ["height", "Al"],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label}>
                  <input
                    type="number"
                    step={0.1}
                    className={inputClass}
                    value={frame[key]}
                    disabled={frame.fromMaster || frame.locked}
                    onChange={(e) =>
                      updateFrame(frame.id, {
                        [key]: Number(e.target.value) || 0,
                      })
                    }
                  />
                </Field>
              ))}
            </div>
            <Field label="Opacidad">
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={frame.opacity}
                disabled={frame.fromMaster}
                onChange={(e) =>
                  updateFrame(frame.id, { opacity: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Relleno">
              <input
                type="color"
                className="h-8 w-full"
                value={
                  appearance?.fill?.startsWith("#")
                    ? appearance.fill
                    : "#F7F3EC"
                }
                disabled={frame.fromMaster}
                onChange={(e) =>
                  updateFrame(frame.id, { fill: e.target.value })
                }
              />
            </Field>
            <Field label="Trazo">
              <div className="flex gap-1">
                <input
                  type="color"
                  className="h-8 w-10"
                  value={
                    appearance?.stroke?.startsWith("#")
                      ? appearance.stroke
                      : "#1A2228"
                  }
                  disabled={frame.fromMaster}
                  onChange={(e) =>
                    updateFrame(frame.id, { stroke: e.target.value })
                  }
                />
                <input
                  type="number"
                  step={0.05}
                  min={0}
                  className={inputClass}
                  value={appearance?.strokeWidth ?? 0}
                  disabled={frame.fromMaster}
                  onChange={(e) =>
                    updateFrame(frame.id, {
                      strokeWidth: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </Field>

            {frame.type === "image" && (
              <>
                <Field label="Ajuste">
                  <select
                    className={inputClass}
                    value={frame.objectFit ?? "cover"}
                    onChange={(e) =>
                      updateFrame(frame.id, {
                        objectFit: e.target.value as "cover" | "contain" | "fill",
                      })
                    }
                  >
                    <option value="cover">Cubrir</option>
                    <option value="contain">Contener</option>
                    <option value="fill">Estirar</option>
                  </select>
                </Field>
                <Field label="URL">
                  <input
                    className={inputClass}
                    value={frame.src ?? ""}
                    placeholder="https://..."
                    onChange={(e) =>
                      updateFrame(frame.id, { src: e.target.value })
                    }
                  />
                </Field>
                <label className="panel-mini block w-full cursor-pointer text-center">
                  Reemplazar archivo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      updateFrame(frame.id, {
                        src: URL.createObjectURL(file),
                        name: file.name,
                      });
                    }}
                  />
                </label>
              </>
            )}

            {frame.type === "text" && para && (
              <div className="space-y-2 border-t border-[#e2dbcf] pt-2">
                <h4 className="panel-sub">Estilo de párrafo</h4>
                <Field label="Fuente">
                  <select
                    className={inputClass}
                    value={para.fontFamily}
                    onChange={(e) =>
                      upsertParagraphStyle({
                        ...para,
                        fontFamily: e.target.value,
                      })
                    }
                  >
                    {[
                      "Newsreader",
                      "Source Serif 4",
                      "IBM Plex Sans",
                      "Georgia",
                      "Times New Roman",
                    ].map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Tamaño">
                  <input
                    type="number"
                    className={inputClass}
                    value={para.fontSize}
                    onChange={(e) =>
                      upsertParagraphStyle({
                        ...para,
                        fontSize: Number(e.target.value) || 10,
                      })
                    }
                  />
                </Field>
                <Field label="Peso">
                  <select
                    className={inputClass}
                    value={para.fontWeight}
                    onChange={(e) =>
                      upsertParagraphStyle({
                        ...para,
                        fontWeight: Number(e.target.value),
                      })
                    }
                  >
                    {[400, 500, 600, 700].map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Interlín.">
                  <input
                    type="number"
                    step={0.05}
                    className={inputClass}
                    value={para.lineHeight}
                    onChange={(e) =>
                      upsertParagraphStyle({
                        ...para,
                        lineHeight: Number(e.target.value) || 1.4,
                      })
                    }
                  />
                </Field>
                <Field label="Alinear">
                  <select
                    className={inputClass}
                    value={para.textAlign}
                    onChange={(e) =>
                      upsertParagraphStyle({
                        ...para,
                        textAlign: e.target.value as typeof para.textAlign,
                      })
                    }
                  >
                    <option value="left">Izquierda</option>
                    <option value="center">Centro</option>
                    <option value="right">Derecha</option>
                    <option value="justify">Justificar</option>
                  </select>
                </Field>
                <Field label="Color">
                  <input
                    type="color"
                    className="h-8 w-full"
                    value={resolveColorRef(para.color, colorCtx).startsWith("#")
                      ? resolveColorRef(para.color, colorCtx)
                      : "#1A2228"}
                    onChange={(e) =>
                      upsertParagraphStyle({ ...para, color: e.target.value })
                    }
                  />
                </Field>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
