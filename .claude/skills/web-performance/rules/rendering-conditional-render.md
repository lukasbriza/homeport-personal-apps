---
title: Use a ternary, not &&, for conditional rendering
impact: LOW
tags: [rendering, jsx, conditional]
---

## Guard JSX with `cond ? … : null`, not `cond && …`

`{value && <X/>}` render falsy value itself when `0` or `NaN` (React render numbers).
Use ternary (or coerce to real boolean). Nothing leak into DOM.

**Incorrect — render `0` when `count === 0`:**

```tsx
const Badge = ({ count }: { count: number }) => <div>{count && <span className="badge">{count}</span>}</div>
```

**Correct — render nothing when `count === 0`:**

```tsx
const Badge = ({ count }: { count: number }) => (
  <div>{count > 0 ? <span className="badge">{count}</span> : null}</div>
)
```

Same trap with `items.length && …` (render `0` when empty). Strings/booleans safe. Numbers not.