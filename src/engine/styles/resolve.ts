import type { StyleId } from "../core/ids";

type WithBasedOn = { id: StyleId; basedOn?: StyleId; name: string };

/**
 * Resolve a style by walking basedOn → leaf and merging shallow+nested fields.
 * Local delta (instance override) applied last.
 */
export function resolveStyle<T extends WithBasedOn>(
  id: StyleId | undefined,
  map: Record<string, T>,
  local?: Partial<T>,
  defaults?: Partial<T>,
): T | undefined {
  if (!id && !local) return defaults as T | undefined;
  const chain: T[] = [];
  const seen = new Set<string>();
  let current: StyleId | undefined = id;
  while (current) {
    if (seen.has(current)) break; // cycle guard
    seen.add(current);
    const style = map[current];
    if (!style) break;
    chain.unshift(style);
    current = style.basedOn;
  }
  let resolved = { ...(defaults as object) } as T;
  for (const style of chain) {
    resolved = mergeStyle(resolved, style);
  }
  if (local) resolved = mergeStyle(resolved, local as T);
  if (id) resolved.id = id;
  return resolved;
}

export function mergeStyle<T extends object>(base: T, overlay: Partial<T>): T {
  const out: Record<string, unknown> = { ...(base as object) };
  for (const [key, value] of Object.entries(overlay as object)) {
    if (value === undefined) continue;
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof out[key] === "object" &&
      out[key] !== null &&
      !Array.isArray(out[key])
    ) {
      out[key] = mergeStyle(
        out[key] as Record<string, unknown>,
        value as Record<string, unknown>,
      );
    } else {
      out[key] = value;
    }
  }
  return out as T;
}

/** Cache with generation counters for invalidation. */
export class StyleResolveCache {
  private cache = new Map<string, unknown>();
  private generation = 0;

  key(styleId: string, localHash = "", tokenGen = 0): string {
    return `${styleId}|${localHash}|${tokenGen}|g${this.generation}`;
  }

  get<T>(key: string): T | undefined {
    return this.cache.get(key) as T | undefined;
  }

  set(key: string, value: unknown): void {
    this.cache.set(key, value);
  }

  /** Invalidate all (style tree edit). */
  bump(): void {
    this.generation += 1;
    this.cache.clear();
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) this.cache.delete(key);
    }
  }
}
