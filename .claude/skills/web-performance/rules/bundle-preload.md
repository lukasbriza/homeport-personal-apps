---
title: Preload heavy bundles on user intent
impact: MEDIUM
tags: [bundle, preload, hover, prefetch]
---

## Warm up a lazy bundle on hover/focus

Lazy-loaded component (`bundle-dynamic-imports`): fire its `import()` on first intent sign (hover or focus). Bundle ready by click.

```tsx
const EditorButton = ({ onClick }: { onClick: () => void }) => {
  const preload = () => {
    if (typeof window !== 'undefined') void import('./monaco-editor')
  }

  return (
    <button type="button" onMouseEnter={preload} onFocus={preload} onClick={onClick}>
      Open editor
    </button>
  )
}
```

Same for flag flip on: `void import('./monaco-editor')` in effect keyed on flag.
`import()` cached, so preload + later lazy load share one request. Keep
`typeof window` guard so it stays out of server bundle.