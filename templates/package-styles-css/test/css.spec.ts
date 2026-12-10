import { readFileSync } from 'node:fs'
import path from 'node:path'

import { findStylesheetProblems } from '@lukasbriza/theme-css'
import { describe, expect, it } from 'vitest'

const read = (file: string): string => readFileSync(path.join(import.meta.dirname, '../src', file), 'utf8')

describe.each(['typography.module.css', 'utilities.module.css'])('%s', (file) => {
  it('keeps the rules of the design', () => {
    expect(findStylesheetProblems(read(file))).toEqual([])
  })

  it('puts its rules in the shared layer', () => {
    expect(read(file)).toMatch(/@layer base, shared;\s+@layer shared \{/)
  })
})

describe('typography.module.css', () => {
  it.each(['heading-1', 'heading-2', 'heading-3', 'heading-4', 'heading-5', 'text-s', 'text-m', 'text-l', 'text-xl'])(
    'has the .%s variant',
    (name) => {
      expect(read('typography.module.css')).toContain(`.${name} {`)
    },
  )

  it('makes the first three headings smaller below the md breakpoint', () => {
    expect(read('typography.module.css')).toContain('@media (max-width: 1024px)')
  })
})
