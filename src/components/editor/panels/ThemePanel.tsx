"use client";

import { useEditorStore } from "@/store/editor-store";
import { resolveColorRef } from "@/engine/styles/colors";

export function ThemePanel() {
  const doc = useEditorStore((s) => s.doc);
  const setTheme = useEditorStore((s) => s.setTheme);
  const updateToken = useEditorStore((s) => s.updateToken);

  const ctx = {
    swatches: doc.swatches,
    tokens: doc.tokens,
    themes: doc.themes,
    activeThemeId: doc.activeThemeId,
  };

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Tema</h3>
      </header>

      <div className="space-y-3 px-2 pb-3">
        <div>
          <h4 className="panel-sub mb-1">Paleta activa</h4>
          <ul className="space-y-1">
            {doc.themes.map((theme) => (
              <li key={theme.id}>
                <button
                  type="button"
                  onClick={() => setTheme(theme.id)}
                  className={`w-full rounded border px-2 py-1.5 text-left text-[12px] transition ${
                    doc.activeThemeId === theme.id
                      ? "border-[#2F5D50] bg-[#e7efe9] font-medium"
                      : "border-[#e2dbcf] bg-white/60 hover:border-[#2F5D50]"
                  }`}
                >
                  {theme.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="panel-sub mb-1">Tokens de diseño</h4>
          <ul className="space-y-1.5">
            {doc.tokens
              .filter((t) => t.group === "color")
              .map((token) => {
                const resolved = resolveColorRef({ token: token.id }, ctx);
                return (
                  <li
                    key={token.id}
                    className="flex items-center gap-2 rounded border border-[#e2dbcf] bg-white/60 px-2 py-1"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded border border-[#d0c9bb]"
                      style={{ background: resolved }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[11px]">
                      {token.name}
                    </span>
                    <input
                      type="color"
                      className="h-6 w-8 shrink-0"
                      value={resolved.startsWith("#") ? resolved : "#000000"}
                      onChange={(e) => updateToken(token.id, e.target.value)}
                    />
                  </li>
                );
              })}
          </ul>
        </div>

        <p className="text-[10px] leading-snug text-[#8A8478]">
          Cambiar un token o tema actualiza todos los estilos vinculados al
          instante.
        </p>
      </div>
    </section>
  );
}
