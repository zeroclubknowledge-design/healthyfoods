/** The colours, sizes and fonts the editor offers (shared by the editor and lib/rich.ts). */
export const RICH_COLORS = [
  { key: "default", label: "Default", hex: "#35383d" },
  { key: "orange", label: "Orange", hex: "#e3861b" },
  { key: "red", label: "Red", hex: "#d6402f" },
  { key: "blue", label: "Blue", hex: "#3157c9" },
  { key: "green", label: "Green", hex: "#1f8a47" },
  { key: "gray", label: "Gray", hex: "#a3a3a3" },
] as const

/** Text sizes, in the editor's own 16-based scale; 16 is the normal size. */
export const RICH_SIZES = [12, 14, 16, 18, 24, 32] as const

export const RICH_FONTS = [
  { key: "body", label: "System font", family: "Montserrat" },
  { key: "head", label: "Lexend", family: "Lexend" },
  { key: "serif", label: "Serif", family: "Georgia" },
  { key: "mono", label: "Monospace", family: "monospace" },
] as const

