---
title: Start dependent promises early, await them together
impact: CRITICAL
tags: [async, parallelization, dependencies]
---

## Maximize parallelism with partial dependencies

Some ops depend on others? Don't serialize whole chain. Create each promise early (dependent one chains off parent's promise), `await` together. Independent work overlaps.

**Incorrect — `profile` waits for `config` needlessly:**

```ts
const [user, config] = await Promise.all([fetchUser(), fetchConfig()])
const profile = await fetchProfile(user.id)
```

**Correct — `config` and `profile` run parallel:**

```ts
const userPromise = fetchUser()
const profilePromise = userPromise.then((user) => fetchProfile(user.id))

const [user, config, profile] = await Promise.all([userPromise, fetchConfig(), profilePromise])
```

`profile` starts once `user` resolves. `config` runs whole time. Extends `async-parallel` to graphs with partial dependencies. No extra library needed.