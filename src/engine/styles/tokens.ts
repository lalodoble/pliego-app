import type { DesignToken, DocumentTheme } from "@/lib/types";

export const DEFAULT_TOKENS: DesignToken[] = [
  { id: "ink", name: "Tinta", group: "color", value: "ink-swatch" },
  { id: "paper", name: "Papel", group: "color", value: "paper-swatch" },
  { id: "accent", name: "Acento", group: "color", value: "accent-swatch" },
  { id: "mute", name: "Piedra", group: "color", value: "mute-swatch" },
  { id: "bodySize", name: "Cuerpo", group: "type", value: 10 },
  { id: "headlineSize", name: "Titular", group: "type", value: 42 },
];

export const DEFAULT_THEMES: DocumentTheme[] = [
  {
    id: "editorial",
    name: "Editorial",
    overrides: {},
  },
  {
    id: "noche",
    name: "Noche",
    overrides: {
      ink: "#F0EBE3",
      paper: "#1A2228",
      accent: "#6BB89A",
      mute: "#8A9AA8",
    },
  },
  {
    id: "contraste",
    name: "Alto contraste",
    overrides: {
      ink: "#000000",
      paper: "#FFFFFF",
      accent: "#0047AB",
      mute: "#333333",
    },
  },
];

export function applyThemeOverrides(
  tokens: DesignToken[],
  theme: DocumentTheme | undefined,
): DesignToken[] {
  if (!theme || !Object.keys(theme.overrides).length) return tokens;
  return tokens.map((t) => ({
    ...t,
    value: theme.overrides[t.id] ?? t.value,
  }));
}

export function getActiveTheme(
  themes: DocumentTheme[],
  activeThemeId: string,
): DocumentTheme | undefined {
  return themes.find((t) => t.id === activeThemeId) ?? themes[0];
}
