---
title: Run side effects after the response with after()
impact: MEDIUM
tags: [server, side-effects, logging, analytics]
---

## Don't block the response on logging/analytics

Move non-critical side effects (logging, analytics, notifications, cache invalidation) into Next's `after()`. Response sent first, work run in background.

**Incorrect — logging delays response:**

```ts
export const POST = async (request: Request) => {
  await updateDatabase(request)
  await logUserAction({ userAgent: request.headers.get('user-agent') ?? 'unknown' })
  return Response.json({ status: 'success' })
}
```

**Correct — respond now, log after:**

```ts
import { after } from 'next/server'

export const POST = async (request: Request) => {
  await updateDatabase(request)

  after(async () => {
    await logUserAction({ userAgent: request.headers.get('user-agent') ?? 'unknown' })
  })

  return Response.json({ status: 'success' })
}
```

`after()` runs even on error/redirect. Works in route handlers, server actions, Server Components. Use for audit logs, analytics, notifications, cache invalidation, cleanup.