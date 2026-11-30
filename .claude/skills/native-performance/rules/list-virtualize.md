---
title: Virtualize long lists; never .map() in a ScrollView
impact: CRITICAL
tags: [lists, memory, scroll]
---

## Use a virtualized list, not a mapped ScrollView

`.map()` inside `ScrollView` mounts **every** row up front. Memory + mount cost grow with data, so jank/OOM hit real devices. `FlatList` (built in) or `FlashList` (`@shopify/flash-list`, faster for large/heterogeneous data) render only on-screen rows.

**Avoid:**

```tsx
<ScrollView>
  {items.map((item) => (
    <Row key={item.id} item={item} />
  ))}
</ScrollView>
```

**Prefer:**

```tsx
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem} // stable ref — see list-render-item-stable
/>
```

Mapped `ScrollView` OK **only** for small fixed set (handful of items, all fit). Anything unbounded or data-driven → virtualize.