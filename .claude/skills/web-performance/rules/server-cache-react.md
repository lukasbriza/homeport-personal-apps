---
title: Deduplicate per-request work with React.cache()
impact: MEDIUM
tags: [server, cache, react-cache, deduplication]
---

## Wrap request-scoped queries in `cache()`

`cache()` from React dedupes async call within one server request. Many callers in tree, query run once. Best for auth + DB reads.

```ts
import { cache } from 'react'

export const getCurrentUser = cache(async () => {
  const session = await auth()
  if (!session?.user?.id) return null
  return db.user.findUnique({ where: { id: session.user.id } })
})
```

**Use primitive args.** `cache()` keys by `Object.is`. Fresh inline object = always miss:

```ts
const getUser = cache(async (uid: string) => db.user.findUnique({ where: { id: uid } }))

getUser('1') // runs
getUser('1') // cache hit
```

(Must pass object? Pass same reference.)

**Next note:** Next already dedupes `fetch()` per request. No `cache()` needed there. Use `cache()` for non-fetch work: Prisma/DB queries, auth checks, heavy computation, fs reads.