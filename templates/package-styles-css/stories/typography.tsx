import typography from '../src/typography.module.css'

const SAMPLE = 'The quick brown fox jumps over the lazy dog'

const variants = [
  'heading-1',
  'heading-2',
  'heading-3',
  'heading-4',
  'heading-5',
  'text-s',
  'text-m',
  'text-l',
  'text-xl',
] as const

export const Variants = () => (
  <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
    {variants.map((variant) => (
      <div key={variant}>
        <small>{variant}</small>
        <p className={typography[variant]} style={{ margin: 0 }}>
          {SAMPLE}
        </p>
      </div>
    ))}
  </div>
)
