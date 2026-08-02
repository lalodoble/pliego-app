"use client";

import { nanoid } from "nanoid";
import { resolveColorRef } from "@/engine/styles/colors";
import { countStyleUsage } from "@/store/style-engine";
import { useEditorStore } from "@/store/editor-store";

export function StylesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const applyParagraphStyle = useEditorStore((s) => s.applyParagraphStyle);
  const applyObjectStyle = useEditorStore((s) => s.applyObjectStyle);
  const applyCharacterStyle = useEditorStore((s) => s.applyCharacterStyle);
  const upsertParagraphStyle = useEditorStore((s) => s.upsertParagraphStyle);
  const upsertObjectStyle = useEditorStore((s) => s.upsertObjectStyle);
  const upsertCharacterStyle = useEditorStore((s) => s.upsertCharacterStyle);
  const deleteStyle = useEditorStore((s) => s.deleteStyle);

  const colorCtx = {
    swatches: doc.swatches,
    tokens: doc.tokens,
    themes: doc.themes,
    activeThemeId: doc.activeThemeId,
  };

  const selected = selectedIds.map((id) => doc.frames[id]).filter(Boolean);
  const hasText = selected.some((f) => f.type === "text");
  const hasObject = selected.some((f) => f.type !== "text");

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Estilos</h3>
      </header>

      <div className="space-y-3 px-2 pb-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <h4 className="panel-sub">Párrafo</h4>
            <button
              type="button"
              className="panel-mini"
              onClick={() =>
                upsertParagraphStyle({
                  id: nanoid(10),
                  name: `Párrafo ${doc.paragraphStyles.length + 1}`,
                  fontFamily: "Source Serif 4",
                  fontSize: 10,
                  fontWeight: 400,
                  lineHeight: 1.45,
                  letterSpacing: 0,
                  textAlign: "left",
                  color: { token: "ink" },
                  spaceAfter: 8,
                })
              }
            >
              +
            </button>
          </div>
          <ul className="space-y-1">
            {doc.paragraphStyles.map((style) => {
              const usage = countStyleUsage(doc, style.id, "paragraph");
              return (
                <li key={style.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!hasText && selectedIds.length > 0}
                    onClick={() => applyParagraphStyle(style.id)}
                    className="flex min-w-0 flex-1 items-center justify-between rounded border border-[#e2dbcf] bg-white/60 px-2 py-1.5 text-left hover:border-[#2F5D50]"
                  >
                    <span
                      className="truncate text-[12px]"
                      style={{
                        fontFamily: style.fontFamily,
                        fontWeight: style.fontWeight,
                        color: resolveColorRef(style.color, colorCtx),
                      }}
                    >
                      {style.name}
                      {style.basedOn ? " ↗" : ""}
                    </span>
                    <span className="ml-2 shrink-0 text-[10px] text-[#8A8478]">
                      {style.fontSize}pt · {usage}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="panel-mini"
                    onClick={() => deleteStyle("paragraph", style.id)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <h4 className="panel-sub">Carácter</h4>
            <button
              type="button"
              className="panel-mini"
              onClick={() =>
                upsertCharacterStyle({
                  id: nanoid(10),
                  name: `Carácter ${doc.characterStyles.length + 1}`,
                  italic: true,
                  color: { token: "accent" },
                })
              }
            >
              +
            </button>
          </div>
          <ul className="space-y-1">
            {doc.characterStyles.map((style) => (
              <li key={style.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => applyCharacterStyle(style.id)}
                  className="flex-1 rounded border border-[#e2dbcf] bg-white/60 px-2 py-1.5 text-left text-[12px] italic hover:border-[#2F5D50]"
                  style={{
                    color: style.color
                      ? resolveColorRef(style.color, colorCtx)
                      : undefined,
                  }}
                >
                  {style.name}
                </button>
                <button
                  type="button"
                  className="panel-mini"
                  onClick={() => deleteStyle("character", style.id)}
                >
                  ×
                </button>
              </li>
            ))}
            {!doc.characterStyles.length && (
              <p className="text-[11px] text-[#8A8478]">Sin estilos aún</p>
            )}
          </ul>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <h4 className="panel-sub">Objeto</h4>
            <button
              type="button"
              className="panel-mini"
              onClick={() =>
                upsertObjectStyle({
                  id: nanoid(10),
                  name: `Objeto ${doc.objectStyles.length + 1}`,
                  fill: { token: "paper" },
                  stroke: { token: "ink" },
                  strokeWidth: 0.25,
                  opacity: 1,
                  cornerRadius: 0,
                })
              }
            >
              +
            </button>
          </div>
          <ul className="space-y-1">
            {doc.objectStyles.map((style) => {
              const usage = countStyleUsage(doc, style.id, "object");
              return (
                <li key={style.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!hasObject && selectedIds.length > 0}
                    onClick={() => applyObjectStyle(style.id)}
                    className="flex flex-1 items-center gap-2 rounded border border-[#e2dbcf] bg-white/60 px-2 py-1.5 text-left hover:border-[#2F5D50]"
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-sm border border-[#d0c9bb]"
                      style={{
                        background: resolveColorRef(style.fill, colorCtx),
                      }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[12px]">
                      {style.name}
                    </span>
                    <span className="text-[10px] text-[#8A8478]">{usage}</span>
                  </button>
                  <button
                    type="button"
                    className="panel-mini"
                    onClick={() => deleteStyle("object", style.id)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
