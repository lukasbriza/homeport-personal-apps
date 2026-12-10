import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import { findStylesheetProblems } from '@lukasbriza/theme-css'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)

const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' }).filter((file) =>
  file.endsWith('.css'),
)

describe('stylesheets', () => {
  it.each(files)('%s keeps the rules of the design', (file) => {
    expect(findStylesheetProblems(readFileSync(path.join(import.meta.dirname, file), 'utf8'))).toEqual([])
  })

  it.each(files)('%s composes only classes that exist', (file) => {
    const css = readFileSync(path.join(import.meta.dirname, file), 'utf8')

    for (const [, name, module] of css.matchAll(/composes:\s*([\w-]+)\s+from\s+'([^']+)'/g)) {
      const target = readFileSync(require.resolve(module), 'utf8')

      expect(target).toContain(`.${name} {`)
    }
  })
})
