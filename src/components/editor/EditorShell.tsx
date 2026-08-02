"use client";

import { useEffect, useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import { TopBar } from "./TopBar";
import { Toolbar } from "./Toolbar";
import { PageCanvas } from "./PageCanvas";
import { PagesPanel } from "./panels/PagesPanel";
import { LayersPanel } from "./panels/LayersPanel";
import { StylesPanel } from "./panels/StylesPanel";
import { PropertiesPanel } from "./panels/PropertiesPanel";
import { SwatchesPanel } from "./panels/SwatchesPanel";
import { ThemePanel } from "./panels/ThemePanel";
import { useKeyboard } from "./useKeyboard";

type RightTab = "props" | "styles" | "swatches" | "theme";

export function EditorShell() {
  const hydrate = useEditorStore((s) => s.hydrate);
  const hydrated = useEditorStore((s) => s.hydrated);
  const [rightTab, setRightTab] = useState<RightTab>("props");
  const [leftTab, setLeftTab] = useState<"pages" | "layers">("pages");

  useKeyboard();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[#c4bdb0] text-[#1A2228]">
        <p className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
          Pliego
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#efeae1] text-[#1A2228]">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <Toolbar />

        <aside className="flex w-56 shrink-0 flex-col border-r border-[#d8d2c6] bg-[#f3eee6]">
          <div className="flex border-b border-[#d8d2c6]">
            {(
              [
                ["pages", "Páginas"],
                ["layers", "Capas"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`flex-1 py-2 text-[11px] font-medium tracking-wide ${
                  leftTab === id
                    ? "border-b-2 border-[#2F5D50] text-[#1A2228]"
                    : "text-[#6B736C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {leftTab === "pages" ? <PagesPanel /> : <LayersPanel />}
          </div>
        </aside>

        <main className="relative min-w-0 flex-1">
          <PageCanvas />
        </main>

        <aside className="flex w-64 shrink-0 flex-col border-l border-[#d8d2c6] bg-[#f3eee6]">
          <div className="flex shrink-0 border-b border-[#d8d2c6]">
            {(
              [
                ["props", "Props"],
                ["styles", "Estilos"],
                ["swatches", "Color"],
                ["theme", "Tema"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRightTab(id)}
                className={`flex-1 py-2 text-[11px] font-medium tracking-wide ${
                  rightTab === id
                    ? "border-b-2 border-[#2F5D50] text-[#1A2228]"
                    : "text-[#6B736C]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {rightTab === "props" && <PropertiesPanel />}
            {rightTab === "styles" && <StylesPanel />}
            {rightTab === "swatches" && <SwatchesPanel />}
            {rightTab === "theme" && <ThemePanel />}
          </div>
        </aside>
      </div>
      <footer className="flex h-7 items-center justify-between border-t border-[#d8d2c6] bg-[#e8e2d8] px-3 text-[10px] tracking-wide text-[#6B736C]">
        <span>V mover · handles redimensionar · Estilos: clic=editar global · →=aplicar</span>
        <span>Grilla editorial · estilos reutilizables · multipágina</span>
      </footer>
    </div>
  );
}
