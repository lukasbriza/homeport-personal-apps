# CLAUDE.md — components package, CSS variant (@lukasbriza/components-css)

Shared React component library on CSS Modules and Base UI. Inherits root `CLAUDE.md`. This is the `css-modules` variant
of the components package: no MUI, no Emotion. The `emotion` variant is `templates/package-components`.

## Stack

- React 19, **Base UI** (`@base-ui/react`, headless: logic and accessibility, no styles), `clsx`. Built as a library
  (`tsc --build` → `dist/`), then `scripts/copy-css.mjs` copies the `*.css` next to the compiled sources.
- Depends on `@lukasbriza/theme-css` (custom properties) and `@lukasbriza/styles-css` (shared modules), both
  `workspace:*` — both must exist first, and both must be the CSS variant.
- `sideEffects` is `["*.css"]`, otherwise a bundler may drop the CSS.
- Storybook stories live in `stories/` (picked up by the storybook app).

## Layout

- `src/<component>/` — `<name>.tsx`, `<name>.module.css`, `<name>.spec.tsx`, `index.ts`; public surface re-exported from
  `src/index.ts`.
- `src/text` is a static component, `src/switch` wraps a Base UI part. Replace them with real components.

## Conventions

- **No `'use client'` on a component without interaction.** Base UI marks its own parts as client components, so a wrapper
  of a Base UI part needs no directive of its own. Add it only when the component itself uses state, effects or events.
- Colours, spacing, radius and type only through `var(--…)` of `theme-css`. A shared class comes from `styles-css`:
  `composes: text-m from '@lukasbriza/styles-css/typography.module.css'`. `composes` works only on a single class
  selector, and not inside `@media`.
- A variant of a component is a `data-*` attribute (`data-tone`, `data-variant`), not a built class name. Base UI already
  sets `data-checked`, `data-disabled` and the like: style them, do not mirror them.
- vitest does not evaluate CSS Modules, so specs assert attributes, not styles.
- `@media` cannot read custom properties: write the width as a number; `src/css.spec.ts` checks it against the tokens.
- ESLint forbids `@mui/*` and `@emotion/*`. Keep the public API in `src/index.ts`.
- Each component gets a story; prefer `satisfies Meta<typeof X>`.

## Don't touch

- Generated: `dist/`. Edit conventions in `templates/package-components-css`.
