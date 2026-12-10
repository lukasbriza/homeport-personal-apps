# CLAUDE.md — styles package, CSS variant (@lukasbriza/styles-css)

Shared CSS Modules of the design. Inherits root `CLAUDE.md`. This is the `css-modules` variant of the styles package: no
MUI, no Emotion, no TypeScript sources. The `emotion` variant is `templates/package-styles`.

## Stack

- Plain CSS Modules in `src/*.module.css`. `build` copies them to `dist/` (`scripts/copy-css.mjs`); `tsc` does not copy CSS.
- `package.json` has `"sideEffects": ["*.css"]` and lists every module in `exports`. Without them a bundler may drop the CSS.
- Depends on `@lukasbriza/theme-css` (`workspace:*`) for the custom properties and for `findStylesheetProblems`.

## Surface

- `typography.module.css` — the type scale: `heading-1…5`, `text-s|m|l|xl`.
- `utilities.module.css` — `visually-hidden`.
- A new shared module goes to `src/` and to `exports`. The spec in `test/css.spec.ts` checks the rules for it.

## Conventions

- A component takes a shared class with `composes: text-m from '@lukasbriza/styles-css/typography.module.css'`.
  `composes` works only on a single class selector, and not inside `@media`.
- Rules are in `@layer shared`. A component module has no layer, so its own rules win.
- Nobody overrides a class of this package from outside. A different layout comes from a wrapper element.
- `@media` cannot read custom properties: write the width as a number and let the spec check it.
- Stories wrap their content in `<Unstyled>`: Storybook docs styles have no layer and would beat the shared classes.

## Don't touch

- Generated: `dist/`. Edit conventions in `templates/package-styles-css`.
