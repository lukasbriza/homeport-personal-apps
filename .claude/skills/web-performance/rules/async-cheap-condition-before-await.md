---
title: Check cheap sync conditions before awaiting flags
impact: HIGH
tags: [async, await, feature-flags, short-circuit]
---

## Guard awaits with cheap conditions

Branch awaits flag/remote value AND needs cheap sync condition (local props, request metadata, already-loaded state)? Check cheap condition first. Else async call paid even on cold path where compound check never true.

**Incorrect — always awaits flag:**

```ts
const flag = await getFlag()
if (flag && isEligible) {
  // ...
}
```

**Correct — skip flag fetch when cheap guard fails:**

```ts
if (isEligible) {
  const flag = await getFlag()
  if (flag) {
    // ...
  }
}
```

Matters when await hits network, feature-flag service, `React.cache`, or DB. Keep original order if cheap condition actually expensive, depends on flag, or side effects must run in fixed order.