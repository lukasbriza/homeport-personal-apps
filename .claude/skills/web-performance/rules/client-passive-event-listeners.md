---
title: Use passive listeners for touch/wheel events
impact: MEDIUM
tags: [client, event-listeners, scrolling, touch, wheel]
---

## Mark scroll-related listeners passive

Add `{ passive: true }` to `touchstart`/`touchmove`/`wheel` listeners that don't call `preventDefault()`. Without it, browser wait for handler before scroll → input delay.

**Incorrect:**

```ts
useEffect(() => {
  const onWheel = (e: WheelEvent) => track(e.deltaY)
  document.addEventListener('wheel', onWheel)
  return () => document.removeEventListener('wheel', onWheel)
}, [])
```

**Correct:**

```ts
useEffect(() => {
  const onWheel = (e: WheelEvent) => track(e.deltaY)
  document.addEventListener('wheel', onWheel, { passive: true })
  return () => document.removeEventListener('wheel', onWheel)
}, [])
```

**Passive**: tracking/analytics/logging, never prevent default. **Not passive**: custom swipe/zoom or other need for `preventDefault()`.