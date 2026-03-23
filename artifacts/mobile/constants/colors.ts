const primary = "#1A6B3C";
const primaryLight = "#2E8B57";
const gold = "#D4A017";
const goldLight = "#F0C040";
const navy = "#0D1B2A";
const navyLight = "#1B2D42";

const colors = {
  light: {
    text: "#0D1B2A",
    textSecondary: "#5A6A7A",
    textMuted: "#8A9BAB",
    background: "#F5F7FA",
    backgroundCard: "#FFFFFF",
    backgroundSecondary: "#EEF2F6",
    border: "#E0E7EF",
    primary,
    primaryLight,
    gold,
    goldLight,
    navy,
    navyLight,
    tint: primary,
    tabIconDefault: "#8A9BAB",
    tabIconSelected: primary,
    success: "#22C55E",
    error: "#EF4444",
    warning: "#F59E0B",
    overlay: "rgba(13, 27, 42, 0.5)",
  },
};

export type ColorScheme = typeof colors.light;
export default colors;
