import * as stylex from "@stylexjs/stylex";

export const tokens = stylex.defineVars({
  // Light palette (default — Papel de Cordel & Sol: Notion clarity + warm Northeast craft)
  bgApp: "#FCFBF8",
  bgSidebar: "#F5F0E8",
  bgSurface: "#FFFFFF",
  bgHover: "#ECE5DA",
  bgActive: "#E7DDD0",
  bgCode: "#F3ECE2",
  bgQuote: "#F8F3EB",
  bgError: "#FDF2F0",

  textPrimary: "#241D18",
  textSecondary: "#5E534A",
  textMuted: "#8F8277",
  textCode: "#B34220",
  textError: "#B42318",
  textOnAccent: "#FFFFFF",

  accent: "#C84B28",
  accentHover: "#AA3B1C",
  accentSubtle: "#F8E5DC",
  leaf: "#3B6B4C",
  sun: "#D4882A",
  focusRing: "#C84B28",

  borderSubtle: "#E7DFD4",
  borderStrong: "#D6CBBF",

  // Typography & Layout
  fontSans:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
  fontMono:
    "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace",
  sidebarWidth: "256px",
  editorMaxWidth: "72ch",
  headerHeight: "44px",

  // Spacing & Radius scale
  space1: "4px",
  space2: "8px",
  space3: "12px",
  space4: "16px",
  space5: "24px",
  space6: "32px",
  radiusSm: "5px",
  radiusMd: "8px",
});
