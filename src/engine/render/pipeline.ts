import type { Rect } from "../core/geometry";
import type { PageObject, PliegoDocument } from "../document/types";
import { composePageObjects } from "../document/compose";
import { resolveStyle } from "../styles/resolve";
import type { ObjectStyle, ParagraphStyle } from "../styles/types";

export interface Viewport {
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
}

export interface SceneNode {
  objectId: string;
  pageId: string;
  bounds: Rect;
  z: number;
  object: PageObject;
  resolvedObjectStyle?: ObjectStyle;
  resolvedParagraphStyle?: ParagraphStyle;
  interactive: boolean;
}

export interface RenderBackend {
  beginFrame(viewport: Viewport): void;
  paintPage(
    pageId: string,
    bounds: Rect,
    nodes: SceneNode[],
    guides?: GuideDrawable[],
  ): void;
  endFrame(): void;
}

export interface GuideDrawable {
  kind: "margin" | "column" | "baseline" | "ruler";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Document → SceneGraph → Backend.
 * UI-agnostic; backends implement paint.
 */
export class RenderPipeline {
  constructor(private backend: RenderBackend) {}

  setBackend(backend: RenderBackend): void {
    this.backend = backend;
  }

  renderPage(
    doc: PliegoDocument,
    pageId: string,
    viewport: Viewport,
  ): SceneNode[] {
    const page = doc.pages.find((p) => p.id === pageId);
    if (!page) return [];

    const objects = composePageObjects(doc, pageId);
    const nodes: SceneNode[] = objects.map((object, index) => {
      const resolvedObjectStyle = object.objectStyleId
        ? resolveStyle(
            object.objectStyleId,
            doc.styles.object,
            object.localStyle as Partial<ObjectStyle> | undefined,
          )
        : undefined;

      const resolvedParagraphStyle =
        object.type === "text" && object.paragraphStyleId
          ? resolveStyle(object.paragraphStyleId, doc.styles.paragraph)
          : undefined;

      return {
        objectId: object.id,
        pageId,
        bounds: {
          x: object.x,
          y: object.y,
          width: object.width,
          height: object.height,
        },
        z: index,
        object,
        resolvedObjectStyle,
        resolvedParagraphStyle,
        interactive: !object.locked && !object.fromMaster,
      };
    });

    this.backend.beginFrame(viewport);
    this.backend.paintPage(
      pageId,
      { x: 0, y: 0, width: page.width, height: page.height },
      nodes,
    );
    this.backend.endFrame();
    return nodes;
  }
}

/** Placeholder backend used in tests / headless. */
export class NullBackend implements RenderBackend {
  lastNodes: SceneNode[] = [];
  beginFrame(): void {}
  paintPage(_pageId: string, _bounds: Rect, nodes: SceneNode[]): void {
    this.lastNodes = nodes;
  }
  endFrame(): void {}
}
