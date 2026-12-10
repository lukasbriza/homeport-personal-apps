import { Switch as BaseSwitch } from '@base-ui/react/switch'
import clsx from 'clsx'

import styles from './switch.module.css'

export type SwitchProps = {
  label: string
  checked?: boolean
  className?: string
  defaultChecked?: boolean
  disabled?: boolean
  name?: string
  onCheckedChange?: (checked: boolean) => void
}

// No 'use client': Base UI marks its own parts as client components, the wrapper has no state of its own.
export const Switch = ({ className, label, ...props }: SwitchProps) => (
  <label className={clsx(styles.root, className)}>
    <BaseSwitch.Root className={styles.track} {...props}>
      <BaseSwitch.Thumb className={styles.thumb} />
    </BaseSwitch.Root>
    {label}
  </label>
)
