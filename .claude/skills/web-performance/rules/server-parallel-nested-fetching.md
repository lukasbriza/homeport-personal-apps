---
title: Chain nested fetches per item, not in two global passes
impact: CRITICAL
tags: [server, parallel-fetching, promises]
---

## Chain dependent fetches inside each item's promise

Each item need follow-up fetch → no two global `Promise.all` passes. One slow item in first pass block follow-ups for all others. Chain per item.

**Incorrect — one slow chat blocks every author fetch:**

```ts
const chats = await Promise.all(chatIds.map((id) => getChat(id)))
const authors = await Promise.all(chats.map((chat) => getUser(chat.author)))
```

**Correct — each item chains `getChat` → `getUser` independently:**

```ts
const authors = await Promise.all(chatIds.map((id) => getChat(id).then((chat) => getUser(chat.author))))
```

Slow item delay only own chain. Rest proceed. Same waterfall lesson as `async-dependencies`, applied per collection item.