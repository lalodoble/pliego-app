import type { PliegoDocument } from "../document/types";
import type { PatchHistory } from "./history";

export interface EngineContext {
  getDocument(): PliegoDocument;
  setDocument(doc: PliegoDocument): void;
  history: PatchHistory;
}

export interface Command {
  id: string;
  label: string;
  execute(ctx: EngineContext): void;
}

export function runCommand(ctx: EngineContext, command: Command): void {
  command.execute(ctx);
}

/** Helper to mutate document through patch history. */
export function mutateDocument(
  ctx: EngineContext,
  label: string,
  mutator: (draft: PliegoDocument) => void,
): void {
  const next = ctx.history.apply(ctx.getDocument(), label, mutator);
  ctx.setDocument(next);
}

export function createRenameDocumentCommand(name: string): Command {
  return {
    id: "document.rename",
    label: "Rename document",
    execute(ctx) {
      mutateDocument(ctx, "Rename document", (draft) => {
        draft.name = name;
      });
    },
  };
}

export function createUpdateParagraphStyleCommand(
  styleId: string,
  patch: Record<string, unknown>,
): Command {
  return {
    id: "style.paragraph.update",
    label: "Update paragraph style",
    execute(ctx) {
      mutateDocument(ctx, "Update paragraph style", (draft) => {
        const style = draft.styles.paragraph[styleId];
        if (!style) return;
        Object.assign(style, patch);
      });
    },
  };
}

export function createMoveObjectsCommand(
  ids: string[],
  dx: number,
  dy: number,
): Command {
  return {
    id: "object.move",
    label: "Move objects",
    execute(ctx) {
      mutateDocument(ctx, "Move objects", (draft) => {
        for (const id of ids) {
          const obj = draft.objects[id];
          if (!obj || obj.locked) continue;
          obj.x += dx;
          obj.y += dy;
        }
      });
    },
  };
}
