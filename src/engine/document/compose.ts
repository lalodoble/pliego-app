import type { PageObject, PliegoDocument } from "./types";

/**
 * Compose drawable objects for a page: inherited master items + page items.
 * Master items are marked fromMaster and are non-destructive references.
 */
export function composePageObjects(
  doc: PliegoDocument,
  pageId: string,
): PageObject[] {
  const page = doc.pages.find((p) => p.id === pageId);
  if (!page) return [];

  const layerOrder = new Map(doc.layers.map((l) => [l.id, l.order]));
  const master = page.masterId
    ? doc.masters.find((m) => m.id === page.masterId)
    : undefined;

  const overrideMap = new Map(
    page.overrides.map((o) => [o.masterObjectId, o]),
  );

  const masterObjects: PageObject[] = [];
  for (const id of master?.objectIds ?? []) {
    const base = doc.objects[id];
    if (!base) continue;
    const ov = overrideMap.get(id);
    if (ov?.detached) continue;
    const pageIndex = doc.pages.findIndex((p) => p.id === pageId);
    let obj: PageObject = {
      ...base,
      fromMaster: true,
      masterObjectId: id,
      ...(ov?.patch as object),
    };
    // Auto page number placeholder: objects named "folio" get number content
    if (obj.type === "text" && /folio/i.test(obj.name)) {
      obj = {
        ...obj,
        content: String(doc.startPageNumber + pageIndex),
      };
    }
    masterObjects.push(obj);
  }

  const pageObjects = page.objectIds
    .map((id) => doc.objects[id])
    .filter(Boolean) as PageObject[];

  return [...masterObjects, ...pageObjects].sort((a, b) => {
    return (layerOrder.get(a.layerId) ?? 0) - (layerOrder.get(b.layerId) ?? 0);
  });
}

/** Pages intersecting a vertical viewport band (for virtualization). */
export function visiblePageIds(
  doc: PliegoDocument,
  scrollY: number,
  viewportHeight: number,
  pageGap = 40,
  overscan = 1,
): string[] {
  const ids: string[] = [];
  let y = 0;
  const unitScale = 1; // caller passes already-scaled coords ideally
  for (let i = 0; i < doc.pages.length; i++) {
    const page = doc.pages[i];
    const h = page.height * unitScale;
    const top = y;
    const bottom = y + h;
    const viewTop = scrollY - overscan * h;
    const viewBottom = scrollY + viewportHeight + overscan * h;
    if (bottom >= viewTop && top <= viewBottom) ids.push(page.id);
    y = bottom + pageGap;
  }
  return ids;
}
