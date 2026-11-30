---
name: web-performance
description: React and Next.js performance guidelines for this monorepo. Apply when writing, reviewing, or refactoring React components, Next routes / Server Components, data fetching, bundle size, or anything performance-sensitive (waterfalls, re-renders, server-side cost). Complements the `coding-conventions` skill (architecture) and eslint (mechanical rules).
---

# React & Next.js performance

Perf rules grouped by impact. This = **performance axis**; architecture + conventions live in `coding-conventions` skill (references/react.md, references/nextjs.md). Task touch area → read specific `rules/<name>.md` for why + before/after.

## Rules

### Eliminating waterfalls — CRITICAL
- `async-parallel` — run independent async ops parallel with `Promise.all`.
- `async-cheap-condition-before-await` — check cheap sync guards before awaiting flags/remote values.
- `async-defer-await` — move `await` into branch that need it (pairs with early returns).
- `async-dependencies` — start dependent promises early, await together (partial-dependency graphs).
- `async-suspense-boundaries` — stream slow subtrees with `<Suspense>`, no blocking layout.

### Bundle size — CRITICAL
- `bundle-barrel-imports` — no importing big libs through barrel; use `optimizePackageImports`.
- `bundle-analyzable-paths` — keep import/file paths literal so tools no over-include.
- `bundle-dynamic-imports` — lazy-load heavy client-only components with `next/dynamic`.
- `bundle-defer-third-party` — load analytics/logging after hydration (dynamic `ssr: false`).
- `bundle-conditional` — dynamic-import heavy modules/data only when feature enabled.
- `bundle-preload` — warm lazy bundle on hover/focus.

### Server-side — HIGH
- `server-auth-actions` — authenticate + authorize inside every server action; validate first.
- `server-cache-react` — dedupe request-scoped DB/auth work with React `cache()`.
- `server-dedup-props` — pass raw data once across RSC boundary; derive in client.
- `server-hoist-static-io` — read request-invariant assets (fonts/config) at module level, once.
- `server-no-shared-module-state` — never put request/user data in module-level state on server.
- `server-serialization` — pass only fields client use across RSC boundary.
- `server-parallel-fetching` — co-locate each RSC fetch in own async component so siblings run parallel.
- `server-parallel-nested-fetching` — chain each item's dependent fetch so slow one no block others.
- `server-after-nonblocking` — run logging/analytics side effects in Next `after()`, not before response.

### Client-side data fetching — MEDIUM-HIGH
- `client-fetch-on-server` — prefer server fetching over `useEffect` fetches; add data lib deliberately if needed.
- `client-event-listeners` — share one global window listener across hook instances via module registry.
- `client-passive-event-listeners` — mark touch/wheel listeners `{ passive: true }` when no preventDefault.
- `client-localstorage-schema` — version + minimize localStorage, always wrap access in try/catch.

### Re-render optimization — MEDIUM
- `rerender-defer-reads` — no subscribing to state (searchParams/store) only read in callbacks.
- `rerender-derived-state-no-effect` — derive values during render; no mirroring in state via effects.
- `rerender-no-inline-components` — define components at module scope; pass props, no nesting (avoid remounts).
- `rerender-lazy-state-init` — pass function to `useState` for expensive initial values.
- `rerender-functional-setstate` — use `setX(curr => …)` when next state depend on current.
- `rerender-move-effect-to-event` — run user-action side effects in handler, not state+effect.
- `rerender-transitions` — wrap frequent non-urgent updates in `startTransition`.

### Rendering — MEDIUM
- `rendering-conditional-render` — use `cond ? … : null` (not `cond && …`) so `0`/`NaN` no render.