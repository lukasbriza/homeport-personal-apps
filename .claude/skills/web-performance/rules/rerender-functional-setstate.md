---
title: Use functional setState when it depends on current state
impact: MEDIUM
tags: [rerender, useState, useCallback, closures]
---

## `setX(curr => …)` avoids stale closures and unstable callbacks

Next state depends on current state → use updater form. Removes state from callback deps (stable ref, fewer child re-renders), can't read stale value.

**Incorrect — `items` dep recreates callback / stale closure risk:**

```tsx
const addItems = useCallback((next: Item[]) => setItems([...items, ...next]), [items])
```

**Correct — stable, always latest:**

```tsx
const addItems = useCallback((next: Item[]) => setItems((curr) => [...curr, ...next]), [])
```

Use whenever `setState` reads previous value (handlers, async, inside `useCallback`/`useMemo`).
Direct form fine for static values or values only from arguments/props.