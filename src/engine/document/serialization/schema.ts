import {
  PLIEGO_FORMAT_VERSION,
  type PliegoDocument,
  type PliegoFile,
} from "../types";

export function wrapDocument(
  document: PliegoDocument,
  generator = "pliego@0.2.0",
): PliegoFile {
  return {
    format: "pliego",
    version: PLIEGO_FORMAT_VERSION,
    generator,
    savedAt: new Date().toISOString(),
    document: {
      ...document,
      meta: {
        ...document.meta,
        modifiedAt: new Date().toISOString(),
      },
    },
  };
}

export function serializeDocument(document: PliegoDocument): string {
  return JSON.stringify(wrapDocument(document), null, 2);
}

export function parseDocument(raw: string): PliegoDocument {
  const file = JSON.parse(raw) as PliegoFile;
  if (file.format !== "pliego") {
    throw new Error("Not a Pliego document");
  }
  return migrate(file);
}

/** Forward-compatible migrator stub. */
export function migrate(file: PliegoFile): PliegoDocument {
  let version = file.version;
  const doc = file.document;
  while (version < PLIEGO_FORMAT_VERSION) {
    // future: version++ migrators
    version += 1;
  }
  return doc;
}

export function isPliegoFile(value: unknown): value is PliegoFile {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<PliegoFile>;
  return v.format === "pliego" && typeof v.version === "number" && !!v.document;
}
