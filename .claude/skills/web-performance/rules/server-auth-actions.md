---
title: Authenticate server actions like public endpoints
impact: CRITICAL
tags: [server, server-actions, security, authorization]
---

## Auth + authz inside every server action

`'use server'` action = public endpoint. Callable directly, so middleware/layout guards no protect it. Verify authentication **and** authorization inside each action. Validate input first.

**Incorrect — anyone can call:**

```ts
'use server'

export const deleteUser = async (userId: string) => {
  await db.user.delete({ where: { id: userId } })
  return { success: true }
}
```

**Correct — validate → authenticate → authorize → mutate:**

```ts
'use server'

import { object, string } from 'yup'

import { verifySession } from '@/lib/auth'

const schema = object({ userId: string().uuid().required() })

export const deleteUser = async (input: unknown) => {
  const { userId } = await schema.validate(input)

  const session = await verifySession()
  if (!session) throw new Error('Unauthorized')
  if (session.user.role !== 'admin' && session.user.id !== userId) {
    throw new Error('Forbidden')
  }

  await db.user.delete({ where: { id: userId } })
  return { success: true }
}
```

Order matter: validate untrusted input first, then auth, then authz, then mutation. Same discipline as NestJS controller — never trust caller.