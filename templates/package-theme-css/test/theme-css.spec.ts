import { mono } from '@lukasbriza/tokens'
import { describe, expect, it } from 'vitest'

import { buildThemeCss } from '../src/theme-css'
import {
  SIZE_STEPS,
  SPACING_STEPS,
  brandColors,
  fontFamily,
  fontWeight,
  pageColors,
  radius,
  typography,
} from '../src/web-tokens'

const css = buildThemeCss()
const properties = new Map(
  [...css.matchAll(/--([\da-z-]+): ([^;]+);/g)].map(([, name, value]) => [name, value] as const),
)

/**
 * Lists the values of a group of tokens, nested groups included.
 *
 * @param group - the tokens
 * @returns every value of the group
 */
const leaves = (group: Record<string, unknown>): unknown[] =>
  Object.values(group).flatMap((value) =>
    typeof value === 'object' ? leaves(value as Record<string, unknown>) : [value],
  )

describe('buildThemeCss', () => {
  it.each([
    ['color-primary-main', mono[2]],
    ['color-body-text-contrast', brandColors.bodyText.contrast],
    ['color-state-error-secondary', brandColors.state.error.secondary],
    ['color-border-active-hover', brandColors.border.activeHover],
    ['color-page-background', pageColors.background],
    ['space-4', '20px'],
    ['size-32', '160px'],
    ['radius-m', `${radius.m}px`],
    ['radius-2xl', `${radius['2xl']}px`],
    ['font-weight-bold', `${fontWeight.bold}`],
    ['font-size-heading-1', '3rem'],
    ['font-size-heading-1-narrow', '1.5rem'],
    ['font-size-text-xl', '1.125rem'],
    ['line-height-text-m', '1.42857'],
    ['line-height-heading-2-narrow', '1.4'],
    ['font-family-text', fontFamily.text],
  ])('publishes --%s as %s', (name, value) => {
    expect(properties.get(name)).toBe(value)
  })

  it('publishes one property per token, nothing else', () => {
    const narrow = Object.values(typography).filter((variant) => 'narrow' in variant).length
    const variants = Object.keys(typography).length

    expect(properties.size).toBe(
      leaves(brandColors).length +
        leaves(pageColors).length +
        SPACING_STEPS.length +
        SIZE_STEPS.length +
        Object.keys(radius).length +
        Object.keys(fontFamily).length +
        Object.keys(fontWeight).length +
        (variants + narrow) * 2,
    )
  })

  it('publishes every colour of the tokens unchanged', () => {
    const colours = [...properties].filter(([name]) => name.startsWith('color-')).map(([, value]) => value)

    expect(colours).toEqual([...leaves(brandColors), ...leaves(pageColors)])
  })

  it('declares the order of the layers', () => {
    expect(css.startsWith('@layer base, shared;')).toBe(true)
  })
})
