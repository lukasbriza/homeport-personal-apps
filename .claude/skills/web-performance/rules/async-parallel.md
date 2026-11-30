---
title: Run independent async operations in parallel
impact: CRITICAL
tags: [async, parallelization, waterfalls]
---

## Parallelize independent awaits

Async ops independent → run concurrently with `Promise.all`, not await one by one. Sequential awaits = waterfall (N round trips).

**Incorrect — sequential, 3 round trips:**

```ts
const user = await fetchUser()
const posts = await fetchPosts()
const comments = await fetchComments()
```

**Correct — parallel, 1 round trip:**

```ts
const [user, posts, comments] = await Promise.all([fetchUser(), fetchPosts(), fetchComments()])
```

**In this repo:** applies in Next Server Components / route handlers, NestJS services.
Parallelize only truly independent calls. One needs other's result → keep await chain.