# React Native (Expo) conventions

Read with `coding-conventions` (base) + `react.md`. Applies to `apps/*` Expo apps
(`app-mobile`). Performance (lists, animations, images) in `native-performance` skill.

## Rendering — RN crashes on these

- **Text only inside `<Text>`.** Raw string/number directly under `View`
  throws (`Text strings must be rendered within a <Text> component`). Wrap every literal.
- **Never `{cond && <X/>}` when `cond` can be `0` / `''` / `NaN`.** In RN falsy `0`/`''`
  reaches tree as bare string, crashes (worse than web). Use ternary or coerce:

```tsx
{items.length ? <List /> : null}   // ✅
{!!items.length && <List />}        // ✅
{items.length && <List />}          // ❌ renders `0` → crash
```

## Interaction & layout

- **`Pressable`**, not `TouchableOpacity`/`TouchableHighlight` (deprecated ergonomics).
  Style/opacity via `pressed` state.
- **Safe area** via `react-native-safe-area-context`: `SafeAreaProvider` at root,
  `SafeAreaView` with explicit `edges` or `useSafeAreaInsets()`. Never hard-code status-bar
  or home-indicator padding.
- **`GestureHandlerRootView`** must wrap app (root layout) — required by gesture-handler
  + Reanimated. See `app-mobile/app/_layout.tsx`.

## Navigation — Expo Router

- File-based: routes in `app/`, `_layout.tsx` = providers + navigator, `+not-found.tsx`
  for unmatched routes. Non-route stuff outside `app/` (`components/`, `lib/`, …).
- **Typed routes** on (`app.json` → `experiments.typedRoutes`); `<Link href>` / `router.push`
  route-typed after first `expo start` generates `.expo/types`.
- Route files **default-export** screen (arrow const). App-wide `ErrorBoundary` = named
  export re-exported from root `_layout`.

## Styling & images

- **`@emotion/native`** `styled` (see `react.md` → Styling): `styled.View`/`styled.Text`,
  colours/scales from theme (`${({ theme }) => …}`), tokens from `@lukasbriza/tokens`.
  No StyleSheet objects, no inline `style={{…}}` for anything reusable.
- **`expo-image`**, not RN `Image` — disk/memory caching, `contentFit`, `priority`,
  `placeholder`/blurhash. (Perf rationale: `native-performance` → `image-expo-image`.)

## Fonts & env

- Load custom fonts with **`expo-font`** (`useFonts` in root layout; hold splash until
  ready) — see fonts recipe in `app-mobile/CLAUDE.md`.
- Public config via `EXPO_PUBLIC_*` (`lib/env.ts`); never ship secrets in bundle.

## Monorepo (already wired — don't re-derive)

- **Native deps belong to app**, never shared JS packages. `@lukasbriza/api`/`tokens`
  stay pure TS; `expo-*` / `react-native-*` live in `app-mobile`.
- **One version** of `react` / `react-native` across workspace (monorepo owns it, not
  bumped per-`expo install --fix`). Metro resolution relies on surgical `public-hoist-pattern`
  in root `.npmrc`. Details: `app-mobile/CLAUDE.md`.

## Common Mistakes

| Mistake | Instead |
|---|---|
| Raw text/number under `View` | wrap in `<Text>` |
| `{count && <X/>}` | `count ? <X/> : null` |
| `TouchableOpacity` | `Pressable` |
| Hard-coded notch padding | `SafeAreaView` `edges` / insets |
| RN `Image` for remote/large images | `expo-image` |
| `StyleSheet.create` / inline styles | `@emotion/native` `styled` + tokens |
| Native dep in shared package | keep in app |