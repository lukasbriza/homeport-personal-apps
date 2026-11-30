---
title: Derive state during render, not in an effect
impact: MEDIUM
tags: [rerender, derived-state, useEffect]
---

## Compute derived values inline; don't mirror them in state

Value computable from current props/state → compute during render. No storing in `useState` + syncing via `useEffect` — adds render, copy drifts.

**Incorrect — redundant state + effect:**

```tsx
const Form = () => {
  const [firstName, setFirstName] = useState('First')
  const [lastName, setLastName] = useState('Last')
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    setFullName(`${firstName} ${lastName}`)
  }, [firstName, lastName])

  return <p>{fullName}</p>
}
```

**Correct — derive during render:**

```tsx
const Form = () => {
  const [firstName, setFirstName] = useState('First')
  const [lastName, setLastName] = useState('Last')
  const fullName = `${firstName} ${lastName}`

  return <p>{fullName}</p>
}
```

(Perf version of `coding-conventions` skill (references/react.md) "derive, don't mirror". Reset state on prop change → prefer `key` over effect.)