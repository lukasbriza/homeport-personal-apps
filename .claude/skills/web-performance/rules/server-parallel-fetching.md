---
title: Parallelize RSC data fetching via composition
impact: CRITICAL
tags: [server, rsc, parallel-fetching, composition]
---

## Fetch in sibling components, not in a parent that blocks children

Async parent awaiting before render children → children fetches serialized. Move each fetch into own async component → siblings fetch in parallel.

**Incorrect — `Sidebar` wait for page fetch:**

```tsx
const Page = async () => {
  const header = await fetchHeader()
  return (
    <div>
      <div>{header}</div>
      <Sidebar />
    </div>
  )
}

const Sidebar = async () => {
  const items = await fetchSidebarItems()
  return <nav>{items.map(renderItem)}</nav>
}
```

**Correct — each component fetch own data; siblings run parallel:**

```tsx
const Header = async () => {
  const data = await fetchHeader()
  return <div>{data}</div>
}

const Sidebar = async () => {
  const items = await fetchSidebarItems()
  return <nav>{items.map(renderItem)}</nav>
}

const Page = () => (
  <div>
    <Header />
    <Sidebar />
  </div>
)
```

RSC-component version of `async-parallel`: co-locate each fetch with component using it, keep parent sync. Combine with `async-suspense-boundaries` → stream independently.