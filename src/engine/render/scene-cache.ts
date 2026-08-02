import type { ResolvedAppearance } from "../styles/appearance";

interface CacheEntry {
  appearance: ResolvedAppearance;
  epoch: number;
}

/**
 * Targeted invalidation cache for resolved frame appearances.
 * Only entries whose dependency tags match are dropped.
 */
export class SceneStyleCache {
  private entries = new Map<string, CacheEntry>();
  private epoch = 0;

  get(key: string, epoch: number): ResolvedAppearance | undefined {
    const entry = this.entries.get(key);
    if (!entry || entry.epoch !== epoch) return undefined;
    return entry.appearance;
  }

  set(key: string, epoch: number, appearance: ResolvedAppearance): void {
    this.entries.set(key, { appearance, epoch });
  }

  /** Bump global epoch — full invalidation. */
  bumpEpoch(): number {
    this.epoch += 1;
    return this.epoch;
  }

  getEpoch(): number {
    return this.epoch;
  }

  invalidateTag(tag: string): void {
    for (const [key, entry] of this.entries) {
      if (entry.appearance.dependsOn.includes(tag)) {
        this.entries.delete(key);
      }
    }
  }

  invalidateTags(tags: string[]): void {
    for (const tag of tags) this.invalidateTag(tag);
  }

  clear(): void {
    this.entries.clear();
    this.epoch += 1;
  }

  get size(): number {
    return this.entries.size;
  }
}

export const sceneStyleCache = new SceneStyleCache();

export function frameCacheKey(frameId: string, docRevision: number): string {
  return `${frameId}@${docRevision}`;
}
