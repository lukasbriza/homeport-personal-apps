import type { Meta, StoryObj } from '@storybook/react-vite'

import { Text } from '../../src/index.js'

const meta = {
  component: Text,
  title: 'Text',
  args: { children: 'The quick brown fox jumps over the lazy dog' },
  argTypes: { as: { control: 'text' } },
} satisfies Meta<typeof Text>

type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Heading: Story = { args: { as: 'h1', variant: 'heading-1' } }

export const Contrast: Story = { args: { tone: 'contrast' }, parameters: { backgrounds: { value: 'dark' } } }

export default meta
