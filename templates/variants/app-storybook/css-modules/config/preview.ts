import '@lukasbriza/theme-css/theme.css'
import '@lukasbriza/theme-css/base.css'

import type { Preview } from '@storybook/react-vite'
import { INITIAL_VIEWPORTS, MINIMAL_VIEWPORTS } from 'storybook/viewport'

// No provider: the theme is a stylesheet. `base.css` paints the page, so stories need no wrapper.
const preview: Preview = {
  initialGlobals: { backgrounds: { value: 'dark' } },
  parameters: {
    backgrounds: {
      options: {
        light: { name: 'light', value: 'var(--color-surface-contrast)' },
        dark: { name: 'dark', value: 'var(--color-page-background)' },
      },
    },
    viewport: {
      options: {
        ...INITIAL_VIEWPORTS,
        ...MINIMAL_VIEWPORTS,
      },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['*', ['Docs', 'Overview', '*']],
      },
    },
  },
}

export default preview
