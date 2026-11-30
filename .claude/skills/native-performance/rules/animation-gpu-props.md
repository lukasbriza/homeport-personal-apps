---
title: Animate transform/opacity, not layout props
impact: HIGH
tags: [animation, reanimated, ui-thread]
---

## Animate compositor properties

`transform` (translate/scale/rotate) + `opacity` run on compositor, stay 60/120fps.
Animating layout props (`width`, `height`, `top`, `margin`, `flex`) force layout + paint every frame, drop frames. Reframe size/position animations as transforms.

**Avoid:**

```tsx
const style = useAnimatedStyle(() => ({ width: w.value, top: y.value })) // layout every frame
```

**Prefer:**

```tsx
const style = useAnimatedStyle(() => ({
  transform: [{ translateY: y.value }, { scaleX: scale.value }],
  opacity: o.value,
}))
```

Real layout change (list insert/remove, container resize)? Use Reanimated **layout animations** / `entering`/`exiting`, not hand-animated layout props.