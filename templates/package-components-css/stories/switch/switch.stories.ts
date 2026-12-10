import type { Meta, StoryObj } from '@storybook/react-vite'

import { Switch } from '../../src/index.js'

const meta = {
  component: Switch,
  title: 'Switch',
  args: { label: 'Notifications' },
} satisfies Meta<typeof Switch>

type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

export const Disabled: Story = { args: { disabled: true } }

export default meta
