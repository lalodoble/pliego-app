"use client";

import { getPageFrames, useEditorStore } from "@/store/editor-store";

export function LayersPanel() {
  const doc = useEditorStore((s) => s.doc);
  const pageId = useEditorStore((s) => s.pageId);
  const selectedIds = useEditorStore((s) => s.selectedIds);
  const select = useEditorStore((s) => s.select);
  const addLayer = useEditorStore((s) => s.addLayer);
  const renameLayer = useEditorStore((s) => s.renameLayer);
  const toggleLayerVisible = useEditorStore((s) => s.toggleLayerVisible);
  const toggleLayerLocked = useEditorStore((s) => s.toggleLayerLocked);
  const reorderLayer = useEditorStore((s) => s.reorderLayer);
  const assignLayer = useEditorStore((s) => s.assignLayer);

  const layers = [...doc.layers].sort((a, b) => b.order - a.order);
  const frames = getPageFrames(doc, pageId).filter((f) => !f.fromMaster);

  return (
    <section className="panel-section">
      <header className="panel-header">
        <h3>Capas</h3>
        <button type="button" className="panel-btn" onClick={addLayer}>
          +
        </button>
      </header>
      <ul className="flex flex-col gap-1 px-2 pb-2">
        {layers.map((layer) => {
          const layerFrames = frames.filter((f) => f.layerId === layer.id);
          return (
            <li
              key={layer.id}
              className="rounded-md border border-[#e2dbcf] bg-[#f7f3ec] p-1.5"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="panel-mini w-6"
                  title="Visibilidad"
                  onClick={() => toggleLayerVisible(layer.id)}
                >
                  {layer.visible ? "◉" : "〇"}
                </button>
                <button
                  type="button"
                  className="panel-mini w-6"
                  title="Bloquear"
                  onClick={() => toggleLayerLocked(layer.id)}
                >
                  {layer.locked ? "■" : "□"}
                </button>
                <input
                  className="min-w-0 flex-1 bg-transparent text-[12px] font-medium outline-none"
                  value={layer.name}
                  onChange={(e) => renameLayer(layer.id, e.target.value)}
                />
                <button
                  type="button"
                  className="panel-mini"
                  onClick={() => reorderLayer(layer.id, 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="panel-mini"
                  onClick={() => reorderLayer(layer.id, -1)}
                >
                  ↓
                </button>
              </div>
              <ul className="mt-1 space-y-0.5 pl-2">
                {layerFrames.map((frame) => (
                  <li key={frame.id}>
                    <button
                      type="button"
                      onClick={() => select([frame.id])}
                      className={`w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] ${
                        selectedIds.includes(frame.id)
                          ? "bg-[#2F5D50] text-white"
                          : "text-[#3A454D] hover:bg-[#e7efe9]"
                      }`}
                    >
                      {frame.name}
                    </button>
                  </li>
                ))}
                {!layerFrames.length && (
                  <li className="px-1.5 text-[10px] text-[#8A8478]">Vacía</li>
                )}
              </ul>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  className="panel-mini mt-1 w-full"
                  onClick={() => assignLayer(selectedIds, layer.id)}
                >
                  Mover selección aquí
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
