---
title: Lazy-initialize expensive useState values
impact: MEDIUM
tags: [rerender, useState, initialization]
---

## Pass a function to useState for expensive initial values

`useState(expensive())` runs `expensive()` every render (result used once). Pass function → runs first render only.

**Incorrect — runs on every render:**

```tsx
const [index, setIndex] = useState(buildSearchIndex(items))
```

**Correct — runs once:**

```tsx
const [index, setIndex] = useState(() => buildSearchIndex(items))
```

Use for building indexes/maps, parsing localStorage, reading DOM, heavy transforms. Not needed for primitives or cheap literals (`useState(0)`, `useState({})`).