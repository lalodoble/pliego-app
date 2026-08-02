import {
  applyPatches,
  enablePatches,
  produceWithPatches,
  type Patch,
} from "immer";
import type { PliegoDocument } from "../document/types";

enablePatches();

export interface HistoryEntry {
  label: string;
  patches: Patch[];
  inversePatches: Patch[];
}

/**
 * Patch-based history suitable for large documents.
 * Prefer this over cloning the full document on every edit.
 */
export class PatchHistory {
  private past: HistoryEntry[] = [];
  private future: HistoryEntry[] = [];
  private limit: number;

  constructor(limit = 500) {
    this.limit = limit;
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  get size(): number {
    return this.past.length;
  }

  clear(): void {
    this.past = [];
    this.future = [];
  }

  apply(
    doc: PliegoDocument,
    label: string,
    mutator: (draft: PliegoDocument) => void,
  ): PliegoDocument {
    const [next, patches, inversePatches] = produceWithPatches(doc, mutator);
    if (!patches.length) return doc;
    this.past.push({ label, patches, inversePatches });
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
    return next;
  }

  undo(doc: PliegoDocument): PliegoDocument {
    const entry = this.past.pop();
    if (!entry) return doc;
    const next = applyPatches(doc, entry.inversePatches);
    this.future.unshift(entry);
    return next;
  }

  redo(doc: PliegoDocument): PliegoDocument {
    const entry = this.future.shift();
    if (!entry) return doc;
    const next = applyPatches(doc, entry.patches);
    this.past.push(entry);
    return next;
  }
}
