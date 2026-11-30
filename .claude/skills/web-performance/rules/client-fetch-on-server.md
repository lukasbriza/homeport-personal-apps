---
title: Don't fetch in useEffect; fetch on the server
impact: MEDIUM-HIGH
tags: [client, data-fetching, rsc]
---

## Prefer server fetching over client `useEffect` fetches

Fetch in `useEffect` run after render (waterfall), no dedupe across instances, ship fetch logic to client. Fetch in Server Component, pass data down. Calls that must run on client: use typed `$api` client (`@/lib/api`, from `@lukasbriza/api`).

**Avoid:**

```tsx
const UserList = () => {
  const [users, setUsers] = useState<User[]>([])
  useEffect(() => {
    void fetch('/api/users').then((r) => r.json()).then(setUsers)
  }, [])
  // ...
}
```

**Prefer — fetch on the server, pass down:**

```tsx
const Page = async () => {
  const users = await getUsers()
  return <UserList users={users} />
}
```

Need client fetch with caching/dedup across components? Add data library (e.g. SWR or TanStack Query) on purpose. No hand-rolled `useEffect` fetching.