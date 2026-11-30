---
title: Lazy-load heavy components with next/dynamic
impact: CRITICAL
tags: [bundle, dynamic-import, code-splitting]
---

## Defer heavy components off the initial bundle

Load big components not needed for first paint via `next/dynamic`. Keep out of main chunk (helps TTI/LCP).

**Incorrect — editor bundles with main chunk:**

```tsx
import { MonacoEditor } from './monaco-editor'

const CodePanel = ({ code }: { code: string }) => <MonacoEditor value={code} />
```

**Correct — loaded on demand:**

```tsx
import dynamic from 'next/dynamic'

const MonacoEditor = dynamic(() => import('./monaco-editor').then((m) => m.MonacoEditor), {
  ssr: false,
})

const CodePanel = ({ code }: { code: string }) => <MonacoEditor value={code} />
```

Use `ssr: false` for client-only widgets (editors, charts, maps). Pair with `loading` fallback for perceived speed. No dynamic import for small or above-the-fold components — extra request not worth it.