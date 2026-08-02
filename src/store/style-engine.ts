import type { EditorialDocument, Frame } from "@/lib/types";
import { resolveFrameAppearance, type ResolvedAppearance } from "@/engine/styles/appearance";
import {
  frameCacheKey,
  sceneStyleCache,
} from "@/engine/render/scene-cache";

let docRevision = 0;
let styleEpoch = 0;

export function bumpDocRevision(): number {
  docRevision += 1;
  return docRevision;
}

export function setStyleEpoch(epoch: number): void {
  styleEpoch = epoch;
}

export function getDocRevision(): number {
  return docRevision;
}

export function invalidateStyle(styleId: string, kind: "paragraph" | "character" | "object"): void {
  sceneStyleCache.invalidateTag(`style:${kind}:${styleId}`);
}

export function invalidateSwatch(swatchId: string): void {
  sceneStyleCache.invalidateTag(`swatch:${swatchId}`);
}

export function invalidateTheme(themeId: string): void {
  sceneStyleCache.invalidateTag(`theme:${themeId}`);
  sceneStyleCache.bumpEpoch();
}

export function invalidateAllStyles(): void {
  sceneStyleCache.clear();
  bumpDocRevision();
}

export function resolveAppearance(
  doc: EditorialDocument,
  frame: Frame,
  zoom = 1,
  epoch = styleEpoch,
): ResolvedAppearance {
  const key = `${frameCacheKey(frame.id, docRevision)}@${epoch}`;
  const cached = sceneStyleCache.get(key, sceneStyleCache.getEpoch());
  if (cached) return cached;

  const appearance = resolveFrameAppearance(doc, frame, zoom);
  sceneStyleCache.set(key, sceneStyleCache.getEpoch(), appearance);
  return appearance;
}

/** Count frames using a given paragraph/object/character style. */
export function countStyleUsage(
  doc: EditorialDocument,
  styleId: string,
  kind: "paragraph" | "character" | "object",
): number {
  return Object.values(doc.frames).filter((f) => {
    if (kind === "paragraph") return f.paragraphStyleId === styleId;
    if (kind === "character") return f.characterStyleId === styleId;
    return f.objectStyleId === styleId;
  }).length;
}
