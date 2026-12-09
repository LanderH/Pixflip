export const THEME = {
  colors: {
    bg: "#0E1012",
    panel: "#16191C",
    panelAlt: "#1E2226",
    border: "#2C3238",
    text: "#E6E8EB",
    muted: "#8A929B",
    accent: "#FF6A13",
    accentHover: "#FF8A3D",
    danger: "#E5484D",
    ok: "#3DBE7A",
  },
  fonts: {
    sans: "Inter, system-ui, sans-serif",
    mono: "JetBrains Mono, ui-monospace, monospace",
  },
  viewport: {
    background: "#0A0B0D",
    grid: "#2A2F35",
    gridAccent: "#3A4149",
    lights: {
      ambient: 0.9,
      key: 1.1,
      fill: 0.35,
      rim: 0.6,
    },
  },
} as const;

export type Theme = typeof THEME;
