import { HTML_FONT_SIZE } from './constants'
import {
  SIZE_STEP,
  SIZE_STEPS,
  SPACING_STEPS,
  SPACING_UNIT,
  brandColors,
  fontFamily,
  fontWeight,
  pageColors,
  radius,
  typography,
} from './web-tokens'
import type { TypographyVariant } from './web-tokens'

/** A group of tokens: values, or further groups of them. */
type TokenGroup = { readonly [name: string]: string | number | TokenGroup }

/**
 * Turns a token name into a part of a CSS custom property: `onAccent` → `on-accent`, `heading1` → `heading-1`.
 *
 * @param name - the key of a token
 * @returns the name in kebab case
 */
const toKebab = (name: string): string => name.replaceAll(/([a-z])([\dA-Z])/g, '$1-$2').toLowerCase()

/**
 * Lists the custom properties of a group of tokens, nested groups included.
 *
 * @param prefix - the name the properties start with
 * @param group - the tokens
 * @param print - writes one value as CSS
 * @returns one declaration per token
 */
const declare = (prefix: string, group: TokenGroup, print: (value: string | number) => string): string[] =>
  Object.entries(group).flatMap(([name, value]) => {
    const property = `${prefix}-${toKebab(name)}`

    return typeof value === 'object' ? declare(property, value, print) : [`  --${property}: ${print(value)};`]
  })

const asIs = String
const inPx = (value: string | number): string => `${value}px`
// The type scale is in `rem`, so it follows the font size of the reader's browser.
const inRem = (value: string | number): string => `${Number(value) / HTML_FONT_SIZE}rem`

const steps = (counts: readonly number[], unit: number): Record<string, number> =>
  Object.fromEntries(counts.map((count) => [String(count), count * unit]))

/**
 * Lists one number of every variant of the type scale, the narrow one next to it where the variant has it.
 *
 * @param pick - takes the number from a size
 * @returns the numbers by the kebab case name of the variant, `-narrow` added for the narrow size
 */
const scale = (pick: (size: { fontSize: number; lineHeight: number }) => number): Record<string, number> => {
  const entries = Object.entries<TypographyVariant>(typography).flatMap(
    ([name, { narrow, ...size }]): [string, number][] => [
      [toKebab(name), pick(size)],
      ...(narrow ? [[`${toKebab(name)}-narrow`, pick(narrow)] as [string, number]] : []),
    ],
  )

  return Object.fromEntries(entries)
}

/**
 * Builds the stylesheet that publishes the design tokens as CSS custom properties. The order of the layers is declared
 * here, so every stylesheet of the design that uses a layer finds it in place.
 *
 * @returns the CSS of `theme.css`
 */
export const buildThemeCss = (): string =>
  [
    '@layer base, shared;',
    '',
    ':root {',
    ...declare('color', brandColors, asIs),
    ...declare('color-page', pageColors, asIs),
    ...declare('space', steps(SPACING_STEPS, SPACING_UNIT), inPx),
    ...declare('size', steps(SIZE_STEPS, SIZE_STEP), inPx),
    ...declare('radius', radius, inPx),
    ...declare('font-family', fontFamily, asIs),
    ...declare('font-weight', fontWeight, asIs),
    ...declare(
      'font-size',
      scale(({ fontSize }) => fontSize),
      inRem,
    ),
    ...declare(
      'line-height',
      scale(({ lineHeight }) => lineHeight),
      asIs,
    ),
    '}',
    '',
  ].join('\n')
