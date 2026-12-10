import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Text } from './text'

describe('Text', () => {
  it('renders a paragraph in the primary text-m variant by default', () => {
    render(<Text>Hello</Text>)

    const element = screen.getByText('Hello')

    expect(element.tagName).toBe('P')
    expect(element).toHaveAttribute('data-variant', 'text-m')
    expect(element).toHaveAttribute('data-tone', 'primary')
  })

  it('renders the element, variant and tone it is given', () => {
    render(
      <Text as="h1" tone="contrast" variant="heading-1">
        Title
      </Text>,
    )

    const element = screen.getByRole('heading', { level: 1 })

    expect(element).toHaveAttribute('data-variant', 'heading-1')
    expect(element).toHaveAttribute('data-tone', 'contrast')
  })
})
