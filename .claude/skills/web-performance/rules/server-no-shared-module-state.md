---
title: Never store request data in module-level state on the server
impact: HIGH
tags: [server, rsc, ssr, concurrency, security]
---

## Module scope is process-wide, not request-local

Server module-level vars shared across all concurrent renders. Request-scoped data (current user, request context) in module state leak one user's data into another's response. Pass request data down tree instead.

**Incorrect — `currentUser` leaks across overlapping requests:**

```tsx
let currentUser: User | null = null

const Page = async () => {
  currentUser = await auth()
  return <Dashboard />
}

const Dashboard = () => <div>{currentUser?.name}</div>
```

**Correct — keep local to render tree:**

```tsx
const Page = async () => {
  const user = await auth()
  return <Dashboard user={user} />
}

const Dashboard = ({ user }: { user: User | null }) => <div>{user?.name}</div>
```

Safe at module scope: immutable config/assets loaded once (`server-hoist-static-io`), caches keyed correctly for cross-request reuse, stateless singletons. Never per-user/per-request mutable data.