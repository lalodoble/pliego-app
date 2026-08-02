import type { Command, EngineContext } from "../state/commands";

export type PluginPermission =
  | "read-document"
  | "mutate-document"
  | "ui"
  | "network"
  | "filesystem"
  | "export";

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  permissions: PluginPermission[];
}

export interface PluginCommandRegistration {
  id: string;
  title: string;
  shortcut?: string;
  run: () => void;
}

export interface PluginPanelRegistration {
  id: string;
  title: string;
  render: unknown; // React node supplied by shell adapter
}

export interface PluginAPI {
  ctx: EngineContext;
  registerCommand(command: PluginCommandRegistration): void;
  registerPanel(panel: PluginPanelRegistration): void;
  registerExporter(exporter: {
    id: string;
    label: string;
    export: (ctx: EngineContext) => Promise<Blob>;
  }): void;
  on(
    event: "document:changed" | "selection:changed" | "style:changed",
    handler: (payload: unknown) => void,
  ): () => void;
}

export interface PliegoPlugin {
  manifest: PluginManifest;
  activate(api: PluginAPI): void | Promise<void>;
  deactivate(): void;
}
