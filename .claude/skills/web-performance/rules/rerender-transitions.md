---
title: Mark frequent non-urgent updates as transitions
impact: MEDIUM
tags: [rerender, transitions, startTransition]
---

## Wrap high-frequency, non-urgent state updates in startTransition

Frequent updates that need not be immediate (scroll position, big list filter): wrap in `startTransition`. React can interrupt them, input stay responsive.

**Incorrect — every scroll blocks rendering:**

```tsx
useEffect(() => {
  const onScroll = () => setScrollY(window.scrollY)
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}, [])
```

**Correct — non-blocking:**

```tsx
import { startTransition } from 'react'

useEffect(() => {
  const onScroll = () => startTransition(() => setScrollY(window.scrollY))
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}, [])
```

Input-driven expensive renders: use sibling tool `useDeferredValue`.