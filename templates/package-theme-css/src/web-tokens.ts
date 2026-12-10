import { black, gray, mono, state, white } from '@lukasbriza/tokens'

// The web composition of the shared tokens. Raw colours come from `@lukasbriza/tokens` (shared with mobile);
// breakpoints, radius, spacing and the type scale are web-specific and live here.

export const brandColors = {
  primary: { main: mono[2], light: mono[1], dark: mono[4] },
  surface: { primary: mono[4], secondary: mono[3], tertiary: mono[2], contrast: white, background: mono[4] },
  bodyText: { primary: black, secondary: gray, contrast: white },
  state,
  border: { primary: mono[2], activeHover: mono[4], contrast: white },
  common: { white, black },
} as const

// The colours `CssBaseline` of MUI gave the page in dark mode, before the stylesheet replaced it.
export const pageColors = { background: '#121212', text: white } as const

export const breakpoint = { sm: 600, md: 1024, lg: 1440, xl: 1600 } as const

export const radius = {
  none: 0,
  xs: 2,
  s: 4,
  m: 8,
  l: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
} as const

// `space-N` = N * SPACING_UNIT px, `size-N` = N * SIZE_STEP px.
export const SPACING_UNIT = 5
export const SPACING_STEPS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const
export const SIZE_STEP = 5
export const SIZE_STEPS = Array.from({ length: 33 }, (_, index) => index)

export const fontFamily = {
  text: 'Poppins, Arial, sans-serif',
  heading: 'JetBrains Mono, monospace',
} as const

export const fontWeight = { regular: 400, medium: 500, bold: 700 } as const

export type TypographyVariant = {
  fontSize: number
  lineHeight: number
  /** The size below the `md` breakpoint. */
  narrow?: { fontSize: number; lineHeight: number }
}

// px sizes and unitless line heights.
export const typography = {
  heading1: { fontSize: 48, lineHeight: 1.33333, narrow: { fontSize: 24, lineHeight: 1.33333 } },
  heading2: { fontSize: 32, lineHeight: 1.5, narrow: { fontSize: 20, lineHeight: 1.4 } },
  heading3: { fontSize: 24, lineHeight: 1.33333, narrow: { fontSize: 16, lineHeight: 1.5 } },
  heading4: { fontSize: 20, lineHeight: 1.4 },
  heading5: { fontSize: 16, lineHeight: 1.5 },
  textS: { fontSize: 12, lineHeight: 1.33333 },
  textM: { fontSize: 14, lineHeight: 1.42857 },
  textL: { fontSize: 16, lineHeight: 1.5 },
  textXl: { fontSize: 18, lineHeight: 1.77778 },
} as const satisfies Record<string, TypographyVariant>
