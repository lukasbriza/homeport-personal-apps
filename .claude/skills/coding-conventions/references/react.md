# React / MUI conventions

Read with `coding-conventions` (base). Applies to frontend apps + `@lukasbriza/components`.
Perf rules in `web-performance` skill.

## Components

- Function components as **arrow consts**, **named export** (library components re-exported from `src/index.ts`).
- Props as `type`, destructured in signature with defaults: `{ disabled = false }`.
- Conditional props via spread: `{...(id && { id })}` — not `id={id || undefined}`.
- `clsx` for conditional classes: `clsx('badge', small && 'badge-small', className)`.
- Components small + presentational; logic into hooks/services.

```tsx
type BadgeProps = {
  count: number
  className?: string
}

export const Badge = ({ count, className }: BadgeProps) => (
  <span className={clsx('badge', className)}>{count}</span>
)
```

## Body order (pages / complex components)

`state → hooks → handlers → effects → render`, effects grouped right above `return`.

```tsx
const HomePage = async () => {
  const t = await getScopedI18n('home') // hooks/data
  return (
    <main>
      <h1>{t('title')}</h1>
    </main>
  )
}
```

## State & effects — antipatterns

- **Derive, don't mirror**: compute from props/state during render. Never `useState` + `useEffect` to sync derived value. Reset state on prop change → use `key`.
- `useEffect` only for real side effects (subscriptions, DOM, network).
- No component defined inside another (remounts). See `web-performance`: `rerender-*`, `no-inline-components`.

## Styling (MUI + emotion)

- Use `styled` from `@lukasbriza/styles` (pre-bound to theme), not raw `@mui/system`.
- Design tokens from theme (`useTheme`, `theme.palette/…`). Never hard-code colours/sizes.
- Typography: custom variants `S/M/L/XL` + `h1..h5`. Built-in `body1`/`button`/etc. disabled by theme — don't use.
- Emotion needs SSR registry so styles ship with first paint (no flash):
  - **Next (app-next):** `EmotionRegistry` (`src/layout/registry`) using `useServerInsertedHTML`.
  - **React Router (app-react):** ejected `entry.server.tsx` extracts critical CSS via `@emotion/server` (`renderToString`). Trades RR streaming SSR for flash-free styles. `CacheProvider` lives in `entry.{server,client}.tsx`.
  - **React Native (app-mobile):** `@emotion/native` `styled.View`/`styled.Text`. No registry, no SSR (renders on-device). RN style semantics (unitless numbers), not CSS.
- **One component per folder** (apps too, not only `@lukasbriza/components`): `<name>/` holds `<name>.tsx`, `<name>.styles.ts` (component's `styled` defs — never inline in JSX), `index.ts`.
- **Scope split:** global styles (reset/tokens) → `app/styles/` (Emotion `<Global>` in app-react). Component styles → local `<name>.styles.ts`. Emotion cache factory = infra → `app/lib/emotion/`.

## Context pattern (three-file split)

| File | Responsibility |
|---|---|
| `types/context.ts` | `ContextBase<T>` type (adds `isProvided: boolean`) |
| `context/xxx-context.tsx` | `createContext` + Provider; Provider = default export, context = named |
| `hooks/context/use-xxx.ts` | `useContext` + guard that throws outside provider |

- Default values set `isProvided: false`. Function fields **throw** `new Error('… must be implemented')`, never silent `() => {}`.
- Components never call `useContext` directly — always via `useXxx` hook.

## Component library (@lukasbriza/components)

- One component per folder under `src/`. Re-export from `src/index.ts`.
- Story per component (`stories/<name>/*.stories.ts` + `.mdx`).

## Common Mistakes

| Mistake | Instead |
|---|---|
| `useEffect` to sync derived state | compute during render |
| Component defined inside component | hoist, pass props |
| Raw `@mui/system` `styled` | `styled` from `@lukasbriza/styles` |
| Hard-coded colour/size | theme token |
| `useContext(Ctx)` in component | `useXxx` hook |