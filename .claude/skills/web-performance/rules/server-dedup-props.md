---
title: Don't send duplicate-derived data across the RSC boundary
impact: LOW
tags: [server, rsc, serialization, props]
---

## Pass raw data once; derive in the client

RSC→client serialization dedupe by **reference**, not value. Passing original + derived copy (`.toSorted()`, `.filter()`, `.map()`, `[...arr]`, `{...obj}`) send data twice — ops create new reference. Derive in client instead.

**Incorrect — array sent twice:**

```tsx
<ClientList usernames={usernames} usernamesOrdered={usernames.toSorted()} />
```

**Correct — send once, sort on client:**

```tsx
<ClientList usernames={usernames} />
```

```tsx
'use client'
const sorted = useMemo(() => [...usernames].sort(), [usernames])
```

Impact scale with data: `string[]`/`number[]` duplicate fully (higher cost); `object[]` duplicate only array shell (nested objects still dedupe by reference). **Exception:** pass derived data when transform expensive or client never need original.