/**
 * Temporary bridge between the MVP editor model (`src/lib/types`)
 * and the engine `PliegoDocument`. Remove once the UI runs on engine state.
 */

import { createId } from "../core/ids";
import type { DocumentId, LayerId, MasterId, ObjectId, PageId, StyleId, SwatchId } from "../core/ids";
import { insets } from "../core/geometry";
import type {
  PageObject,
  PliegoDocument,
  ShapeObject,
  TextFrame,
  ImageFrame,
} from "./types";
import type { EditorialDocument, Frame } from "@/lib/types";

export function mvpToEngine(mvp: EditorialDocument): PliegoDocument {
  const now = new Date().toISOString();
  const objects: Record<string, PageObject> = {};

  for (const frame of Object.values(mvp.frames)) {
    objects[frame.id] = frameToObject(frame);
  }

  const paragraph: PliegoDocument["styles"]["paragraph"] = {};
  for (const s of mvp.paragraphStyles) {
    paragraph[s.id] = {
      id: s.id as StyleId,
      name: s.name,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      textAlign: s.textAlign,
      color: s.color,
      spaceBefore: 0,
      spaceAfter: s.spaceAfter,
      firstLineIndent: 0,
      hyphenate: true,
      keepWithNext: false,
      widows: 2,
      orphans: 2,
      baselineShift: 0,
    };
  }

  const character: PliegoDocument["styles"]["character"] = {};
  for (const s of mvp.characterStyles) {
    character[s.id] = {
      id: s.id as StyleId,
      name: s.name,
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      italic: s.italic,
      underline: s.underline,
      color: s.color,
    };
  }

  const objectStyles: PliegoDocument["styles"]["object"] = {};
  for (const s of mvp.objectStyles) {
    objectStyles[s.id] = {
      id: s.id as StyleId,
      name: s.name,
      fill: s.fill,
      stroke: s.stroke,
      strokeWidth: s.strokeWidth,
      opacity: s.opacity,
      cornerRadius: s.cornerRadius,
    };
  }

  const swatches: PliegoDocument["swatches"] = {};
  for (const s of mvp.swatches) {
    swatches[s.id] = {
      id: s.id as SwatchId,
      name: s.name,
      space: "rgb",
      value: s.hex,
    };
  }

  return {
    id: (mvp.id as DocumentId) || createId<DocumentId>(),
    name: mvp.name,
    units: "mm",
    colorMode: "rgb",
    facingPages: false,
    startPageNumber: 1,
    bleed: insets(3),
    slug: insets(0),
    safeArea: insets(5),
    sections: [],
    layers: mvp.layers.map((l) => ({
      id: l.id as LayerId,
      name: l.name,
      visible: l.visible,
      locked: l.locked,
      order: l.order,
    })),
    masters: mvp.masters.map((m, i) => ({
      id: m.id as MasterId,
      name: m.name,
      width: mvp.pageWidth,
      height: mvp.pageHeight,
      margin: {
        top: mvp.grid.marginTop,
        right: mvp.grid.marginRight,
        bottom: mvp.grid.marginBottom,
        left: mvp.grid.marginLeft,
      },
      columns: { count: mvp.grid.columns, gutter: mvp.grid.gutter },
      objectIds: m.frameIds as ObjectId[],
      isPrimary: i === 0,
    })),
    pages: mvp.pages.map((p) => ({
      id: p.id as PageId,
      name: p.name,
      masterId: p.masterId as MasterId | undefined,
      width: mvp.pageWidth,
      height: mvp.pageHeight,
      margin: {
        top: mvp.grid.marginTop,
        right: mvp.grid.marginRight,
        bottom: mvp.grid.marginBottom,
        left: mvp.grid.marginLeft,
      },
      columns: { count: mvp.grid.columns, gutter: mvp.grid.gutter },
      objectIds: p.frameIds as ObjectId[],
      overrides: [],
    })),
    objects,
    styles: {
      paragraph,
      character,
      object: objectStyles,
      table: {},
      cell: {},
      tokens: {},
    },
    swatches,
    variables: {},
    assets: {},
    components: {},
    meta: { createdAt: now, modifiedAt: now },
  };
}

function frameToObject(frame: Frame): PageObject {
  const base = {
    id: frame.id as ObjectId,
    name: frame.name,
    layerId: frame.layerId as LayerId,
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.height,
    rotation: frame.rotation,
    skewX: 0,
    skewY: 0,
    transformOrigin: { x: 0.5, y: 0.5 },
    opacity: frame.opacity,
    blendMode: "normal" as const,
    locked: frame.locked,
    visible: frame.visible,
    objectStyleId: frame.objectStyleId as StyleId | undefined,
    fromMaster: frame.fromMaster,
    masterObjectId: frame.masterFrameId as ObjectId | undefined,
  };

  if (frame.type === "text") {
    const obj: TextFrame = {
      ...base,
      type: "text",
      paragraphStyleId: frame.paragraphStyleId as StyleId | undefined,
      characterStyleId: frame.characterStyleId as StyleId | undefined,
      content: frame.content ?? "",
    };
    return obj;
  }

  if (frame.type === "image") {
    const obj: ImageFrame = {
      ...base,
      type: "image",
      src: frame.src,
      fit:
        frame.objectFit === "contain"
          ? "content"
          : frame.objectFit === "fill"
            ? "stretch"
            : "fill",
    };
    return obj;
  }

  const shape: ShapeObject = {
    ...base,
    type: frame.type === "ellipse" ? "ellipse" : frame.type === "line" ? "line" : "rect",
    fill: frame.fill,
    stroke: frame.stroke,
    strokeWidth: frame.strokeWidth,
    cornerRadius: frame.cornerRadius,
  };
  return shape;
}
