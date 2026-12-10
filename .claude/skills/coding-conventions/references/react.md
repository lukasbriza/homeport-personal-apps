# React conventions (MUI + Emotion, or CSS Modules + Base UI)

Read with `coding-conventions` (base). Applies to frontend apps + the components package.

**First find out which styling variant the code is in** — it decides the Styling section below. Look at the package: `@emotion/*` / `@mui/*` in `package.json` = `emotion`; `scaffoldedFrom` ending in `-css` (e.g. `package-components-css`) or `*.module.css` files = `css-modules`. Never mix them in one chain (the generators refuse it) and never add `@mui/*` or `@emotion/*` to a `css-modules` package (ESLint forbids it).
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

## Styling — `css-modules` variant (CSS Modules + Base UI)

- Styles in `<name>.module.css` next to the component, imported as `styles`. **Colours, spacing, radius, type only through `var(--…)`** of `theme-css` (`--color-*`, `--space-N`, `--size-N`, `--radius-*`, `--font-*`). Never hard-code them.
- Shared classes come from `styles-css` via `composes: text-m from '@lukasbriza/styles-css/typography.module.css'`. `composes` works only on a single class selector and not inside `@media`.
- A variant is a `data-*` attribute (`data-tone='primary'`), not a generated class name; style Base UI's own attributes (`data-checked`, `data-disabled`) instead of mirroring them. Tests assert attributes: vitest does not evaluate CSS Modules.
- `@media` cannot read custom properties, so a breakpoint is a number written in the CSS; the theme's spec checks it against the tokens.
- Headless components from **Base UI** (`@base-ui/react`), styled by our CSS. `'use client'` only on a component that itself has state, effects or events — Base UI marks its own parts as client components, so a thin wrapper stays a server component.
- Layers: `theme.css` declares `@layer base, shared;`; `base.css` is in `base`, shared modules in `shared`, component modules unlayered, so a component always wins over shared rules.
- **One component per folder** as in the other variant, but `<name>.module.css` instead of `<name>.styles.ts`.
- Library packages: `"sideEffects": ["*.css"]`, the CSS in `exports`, and `tsc` does not copy CSS — a `copy-css` script does (and watches it in `dev`).
- Next/React Router: global rules in `src/layout/globals.css` / `app/styles/global.css`; no registry, no ejected entries.

## Styling — `emotion` variant (MUI + emotion)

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
| Raw `@mui/system` `styled` (emotion variant) | `styled` from `@lukasbriza/styles` |
| Hard-coded value, or a class name built per variant (css-modules variant) | `var(--…)` and a `data-*` attribute |
| `@mui/*` / `@emotion/*` import in a css-modules package | Base UI part + CSS Module |
| Hard-coded colour/size | theme token |
| `useContext(Ctx)` in component | `useXxx` hook |