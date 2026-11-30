---
title: Defer await until the branch that needs it
impact: HIGH
tags: [async, await, early-return]
---

## Defer await into the branch that uses it

Move `await` into branch that needs value. Early-return paths no block on it. Pairs with early returns.

**Incorrect — awaits before the early return:**

```ts
const updateResource = async (resourceId: string, userId: string) => {
  const permissions = await fetchPermissions(userId)
  const resource = await getResource(resourceId)
  if (!resource) return { error: 'Not found' }
  if (!permissions.canEdit) return { error: 'Forbidden' }
  return updateResourceData(resource, permissions)
}
```

**Correct — fetch each thing only once it's needed:**

```ts
const updateResource = async (resourceId: string, userId: string) => {
  const resource = await getResource(resourceId)
  if (!resource) return { error: 'Not found' }

  const permissions = await fetchPermissions(userId)
  if (!permissions.canEdit) return { error: 'Forbidden' }

  return updateResourceData(resource, permissions)
}
```

Most value when early-return path common or deferred call expensive. General form of `async-cheap-condition-before-await`. No over-serialize: two values always needed + independent → prefer `async-parallel`.