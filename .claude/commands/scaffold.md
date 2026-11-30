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
| `app-next` | `apps/<name>` | `<name> <install>` | — |
| `app-nest` | `apps/<name>` | `<name> <withPrisma> <install>` | — |
<<<<<<< ours
| `app-storybook` | `apps/storybook` (fixed) | `<withTheme> <install>` | theme if `withTheme` |
| `package-theme` | `packages/theme` (fixed) | `<install>` | — |
| `package-styles` | `packages/styles` (fixed) | `<install>` | `package-theme` |
| `package-components` | `packages/components` (fixed) | `<install>` | `package-theme`, `package-styles` |
=======
| `app-storybook` | `apps/storybook` (fixed) | `<withTheme> [theme-pkg] <install>` | theme if `withTheme` |
| `package-tokens` | `packages/<name>` | `<name> <install>` | — |
| `package-api` | `packages/<name>` | `<name> <install>` | — |
| `package-theme` | `packages/<name>` | `<name> <tokens-pkg> <install>` | `package-tokens` |
| `package-styles` | `packages/<name>` | `<name> <theme-pkg> <install>` | `package-theme` |
| `package-components` | `packages/<name>` | `<name> <theme-pkg> <styles-pkg> <install>` | `package-theme`, `package-styles` |
>>>>>>> theirs

Booleans are `true`/`false`. Examples:

```bash
pnpm turbo gen app-next --args my-web true
pnpm turbo gen app-nest --args my-api true true       # name, +Prisma, install
pnpm turbo gen app-storybook --args true true         # +theme, install
<<<<<<< ours
pnpm turbo gen package-styles --args true
=======
pnpm turbo gen package-tokens --args coffra-tokens true
pnpm turbo gen package-api --args coffra-api true
pnpm turbo gen package-styles --args coffra-styles @lukasbriza/coffra-theme true
pnpm turbo gen package-components --args coffra-components @lukasbriza/coffra-theme @lukasbriza/coffra-styles true
>>>>>>> theirs
```

A `*-pkg` argument is the **full package name** of an existing workspace, scope included — the
dependency prompt is a list of real candidates, so a folder name or a bare role will not match.
Read the names from `packages/*/package.json` first; do not guess them.

The dependency prompts are always present when a candidate exists, so the positions above are
stable. They disappear only when no candidate exists at all, and then the generator fails naming
the prerequisite — which is the message to relay rather than working around.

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
- `app-storybook`'s theme argument is conditional: with `withTheme=false` pass `<false> <install>`,
  with `withTheme=true` pass `<true> <theme-pkg> <install>`.
>>>>>>> theirs
- Do not hand-edit scaffolded output to "fix" a template — conventions live in `templates/`.
