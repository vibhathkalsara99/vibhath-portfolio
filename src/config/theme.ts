export const activeTheme = {
  id: "copper-slate",
  name: "Copper Slate",
  character: "Industrial Contrast",
  typography: {
    preset: "Refined (600 · IBM Plex Mono)",
    heading: "Manrope",
    headingWeight: 600,
    headingTracking: "-0.02em",
    body: "Inter",
    mono: "IBM Plex Mono",
  },
  modes: ["dark", "light"] as const,
  defaultMode: "system" as const,
} as const;

