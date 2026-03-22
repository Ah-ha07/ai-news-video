export const THEME = {
  bg: "#08090c",
  primary: "#f59e0b",
  secondary: "#06b6d4",
  white: "#ffffff",
  textMuted: "rgba(255,255,255,0.6)",
  cardBg: "rgba(255,255,255,0.06)",
  cardBorder: "rgba(255,255,255,0.1)",
} as const;

export const FONTS = {
  enTitle: "Oswald, sans-serif",
  cnTitle: "'Noto Serif SC', serif",
  body: "'Noto Sans SC', sans-serif",
} as const;

export const SPRING_CONFIG = {
  stiffness: 120,
  damping: 20,
  mass: 1,
} as const;

export const VIDEO = {
  width: 1080,
  height: 1440,
  fps: 30,
  fadeFrames: 15,
  readingPause: 25,
  paddingX: 60,
} as const;
