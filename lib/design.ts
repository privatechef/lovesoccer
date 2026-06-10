// §3a design tokens — values are locked; do not alter.
export const C = {
  ink: "#0A0A0A", inkSoft: "#3F3F46", inkFaint: "#9CA3AF",
  paper: "#FFFFFF", line: "#E4E4E7", lineSoft: "#F4F4F5", cut: "#D4D4D8",
  gray: "#D4D4D8", accent: "#E5341F",
  // semantic — meaning only, never decoration
  win: "#15803D", draw: "#B45309", loss: "#E5341F", info: "#1D4ED8",
  ink2: "#18181B",
} as const;
export const AMBER = "#B45309"; // yellow-card chip
export const F = {
  display: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  body:    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

// Warm register (homepage only) — from design/lovesoccer-home.html :root
export const WARM = {
  cream: "#F5EDDA", cream2: "#EFE5CC", navy: "#142139", navy2: "#1B2C4B",
  navyline: "#27395E", ink: "#191407", gold: "#C9962E", goldsoft: "#D9B05C",
  rust: "#B8472F", heart: "#D6432B", green: "#2E6B3F", paperline: "#DCCFA8",
  muted: "#7A6E50", sage: "#B9AC86", bluemist: "#8C9BB8",
} as const;
