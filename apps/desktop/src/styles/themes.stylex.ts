import * as stylex from "@stylexjs/stylex";
import { tokens } from "./tokens.stylex";

// Dark palette — Noite no Sertão & Castanha: Obsidian depth with warm toasted tones
export const darkTheme = stylex.createTheme(tokens, {
  bgApp: "#171412",
  bgSidebar: "#120F0E",
  bgSurface: "#201C19",
  bgHover: "#28231F",
  bgActive: "#322B26",
  bgCode: "#221E1B",
  bgQuote: "#1E1A16",
  bgError: "#331A18",

  textPrimary: "#EFEAE3",
  textSecondary: "#B9AEA3",
  textMuted: "#857A6F",
  textCode: "#EE8C60",
  textError: "#F97066",
  textOnAccent: "#FFFFFF",

  accent: "#E87A48",
  accentHover: "#F08E60",
  accentSubtle: "#372318",
  leaf: "#6AA87E",
  sun: "#E5A94C",
  focusRing: "#E87A48",

  borderSubtle: "#2A2420",
  borderStrong: "#3D352F",
});
