---
description: Scaffold a new app or package from templates via turbo gen
argument-hint: <type> [name]
allowed-tools: Bash(pnpm turbo gen:*), Bash(ls:*), Read
---

Scaffold a new workspace using the repo's `turbo gen` generators. Arguments: `$ARGUMENTS`
(first token = **type**, second = **name** in kebab-case where the type needs one).

## Steps

1. Parse `$ARGUMENTS` into `type` and (optional) `name`. If `type` is missing or unknown,
   list the valid types below and stop.
2. Enforce prerequisites and fixed destinations (see table). If a prerequisite package is
   missing, tell the user which generator to run first instead of proceeding.
3. Run the generator **non-interactively**, mapping answers positionally with `--args`
   (prompt order is given per type). Default `install` to `true` unless the user says otherwise.
4. Report what was created and surface any post-step the generator prints (e.g. copy
   `.env.example`).

## Types, destinations, and `--args` order

| type | dest | prompt order → `--args` | prerequisites |
|---|---|---|---|
<<<<<<< ours
| `app-next` | `apps/<name>` | `<name> <install>` | — |
| `app-nest` | `apps/<name>` | `<name> <withPrisma> <install>` | — |
<<<<<<< ours
| `app-storybook` | `apps/storybook` (fixed) | `<withTheme> <install>` | theme if `withTheme` |
| `package-theme` | `packages/theme` (fixed) | `<install>` | — |
| `package-styles` | `packages/styles` (fixed) | `<install>` | `package-theme` |
| `package-components` | `packages/components` (fixed) | `<install>` | `package-theme`, `package-styles` |
=======
| `app-storybook` | `apps/storybook` (fixed) | `<withTheme> [theme-pkg] <install>` | theme if `withTheme` |
=======
| `app-next` | `apps/<name>` | `<name> <install> <styling>` | — |
| `app-react` | `apps/<name>` | `<name> <install> <styling>` | — |
| `app-mobile` | `apps/<name>` | `<name> <install>` | — |
| `app-nest` | `apps/<name>` | `<name> <withPrisma> <install>` | — |
| `app-storybook` | `apps/storybook` (fixed) | `<theme-pkg or none> <install>` | theme package, unless `none` |
>>>>>>> theirs
| `package-tokens` | `packages/<name>` | `<name> <install>` | — |
| `package-api` | `packages/<name>` | `<name> <install>` | — |
| `package-theme` | `packages/<name>` | `<name> <tokens-pkg> <install> <styling>` | `package-tokens` |
| `package-styles` | `packages/<name>` | `<name> <theme-pkg> <install>` | `package-theme` |
| `package-components` | `packages/<name>` | `<name> <theme-pkg> <styles-pkg> <install>` | `package-theme`, `package-styles` |
>>>>>>> theirs

<<<<<<< ours
Booleans are `true`/`false`. Examples:

```bash
pnpm turbo gen app-next --args my-web true
pnpm turbo gen app-nest --args my-api true true       # name, +Prisma, install
pnpm turbo gen app-storybook --args true true         # +theme, install
<<<<<<< ours
pnpm turbo gen package-styles --args true
=======
=======
`<styling>` is `emotion` (MUI + Emotion, the default) or `css-modules` (CSS Modules + Base UI, server components). **Always pass it** — it is the last prompt, and a call without it opens an interactive prompt (or does nothing without a terminal). Ask the user which one when they did not say; do not assume. `package-styles`, `package-components` and `app-storybook` take no `styling`: the variant follows the theme package they are given.

Booleans are `true`/`false`. **Always pass `--args`** (map answers positionally) instead of letting
the prompt open interactively — turbo's interactive stdin drops keystrokes on Windows, and `--args`
is scriptable. Examples:

```bash
pnpm turbo gen app-next --args my-web true emotion
pnpm turbo gen app-react --args my-web true css-modules
pnpm turbo gen app-mobile --args my-app true
pnpm turbo gen app-nest --args my-api true true       # name, +Prisma, install
pnpm turbo gen app-storybook --args @lukasbriza/coffra-theme true   # theme package (or `none`), install
>>>>>>> theirs
pnpm turbo gen package-tokens --args coffra-tokens true
pnpm turbo gen package-api --args coffra-api true
pnpm turbo gen package-theme --args coffra-theme @lukasbriza/coffra-tokens true css-modules
pnpm turbo gen package-styles --args coffra-styles @lukasbriza/coffra-theme true
pnpm turbo gen package-components --args coffra-components @lukasbriza/coffra-theme @lukasbriza/coffra-styles true
>>>>>>> theirs
```

A `*-pkg` argument is the **full package name** of an existing workspace, scope included — the
dependency prompt is a list of real candidates, so a folder name or a bare role will not match.
Read the names from `packages/*/package.json` first; do not guess them.

The dependency prompts are always present, so the positions above are stable. With no candidate at all the generator fails naming the prerequisite — which is the message to relay rather than working around.

**Variants never mix.** A `*-pkg` of `styles`, `components` or `app-storybook` must have the same styling as the theme it belongs to. The list of candidates shows the variant of each (`css-modules` or `emotion`); read it from `scaffoldedFrom` in `packages/*/package.json` (`package-theme-css` = `css-modules`, `package-theme` = `emotion`, no marker = `emotion`). If the packages the user named differ, the generator stops with a message: relay it and ask which variant they want instead of picking one.

## Notes

- Dependency order is `package-theme → package-styles → package-components`; the generators
  also guard this, but check first and give a clear message rather than triggering the guard.
<<<<<<< ours
- `app-storybook`, `package-theme/styles/components` ignore any `name` argument (fixed folders).
=======
- `app-storybook` has a fixed folder and ignores `name`. Every **package** generator now takes a
  name: `templates/*` are workspaces, so a copy keeping its canonical name would collide with its
  own template and consumers would link to the template. The default is `<repo>-<role>`, and a
  name any workspace already uses is refused.
<<<<<<< ours
- `app-storybook`'s theme argument is conditional: with `withTheme=false` pass `<false> <install>`,
  with `withTheme=true` pass `<true> <theme-pkg> <install>`.
>>>>>>> theirs
=======
- `app-storybook`'s first argument is the theme package name, or `none` for a Storybook without a theme.
>>>>>>> theirs
- Do not hand-edit scaffolded output to "fix" a template — conventions live in `templates/`.
