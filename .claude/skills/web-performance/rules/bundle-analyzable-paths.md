---
title: Keep import and file paths statically analyzable
impact: HIGH
tags: [bundle, dynamic-import, file-tracing, nextjs]
---

## Make paths literal so the bundler can see them

Build tools narrow includes only when paths obvious at build time. Real path hidden in variable → tool bundles broad candidate set (or widens Next file tracing). Result: bigger server bundles, slower builds, worse cold starts.

**Dynamic imports — incorrect (bundler can't tell what imported):**

```ts
const PAGE_MODULES = {
  home: './pages/home',
  settings: './pages/settings',
} as const

const Page = await import(PAGE_MODULES[pageName])
```

**Correct — explicit map of `() => import(...)`:**

```ts
const PAGE_MODULES = {
  home: () => import('./pages/home'),
  settings: () => import('./pages/settings'),
} as const

const Page = await PAGE_MODULES[pageName]()
```

**File-system paths — incorrect (final path hidden from analysis):**

```ts
const baseDir = path.join(process.cwd(), `content/${contentKind}`)
```

**Correct — literal path per branch:**

```ts
const baseDir =
  kind === ContentKind.Blog
    ? path.join(process.cwd(), 'content/blog')
    : path.join(process.cwd(), 'content/docs')
```

**In this repo:** matters in Next server code. `import`, `require`, `fs` on composed variable can widen output file tracing.