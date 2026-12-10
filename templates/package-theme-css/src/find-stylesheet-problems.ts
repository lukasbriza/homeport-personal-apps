import { buildThemeCss } from './theme-css'
import { breakpoint } from './web-tokens'

/**
 * Lists where a stylesheet of the design breaks its rules: a bare hex colour (colours come from the tokens), a custom
 * property the theme does not publish, or a media query other than `print` and the breakpoints of the design (`@media`
 * cannot read custom properties, so the widths are written as numbers and checked here). The specs of the packages and
 * apps with stylesheets use it.
 *
 * @param css - the content of the stylesheet
 * @returns one entry per problem, none for a stylesheet that keeps the rules
 */
export const findStylesheetProblems = (css: string): string[] => {
  const rules = css.replaceAll(/\/\*[\S\s]*?\*\//g, '')
  const published = new Set([...buildThemeCss().matchAll(/(--[\da-z-]+):/g)].map(([, name]) => name))
  const queries = new Set([
    'print',
    ...Object.values(breakpoint).flatMap((width) => [`(max-width: ${width}px)`, `(min-width: ${width}px)`]),
  ])

  const colours = [...rules.matchAll(/#[\da-f]{3,8}\b/gi)].map(([colour]) => `bare colour ${colour}`)
  const properties = [...rules.matchAll(/var\(\s*(--[\da-z-]+)/g)]
    .filter(([, name]) => !published.has(name))
    .map(([, name]) => `unknown property ${name}`)
  const media = [...rules.matchAll(/@media\s+([^{]+?)\s*\{/g)]
    .filter(([, query]) => !queries.has(query))
    .map(([, query]) => `media query ${query}`)

  return [...colours, ...properties, ...media]
}
