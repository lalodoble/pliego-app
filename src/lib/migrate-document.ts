import type { EditorialDocument } from "@/lib/types";
import { DEFAULT_THEMES, DEFAULT_TOKENS } from "@/engine/styles/tokens";

const DB_NAME = "pliego-db";
const DB_VERSION = 1;
const STORE = "documents";
const DOC_KEY = "active";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
  });
}

export async function saveToIndexedDB(doc: EditorialDocument): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
    tx.objectStore(STORE).put(doc, DOC_KEY);
  });
}

export async function loadFromIndexedDB(): Promise<EditorialDocument | null> {
  if (typeof indexedDB === "undefined") return null;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(DOC_KEY);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as EditorialDocument) ?? null);
    };
    req.onerror = () => reject(req.error);
  });
}

/** Ensure tokens/themes exist on older saved documents. */
export function migrateDocument(doc: EditorialDocument): EditorialDocument {
  const migrated = { ...doc };

  if (!migrated.tokens?.length) {
    migrated.tokens = DEFAULT_TOKENS.map((t) => ({ ...t }));
  }
  if (!migrated.themes?.length) {
    migrated.themes = DEFAULT_THEMES.map((t) => ({ ...t }));
  }
  if (!migrated.activeThemeId) {
    migrated.activeThemeId = migrated.themes[0]?.id ?? "editorial";
  }

  for (const style of migrated.paragraphStyles) {
    if (typeof style.color === "string" && !style.color.startsWith("#")) {
      const sw = migrated.swatches.find((s) => s.hex === style.color);
      if (sw) style.color = { swatchId: sw.id };
    }
  }

  for (const frame of Object.values(migrated.frames)) {
    if (frame.fill === undefined && frame.type !== "text") {
      frame.fill = { token: "paper" };
    }
  }

  return migrated;
}
