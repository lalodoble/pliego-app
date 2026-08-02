# 06 — Plugin Architecture

## Why day one

Export formats, AI layout, data merge, custom panels, and marketplace extensions must not require core forks.

## Lifecycle

```ts
interface PliegoPlugin {
  manifest: {
    id: string;
    name: string;
    version: string;
    permissions: PluginPermission[];
  };
  activate(api: PluginAPI): void | Promise<void>;
  deactivate(): void;
}
```

## Plugin API surface

| Area | Capabilities |
|------|----------------|
| `api.document` | read model, run commands |
| `api.selection` | get/set selection |
| `api.ui` | register panel, command, menu item |
| `api.assets` | query / import assets |
| `api.export` | register exporters |
| `api.events` | subscribe to document/style changes |
| `api.storage` | plugin-scoped KV |

## Permissions

`read-document` · `mutate-document` · `ui` · `network` · `filesystem` · `export`

Host enforces permissions; untrusted plugins run with minimal defaults.

## Distribution (future)

- Local plugins in `/plugins`
- Cloud marketplace manifests
- Scripting API (JS) mapping to the same commands
