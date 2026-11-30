---
title: Memoize list rows; keep renderItem/keyExtractor stable
impact: HIGH
tags: [lists, rerender, memo]
---

## Stable row identity keeps virtualization cheap

New `renderItem`/`keyExtractor` fn or inline row component each render defeats list bail-out, re-renders visible rows. Define once, memoize row.

**Avoid:**

```tsx
<FlatList
  data={items}
  renderItem={({ item }) => <Row item={item} onPress={() => open(item.id)} />} // new fns each render
/>
```

**Prefer:**

```tsx
const Row = memo(({ item, onOpen }: RowProps) => (
  <Pressable onPress={() => onOpen(item.id)}>
    <BodyText>{item.title}</BodyText>
  </Pressable>
))

const keyExtractor = (item: Item) => item.id
const renderItem = useCallback(({ item }: { item: Item }) => <Row item={item} onOpen={onOpen} />, [onOpen])
```

- `keyExtractor` must return **stable, unique** id — never array index for reorderable data.
- Pass memoized `onOpen` (stable handler) so `Row`'s `memo` holds.
- On `FlashList`, add `getItemType` for mixed-shape lists so it recycles per type.