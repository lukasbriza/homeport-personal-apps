---
title: Share one global event listener across hook instances
impact: LOW
tags: [client, event-listeners, subscription]
---

## One window listener, not one per hook call

Hook doing `window.addEventListener` in `useEffect` register new listener per instance.
Global events (keydown, resize, scroll) used by many components: keep module-level registry,
install single listener.

```ts
const callbacks = new Set<(e: KeyboardEvent) => void>()
let installed = false

const ensureListener = () => {
  if (installed || typeof window === 'undefined') return
  window.addEventListener('keydown', (e) => callbacks.forEach((cb) => cb(e)))
  installed = true
}

export const useKeydown = (onKey: (e: KeyboardEvent) => void) => {
  useEffect(() => {
    ensureListener()
    callbacks.add(onKey)
    return () => {
      callbacks.delete(onKey)
    }
  }, [onKey])
}
```

N components now share one `keydown` listener. Pass **stable** `onKey` (memoized) so effect
no churn. Single listener = intentional module-level singleton, not per-request state.