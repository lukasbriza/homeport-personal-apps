import typography from '@lukasbriza/styles-css/typography.module.css'
import clsx from 'clsx'
import type { ElementType, ReactNode } from 'react'

import styles from './text.module.css'

export type TextVariant =
  'heading-1' | 'heading-2' | 'heading-3' | 'heading-4' | 'heading-5' | 'text-l' | 'text-m' | 'text-s' | 'text-xl'
export type TextTone = 'contrast' | 'primary' | 'secondary'

export type TextProps = {
  children: ReactNode
  /** The element to render. */
  as?: ElementType
  className?: string
  tone?: TextTone
  variant?: TextVariant
}

// No 'use client': the component has no interaction, so it renders on the server.
export const Text = ({ as: Element = 'p', children, className, tone = 'primary', variant = 'text-m' }: TextProps) => (
  <Element className={clsx(styles.root, typography[variant], className)} data-tone={tone} data-variant={variant}>
    {children}
  </Element>
)
