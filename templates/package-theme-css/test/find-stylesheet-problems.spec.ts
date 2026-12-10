import { describe, expect, it } from 'vitest'

import { findStylesheetProblems } from '../src/find-stylesheet-problems'

describe('findStylesheetProblems', () => {
  it('accepts a stylesheet that keeps the rules', () => {
    const css = `/* #fff in a comment is fine */
.a { color: var(--color-primary-main); }
@media (max-width: 1024px) { .a { gap: var(--space-2); } }
@media print { .a { display: none; } }`

    expect(findStylesheetProblems(css)).toEqual([])
  })

  it('reports a bare colour, an unknown property and a media query out of the design', () => {
    const css = `.a { color: #ff0000; background: var(--color-nothing); }
@media (max-width: 999px) { .a { gap: 0; } }`

    expect(findStylesheetProblems(css)).toEqual([
      'bare colour #ff0000',
      'unknown property --color-nothing',
      'media query (max-width: 999px)',
    ])
  })
})
