import type {
  PluginAPI,
  PluginCommandRegistration,
  PluginPanelRegistration,
  PliegoPlugin,
} from "./types";
import type { EngineContext } from "../state/commands";

type EventName = "document:changed" | "selection:changed" | "style:changed";

export class PluginHost {
  private plugins = new Map<string, PliegoPlugin>();
  private commands: PluginCommandRegistration[] = [];
  private panels: PluginPanelRegistration[] = [];
  private exporters: {
    id: string;
    label: string;
    export: (ctx: EngineContext) => Promise<Blob>;
  }[] = [];
  private listeners = new Map<EventName, Set<(payload: unknown) => void>>();

  constructor(private getCtx: () => EngineContext) {}

  async activate(plugin: PliegoPlugin): Promise<void> {
    if (this.plugins.has(plugin.manifest.id)) {
      throw new Error(`Plugin already active: ${plugin.manifest.id}`);
    }
    const api = this.createAPI(plugin);
    await plugin.activate(api);
    this.plugins.set(plugin.manifest.id, plugin);
  }

  deactivate(pluginId: string): void {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return;
    plugin.deactivate();
    this.plugins.delete(pluginId);
  }

  listCommands(): PluginCommandRegistration[] {
    return [...this.commands];
  }

  listPanels(): PluginPanelRegistration[] {
    return [...this.panels];
  }

  emit(event: EventName, payload: unknown): void {
    this.listeners.get(event)?.forEach((handler) => handler(payload));
  }

  private createAPI(plugin: PliegoPlugin): PluginAPI {
    const perms = new Set(plugin.manifest.permissions);
    return {
      ctx: this.getCtx(),
      registerCommand: (command) => {
        if (!perms.has("ui") && !perms.has("mutate-document")) {
          throw new Error("Plugin lacks permission to register commands");
        }
        this.commands.push(command);
      },
      registerPanel: (panel) => {
        if (!perms.has("ui")) throw new Error("Plugin lacks ui permission");
        this.panels.push(panel);
      },
      registerExporter: (exporter) => {
        if (!perms.has("export")) {
          throw new Error("Plugin lacks export permission");
        }
        this.exporters.push(exporter);
      },
      on: (event, handler) => {
        if (!this.listeners.has(event)) this.listeners.set(event, new Set());
        this.listeners.get(event)!.add(handler);
        return () => this.listeners.get(event)!.delete(handler);
      },
    };
  }
}
