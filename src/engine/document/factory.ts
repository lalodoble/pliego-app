import { createId } from "../core/ids";
import type {
  DocumentId,
  LayerId,
  MasterId,
  PageId,
  StyleId,
  SwatchId,
} from "../core/ids";
import { insets } from "../core/geometry";
import type { PliegoDocument } from "./types";

export function createBlankDocument(
  name = "Untitled Publication",
  width = 210,
  height = 297,
): PliegoDocument {
  const now = new Date().toISOString();
  const layerId = createId<LayerId>();
  const masterId = createId<MasterId>();
  const pageId = createId<PageId>();
  const paraBody = createId<StyleId>();
  const paraHead = createId<StyleId>();
  const objBasic = createId<StyleId>();
  const ink = createId<SwatchId>();
  const paper = createId<SwatchId>();
  const accent = createId<SwatchId>();

  const margin = insets(20);

  return {
    id: createId<DocumentId>(),
    name,
    units: "mm",
    colorMode: "rgb",
    facingPages: false,
    startPageNumber: 1,
    bleed: insets(3),
    slug: insets(0),
    safeArea: insets(5),
    sections: [],
    layers: [
      {
        id: layerId,
        name: "Layer 1",
        visible: true,
        locked: false,
        order: 0,
      },
    ],
    masters: [
      {
        id: masterId,
        name: "A-Master",
        width,
        height,
        margin,
        columns: { count: 3, gutter: 5 },
        objectIds: [],
        isPrimary: true,
      },
    ],
    pages: [
      {
        id: pageId,
        name: "Page 1",
        masterId,
        width,
        height,
        margin,
        columns: { count: 3, gutter: 5 },
        objectIds: [],
        overrides: [],
      },
    ],
    objects: {},
    styles: {
      paragraph: {
        [paraHead]: {
          id: paraHead,
          name: "Headline",
          fontFamily: "Newsreader",
          fontSize: 28,
          fontWeight: 600,
          lineHeight: 1.1,
          letterSpacing: -0.01,
          textAlign: "left",
          color: "#1A2228",
          spaceBefore: 0,
          spaceAfter: 8,
          firstLineIndent: 0,
          hyphenate: false,
          keepWithNext: true,
          widows: 2,
          orphans: 2,
          baselineShift: 0,
        },
        [paraBody]: {
          id: paraBody,
          name: "Body",
          basedOn: undefined,
          fontFamily: "Source Serif 4",
          fontSize: 10,
          fontWeight: 400,
          lineHeight: 1.45,
          letterSpacing: 0,
          textAlign: "justify",
          color: "#1A2228",
          spaceBefore: 0,
          spaceAfter: 8,
          firstLineIndent: 0,
          hyphenate: true,
          keepWithNext: false,
          widows: 2,
          orphans: 2,
          baselineShift: 0,
        },
      },
      character: {},
      object: {
        [objBasic]: {
          id: objBasic,
          name: "Basic Frame",
          fill: "#E8E2D8",
          stroke: "#1A2228",
          strokeWidth: 0.25,
          opacity: 1,
          cornerRadius: 0,
        },
      },
      table: {},
      cell: {},
      tokens: {
        ink: { id: "ink", name: "Ink", value: "#1A2228", group: "color" },
        accent: {
          id: "accent",
          name: "Accent",
          value: "#2F5D50",
          group: "color",
        },
        bodySize: {
          id: "bodySize",
          name: "Body Size",
          value: 10,
          group: "type",
        },
      },
    },
    swatches: {
      [ink]: { id: ink, name: "Ink", space: "rgb", value: "#1A2228" },
      [paper]: { id: paper, name: "Paper", space: "rgb", value: "#F7F3EC" },
      [accent]: { id: accent, name: "Forest", space: "rgb", value: "#2F5D50" },
    },
    variables: {},
    assets: {},
    components: {},
    meta: {
      createdAt: now,
      modifiedAt: now,
    },
  };
}
