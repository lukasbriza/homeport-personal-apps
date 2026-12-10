# CLAUDE.md — theme package, CSS variant (@lukasbriza/theme-css)

Design tokens as CSS custom properties. Inherits monorepo conventions from the root `CLAUDE.md`. This is the
`css-modules` variant of the theme: no MUI, no Emotion, no React. The `emotion` variant is `templates/package-theme`.

## Stack

- Built as a library (`tsc --build tsconfig.build.json` → `dist/`), then `scripts/write-css.mjs` writes `dist/theme.css`
  (generated from the compiled `src/theme-css.ts`) and copies `dist/base.css`.
- Depends on **`@lukasbriza/tokens`** (`workspace:*`) — the framework-free colours. Tokens must exist first.
- Must not depend on `styles-css` or `components-css`: they depend on this package, a cycle would follow.

## Layout (src)

- `web-tokens.ts` — web composition of the tokens: colours from `@lukasbriza/tokens`, plus breakpoints, radius, spacing,
  size scale, fonts and type scale (web-specific, they differ from the mobile scale).
- `theme-css.ts` — `buildThemeCss()` turns the tokens into `:root { --color-…; --space-…; … }`.
- `base.css` — the global rules (replaces MUI `CssBaseline`), in `@layer base`.
- `find-stylesheet-problems.ts` — the rules a stylesheet of the design must keep. Every package and app with CSS calls it
  from a spec.

## Conventions

- Colours only through `var(--…)`, never a hex in a module. The names come from the token keys (`bodyText` →
  `--color-body-text-primary`).
- `@media` cannot read custom properties. Write the width as a number (`(max-width: 1024px)`) and let the spec check it
  against `breakpoint`.
- Layers: `@layer base, shared;` is declared in `theme.css`. Global rules go to `base`, rules shared by components to
  `shared`. A component module has no layer, so it wins over both.
- `dist/theme.css` is generated. Edit the tokens, not the CSS.
- `pnpm dev` rebuilds `dist/` when a `.ts` or `.css` file changes.

## Don't touch

- Generated: `dist/`. Edit conventions in `templates/package-theme-css`.
