"use client";

import type { ReactNode } from "react";
import type {
  ColorRef,
  ColorSwatch,
  ParagraphStyle,
} from "@/lib/types";
import { resolveColorRef } from "@/engine/styles/colors";
import { countStyleUsage } from "@/store/style-engine";
import { useEditorStore } from "@/store/editor-store";

const inputClass =
  "w-full rounded border border-[#d8d2c6] bg-white/80 px-1.5 py-1 text-[12px] text-[#1A2228] outline-none focus:border-[#2F5D50]";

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

function ColorRefPicker({
  value,
  swatches,
  tokens,
  onChange,
}: {
  value: ColorRef;
  swatches: ColorSwatch[];
  tokens: { id: string; name: string }[];
  onChange: (ref: ColorRef) => void;
}) {
  const ctx = {
    swatches,
    tokens: [],
    themes: [],
    activeThemeId: "",
  };
  const resolved = resolveColorRef(value, ctx);
  return (
    <div className="flex gap-1">
      <input
        type="color"
        className="h-8 w-10 shrink-0"
        value={resolved.startsWith("#") ? resolved : "#000000"}
        onChange={(e) => onChange(e.target.value)}
      />
      <select
        className={inputClass}
        value={
          typeof value === "object" && "swatchId" in value
            ? value.swatchId
            : typeof value === "object" && "token" in value
              ? `token:${value.token}`
              : "custom"
        }
        onChange={(e) => {
          const v = e.target.value;
          if (v === "custom") return;
          if (v.startsWith("token:")) onChange({ token: v.slice(6) });
          else onChange({ swatchId: v });
        }}
      >
        <option value="custom">Color personalizado</option>
        {tokens.map((t) => (
          <option key={t.id} value={`token:${t.id}`}>
            Token: {t.name}
          </option>
        ))}
        {swatches.map((s) => (
          <option key={s.id} value={s.id}>
            Muestra: {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function StyleEditor() {
  const doc = useEditorStore((s) => s.doc);
  const editingStyle = useEditorStore((s) => s.editingStyle);
  const upsertParagraphStyle = useEditorStore((s) => s.upsertParagraphStyle);
  const upsertObjectStyle = useEditorStore((s) => s.upsertObjectStyle);
  const upsertCharacterStyle = useEditorStore((s) => s.upsertCharacterStyle);

  if (!editingStyle) return null;

  const { kind, id } = editingStyle;

  if (kind === "paragraph") {
    const style = doc.paragraphStyles.find((s) => s.id === id);
    if (!style) return null;
    const usage = countStyleUsage(doc, id, "paragraph");
    return (
      <div className="border-t border-[#d8d2c6] bg-[#ebe6de] px-2 py-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#2F5D50]">
          Edición global · {style.name}
        </p>
        <p className="mb-2 text-[10px] text-[#6B736C]">
          Afecta {usage} marco{usage !== 1 ? "s" : ""} en todo el documento.
        </p>
        <div className="space-y-2">
          <Field label="Nombre">
            <input
              className={inputClass}
              value={style.name}
              onChange={(e) =>
                upsertParagraphStyle({ ...style, name: e.target.value })
              }
            />
          </Field>
          <Field label="Fuente">
            <select
              className={inputClass}
              value={style.fontFamily}
              onChange={(e) =>
                upsertParagraphStyle({ ...style, fontFamily: e.target.value })
              }
            >
              {["Newsreader", "Source Serif 4", "IBM Plex Sans", "Georgia"].map(
                (f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ),
              )}
            </select>
          </Field>
          <Field label="Tamaño">
            <input
              type="number"
              className={inputClass}
              value={style.fontSize}
              onChange={(e) =>
                upsertParagraphStyle({
                  ...style,
                  fontSize: Number(e.target.value) || 10,
                })
              }
            />
          </Field>
          <Field label="Color">
            <ColorRefPicker
              value={style.color}
              swatches={doc.swatches}
              tokens={doc.tokens}
              onChange={(color) => upsertParagraphStyle({ ...style, color })}
            />
          </Field>
          <Field label="Alinear">
            <select
              className={inputClass}
              value={style.textAlign}
              onChange={(e) =>
                upsertParagraphStyle({
                  ...style,
                  textAlign: e.target.value as ParagraphStyle["textAlign"],
                })
              }
            >
              <option value="left">Izquierda</option>
              <option value="center">Centro</option>
              <option value="right">Derecha</option>
              <option value="justify">Justificar</option>
            </select>
          </Field>
        </div>
      </div>
    );
  }

  if (kind === "object") {
    const style = doc.objectStyles.find((s) => s.id === id);
    if (!style) return null;
    const usage = countStyleUsage(doc, id, "object");
    return (
      <div className="border-t border-[#d8d2c6] bg-[#ebe6de] px-2 py-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#2F5D50]">
          Edición global · {style.name}
        </p>
        <p className="mb-2 text-[10px] text-[#6B736C]">
          Afecta {usage} objeto{usage !== 1 ? "s" : ""} en todo el documento.
        </p>
        <div className="space-y-2">
          <Field label="Nombre">
            <input
              className={inputClass}
              value={style.name}
              onChange={(e) =>
                upsertObjectStyle({ ...style, name: e.target.value })
              }
            />
          </Field>
          <Field label="Relleno">
            <ColorRefPicker
              value={style.fill}
              swatches={doc.swatches}
              tokens={doc.tokens}
              onChange={(fill) => upsertObjectStyle({ ...style, fill })}
            />
          </Field>
          <Field label="Trazo">
            <ColorRefPicker
              value={style.stroke}
              swatches={doc.swatches}
              tokens={doc.tokens}
              onChange={(stroke) => upsertObjectStyle({ ...style, stroke })}
            />
          </Field>
          <Field label="Grosor">
            <input
              type="number"
              step={0.05}
              className={inputClass}
              value={style.strokeWidth}
              onChange={(e) =>
                upsertObjectStyle({
                  ...style,
                  strokeWidth: Number(e.target.value) || 0,
                })
              }
            />
          </Field>
          <Field label="Radio">
            <input
              type="number"
              step={0.5}
              className={inputClass}
              value={style.cornerRadius}
              onChange={(e) =>
                upsertObjectStyle({
                  ...style,
                  cornerRadius: Number(e.target.value) || 0,
                })
              }
            />
          </Field>
        </div>
      </div>
    );
  }

  const style = doc.characterStyles.find((s) => s.id === id);
  if (!style) return null;
  const usage = countStyleUsage(doc, id, "character");
  return (
    <div className="border-t border-[#d8d2c6] bg-[#ebe6de] px-2 py-3">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#2F5D50]">
        Edición global · {style.name}
      </p>
      <p className="mb-2 text-[10px] text-[#6B736C]">
        Afecta {usage} marco{usage !== 1 ? "s" : ""} en todo el documento.
      </p>
      <div className="space-y-2">
        <Field label="Nombre">
          <input
            className={inputClass}
            value={style.name}
            onChange={(e) =>
              upsertCharacterStyle({ ...style, name: e.target.value })
            }
          />
        </Field>
        {style.color !== undefined && (
          <Field label="Color">
            <ColorRefPicker
              value={style.color}
              swatches={doc.swatches}
              tokens={doc.tokens}
              onChange={(color) => upsertCharacterStyle({ ...style, color })}
            />
          </Field>
        )}
        <label className="flex items-center gap-2 text-[11px]">
          <input
            type="checkbox"
            checked={!!style.italic}
            onChange={(e) =>
              upsertCharacterStyle({ ...style, italic: e.target.checked })
            }
          />
          Cursiva
        </label>
      </div>
    </div>
  );
}
