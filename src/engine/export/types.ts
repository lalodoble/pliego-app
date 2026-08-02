import type { PliegoDocument } from "../document/types";

export type ExportFormat = "pdf-print" | "pdf-interactive" | "svg" | "png" | "jpeg";

export interface ExportOptions {
  format: ExportFormat;
  pageIds?: string[];
  dpi?: number;
  includeBleed?: boolean;
  includeMarks?: boolean; // future print marks
  colorProfile?: string; // future
}

export interface Exporter {
  id: string;
  label: string;
  formats: ExportFormat[];
  export(doc: PliegoDocument, options: ExportOptions): Promise<Blob>;
}

/** Registry for built-in and plugin exporters. */
export class ExportRegistry {
  private exporters = new Map<string, Exporter>();

  register(exporter: Exporter): void {
    this.exporters.set(exporter.id, exporter);
  }

  get(id: string): Exporter | undefined {
    return this.exporters.get(id);
  }

  list(): Exporter[] {
    return [...this.exporters.values()];
  }
}
