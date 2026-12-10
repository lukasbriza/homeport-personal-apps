import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Switch } from './switch'

describe('Switch', () => {
  it('starts unchecked and reports the change when it is clicked', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch label="Notifications" onCheckedChange={onCheckedChange} />)

    const control = screen.getByRole('switch', { name: 'Notifications' })

    expect(control).toHaveAttribute('data-unchecked')

    await userEvent.click(control)

    expect(control).toHaveAttribute('data-checked')
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything())
  })

  it('ignores a click when it is disabled', async () => {
    render(<Switch disabled label="Notifications" />)

    const control = screen.getByRole('switch', { name: 'Notifications' })
    await userEvent.click(control)

    expect(control).toHaveAttribute('data-disabled')
    expect(control).toHaveAttribute('data-unchecked')
  })
})
