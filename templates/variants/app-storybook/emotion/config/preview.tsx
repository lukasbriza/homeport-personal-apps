import { ThemeProvider, useTheme, webTheme, type WebTheme } from '@lukasbriza/theme'
import type { Decorator, Preview, ReactRenderer } from '@storybook/react-vite'
import { useEffect, type FunctionComponent } from 'react'
import type { PartialStoryFn, StoryContext } from 'storybook/internal/types'
import { INITIAL_VIEWPORTS, MINIMAL_VIEWPORTS } from 'storybook/viewport'

declare global {
  // A global augmentation can only be merged into an interface.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    theme: WebTheme
  }
}

const RootStory: FunctionComponent<{ context: StoryContext; story: PartialStoryFn<ReactRenderer> }> = ({
  context,
  story: Story,
}) => {
  const theme = useTheme()

  useEffect(() => {
    window.parent.window.theme = theme
  }, [theme])

  return <Story {...context} />
}

const RootDecorator: Decorator = (story, context) => (
  <ThemeProvider>
    <RootStory context={context} story={story} />
  </ThemeProvider>
)

const preview: Preview = {
  decorators: [RootDecorator],
  initialGlobals: { backgrounds: { value: 'dark' } },
  parameters: {
    backgrounds: {
      options: {
        light: { name: 'light', value: webTheme.palette.surface.contrast },
        dark: { name: 'dark', value: webTheme.palette.surface.background },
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
