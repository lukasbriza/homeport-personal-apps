import { brandColors } from '../src/web-tokens'

type ColorType = {
  title: string
  /** The prefix of the custom properties of the group. */
  property: string
  colors: Record<string, string>
}

/**
 * Colors used in the project, mapped for easy display in Storybook.
 */
export const colorDefinition: ColorType[] = [
  { title: 'Primary', property: '--color-primary', colors: brandColors.primary },
  { title: 'Text', property: '--color-body-text', colors: brandColors.bodyText },
  { title: 'Surface', property: '--color-surface', colors: brandColors.surface },
  { title: 'Border', property: '--color-border', colors: brandColors.border },
  { title: 'State Success', property: '--color-state-success', colors: brandColors.state.success },
  { title: 'State Warning', property: '--color-state-warning', colors: brandColors.state.warning },
  { title: 'State Error', property: '--color-state-error', colors: brandColors.state.error },
]
