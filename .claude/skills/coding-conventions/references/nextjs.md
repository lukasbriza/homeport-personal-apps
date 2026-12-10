# Next.js (App Router) conventions

Read with `coding-conventions` (base) and `react.md`. Applies to `apps/*` Next apps.
Perf rules (RSC waterfalls, bundle, streaming) live in `web-performance` skill.

## Structure — thin routes, real code in `src/`

`src/app/` holds **only thin route files that re-export** real implementation:

```ts
// src/app/[locale]/layout.ts
export { RootLayout as default, generateMetadata, generateStaticParams } from '@/layout/root-layout'
```

| Lives in | What |
|---|---|
| `src/app/[locale]/**` | route files — re-export only, no logic |
| `src/modules/<feature>/` | feature pages/components (`page.tsx`, etc.) |
| `src/layout/**` | layouts + emotion SSR `registry/` (emotion variant) or `globals.css` (css-modules variant) |
| `src/i18n/**` | next-international config, `client`, `server`, `locales/` |
| `src/lib/api.ts` | binds shared `@lukasbriza/api` → `$api` |
| `src/shared/types.ts` | shared route types |

Import via `@/*` alias, never long relative paths.

## Server vs client components

- Server Component default. Add `'use client'` only for interactivity/browser APIs, low in tree as possible.
- Styling decides how server-friendly the page is: the `css-modules` variant has no CSS-in-JS runtime, so components stay server components; the `emotion` variant needs the registry and its styled components are client components.
- Data fetching in Server Components (`async` page). See `web-performance`: `client-fetch-on-server`.

## Route types

Type pages/layouts with shared aliases from `src/shared/types.ts`, no re-declare:
`WebPage`, `AsyncWebLayout`, `WebPageProps`, `WebPageParams`.

```tsx
export const HomePage: WebPage = async () => {
  const t = await getScopedI18n('home')
  return <main><h1>{t('title')}</h1></main>
}
```

## Metadata & caching

- Metadata via Metadata API — `export const metadata` or `async generateMetadata()`. Never `next/head`.
- Optional metadata fields under `exactOptionalPropertyTypes` need `?? null` (e.g. `robots`).
- Segment cache via `export const dynamic = 'force-dynamic'` / `revalidate` — explicit.

## i18n (next-international)

- Server: `getScopedI18n` / `getI18n` from `@/i18n/server`. Client: `useScopedI18n` / `I18nProviderClient` from `@/i18n/client`.
- Locales in `src/i18n/locales/<locale>.ts`; add locale in one place (`i18n/config.ts`).
- `middleware.ts` matcher must be **plain string literal** (Next parses statically — no `String.raw`, no computed value).

## Env & API

- Runtime env via `next-runtime-env`: `env('NEXT_PUBLIC_…')` + `<PublicEnvScript />` in root layout. No `process.env` in client components.
- Typed `$api` from shared `@lukasbriza/api` package (schema lives there). Bind once in `src/lib/api.ts` (baseUrl from `NEXT_PUBLIC_API_BASE_URL`), import `$api` from `@/lib/api`.

## Common Mistakes

| Mistake | Instead |
|---|---|
| Logic in `src/app/**` route file | re-export from `src/modules`/`src/layout` |
| `next/head` for metadata | Metadata API |
| Re-declaring page/layout prop types | `WebPage` / `AsyncWebLayout` |
| `process.env` in client component | `env()` from `next-runtime-env` |
| Editing API schema by hand | regenerate in `@lukasbriza/api` |
| Computed `middleware` matcher | plain string literal |

## State & data — pick the right tool

No default global store. Match state kind to tool:

| State | Use |
|---|---|
| Server data | Fetch in Server Components; client fetching → typed `$api` (from `@/lib/api`, backed by `@lukasbriza/api`) |
| URL state (filters, tabs, pagination) | `searchParams` — shareable, no store |
| Form state | `react-hook-form` (+ `yup`) |
| Local UI state | `useState` / `useReducer` |
| Shared client UI state (drawers, modals, wizards) | Zustand via SSR-safe provider pattern (`src/stores`) |

### TanStack Query + RSC hydration

Prefetch on server, hydrate into client cache — no loading flash, client keeps caching/refetch/mutations:

- `getQueryClient()` (`src/lib/query/query-client.ts`) returns **fresh client per request on server**, **singleton in browser** — never module-level singleton (leaks between users).
- Server Component: `await queryClient.prefetchQuery($api.queryOptions('get', '/path', init))`, then wrap client subtree in `<HydrationBoundary state={dehydrate(queryClient)}>`.
- Client component: `$api.useQuery('get', '/path', init)` — same key, reads hydrated cache.
- `QueryProvider` wraps app once (in `web-layout`).

### Zustand — SSR-safe

Never `const store = createStore(...)` at module scope — server shares it across requests, leaks state between users. Instead:

- **Factory** `createXxxStore()` (`createStore` from `zustand`).
- Client Component **provider** creates store once via lazy `useState(createXxxStore)` (reading `useRef` during render trips React 19 rules-of-refs).
- **Selector hook** `useXxxStore(selector)` via `useStore` — subscribe to slices, never whole store.

Reference: `src/stores/ui-store.ts` + `ui-store-provider.tsx`.