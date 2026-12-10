# CLAUDE.md — Storybook app

Storybook host for the monorepo's packages. Inherits root `CLAUDE.md`.

## Stack

- Storybook 10 + React + Vite (`@storybook/react-vite`). Config in `config/` (`--config-dir config`).
- Built static (`storybook build`) → `storybook-static`, served via `serve`.

## How stories are collected

- `config/main.ts` pulls `stories/**` (mdx + \*.stories.ts/tsx) from every `packages/<name>/stories` folder, so a new
  package shows up without editing the config.
- Story files live in each package's `stories/` dir, not here.

## Theme integration

- Scaffold with `turbo gen app-storybook` and pick a theme package to wire it into `config/preview.tsx` and the
  tsconfig. The variant follows the theme: `@lukasbriza/theme` (MUI + Emotion) gets a `ThemeProvider` and backgrounds,
  `@lukasbriza/theme-css` (CSS Modules) imports its stylesheets. Without a theme, stories render unstyled.

## Conventions

- Keep Storybook config in `config/`; don't add stories directly here.
- `pnpm dev` runs on port 6006.

## Don't touch

- Generated: `storybook-static/`. Edit conventions in `templates/app-storybook`.
