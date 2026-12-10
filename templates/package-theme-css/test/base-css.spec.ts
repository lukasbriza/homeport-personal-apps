import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { findStylesheetProblems } from '../src/find-stylesheet-problems'

const css = readFileSync(path.join(import.meta.dirname, '../src/base.css'), 'utf8')

describe('base.css', () => {
  it('keeps the rules of the design', () => {
    expect(findStylesheetProblems(css)).toEqual([])
  })

  it('stays below the styles of components', () => {
    expect(css).toMatch(/@layer base, shared;\s+@layer base \{/)
  })

  it('paints the page and sets the text font', () => {
    for (const declaration of [
      'background-color: var(--color-page-background)',
      'color: var(--color-page-text)',
      'font-family: var(--font-family-text)',
      'margin: 0',
    ]) {
      expect(css).toContain(declaration)
    }
  })
})
