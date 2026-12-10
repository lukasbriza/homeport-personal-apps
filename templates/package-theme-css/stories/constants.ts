import { colorDefinition } from './color-definition'

export const palette = colorDefinition.map(({ property, title, colors }) => ({
  title,
  subtitle: `${property}-*`,
  colors,
}))

export const usage = `
import '@lukasbriza/theme-css/theme.css'
import '@lukasbriza/theme-css/base.css'

// In a stylesheet: color: var(--color-primary-main);
`
