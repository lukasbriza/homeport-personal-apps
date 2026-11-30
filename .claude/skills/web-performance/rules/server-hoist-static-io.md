---
title: Hoist static I/O to module level
impact: HIGH
tags: [server, io, route-handlers, og-image]
---

## Load request-invariant assets once, not per request

Fonts, logos, config, templates — anything same across requests — read at module level. Module code run once on import; read inside handler run every request.

**Incorrect — font read every request:**

```tsx
import { ImageResponse } from 'next/og'

export const GET = async (request: Request) => {
  const font = await fetch(new URL('./fonts/Inter.ttf', import.meta.url)).then((r) => r.arrayBuffer())
  return new ImageResponse(<div style={{ fontFamily: 'Inter' }}>Hello</div>, {
    fonts: [{ name: 'Inter', data: font }],
  })
}
```

**Correct — start read once at module load, await in handler:**

```tsx
import { ImageResponse } from 'next/og'

const fontPromise = fetch(new URL('./fonts/Inter.ttf', import.meta.url)).then((r) => r.arrayBuffer())

export const GET = async (request: Request) => {
  const font = await fontPromise // already loaded after the first request
  return new ImageResponse(<div style={{ fontFamily: 'Inter' }}>Hello</div>, {
    fonts: [{ name: 'Inter', data: font }],
  })
}
```

Sync `readFileSync` at module top also fine (blocks only during init). **Don't** hoist per-user/per-request data, files changing at runtime, huge files, or secrets that shouldn't linger in memory.