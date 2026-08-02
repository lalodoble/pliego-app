"use client";

import { nanoid } from "nanoid";
import { resolveColorRef } from "@/engine/styles/colors";
import { countStyleUsage } from "@/store/style-engine";
import { useEditorStore } from "@/store/editor-store";
import { StyleEditor } from "./StyleEditor";

export function StylesPanel() {
  const doc = useEditorStore((s) => s.doc);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const editingStyle = useEditorStore((s) => s.editingStyle);
  const setEditingStyle = useEditorStore((s) => s.setEditingStyle);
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

  const isEditing = (kind: string, id: string) =>
    editingStyle?.kind === kind && editingStyle.id === id;

  return (
    <section className="panel-section flex min-h-0 flex-1 flex-col">
      <header className="panel-header shrink-0">
        <h3>Estilos</h3>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 pb-2">
        <p className="text-[10px] leading-snug text-[#8A8478]">
          Clic en un estilo para editarlo globalmente. Botón → aplica a la
          selección.
        </p>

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
              const active = isEditing("paragraph", style.id);
              return (
                <li key={style.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingStyle({ kind: "paragraph", id: style.id })
                    }
                    className={`flex min-w-0 flex-1 items-center justify-between rounded border px-2 py-1.5 text-left transition ${
                      active
                        ? "border-[#2F5D50] bg-[#e7efe9]"
                        : "border-[#e2dbcf] bg-white/60 hover:border-[#2F5D50]"
                    }`}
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
                    </span>
                    <span className="ml-2 shrink-0 text-[10px] text-[#8A8478]">
                      {style.fontSize}pt · {usage}
                    </span>
                  </button>
                  <button
                    type="button"
                    title="Aplicar a selección"
                    disabled={!hasText}
                    className="panel-mini"
                    onClick={() => applyParagraphStyle(style.id)}
                  >
                    →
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
                  onClick={() =>
                    setEditingStyle({ kind: "character", id: style.id })
                  }
                  className={`flex-1 rounded border px-2 py-1.5 text-left text-[12px] italic transition ${
                    isEditing("character", style.id)
                      ? "border-[#2F5D50] bg-[#e7efe9]"
                      : "border-[#e2dbcf] bg-white/60 hover:border-[#2F5D50]"
                  }`}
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
                  title="Aplicar a selección"
                  className="panel-mini"
                  onClick={() => applyCharacterStyle(style.id)}
                >
                  →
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
                    onClick={() =>
                      setEditingStyle({ kind: "object", id: style.id })
                    }
                    className={`flex flex-1 items-center gap-2 rounded border px-2 py-1.5 text-left transition ${
                      isEditing("object", style.id)
                        ? "border-[#2F5D50] bg-[#e7efe9]"
                        : "border-[#e2dbcf] bg-white/60 hover:border-[#2F5D50]"
                    }`}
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
                    title="Aplicar a selección"
                    disabled={!hasObject}
                    className="panel-mini"
                    onClick={() => applyObjectStyle(style.id)}
                  >
                    →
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

      <StyleEditor />
    </section>
  );
}
