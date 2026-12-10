---
name: coding-conventions
description: Use when writing, editing, or reviewing any code in this monorepo — TypeScript, React (MUI + Emotion or CSS Modules + Base UI), Next.js, React Native (Expo), or NestJS — components, hooks, routes, modules, types, state, or naming. Covers conventions on top of @lukasbriza/eslint-config; read references/<framework>.md for framework specifics.
---

## Overview

Cross-cutting conventions, whole monorepo. Mechanical rules (formatting, import order, `import type`, unused vars, quotes, `type` over `interface`) **enforced by `@lukasbriza/eslint-config` + `prettier-config`**. Don't restate. Skill covers what tooling can't. Framework specifics → read matching reference:

| Working on… | Read |
|---|---|
| React components, hooks, styling (MUI + Emotion **or** CSS Modules + Base UI) | `references/react.md` |
| React Native (Expo), @emotion/native, Expo Router | `references/react-native.md` |
| Next.js App Router, RSC, i18n | `references/nextjs.md` |
| NestJS modules, DTOs, Prisma | `references/nestjs.md` |

Performance separate axis → see `web-performance` (web/Next) and `native-performance` (Expo/RN) skills.

## When to Use

- Write or edit any `.ts` / `.tsx` file
- Review diff for convention adherence
- Name, structure, or type something

## Naming

| Thing | Convention | Example |
|---|---|---|
| File / folder | `kebab-case` | `root-layout.tsx`, `mui-typography.ts` |
| Component / type / enum | `PascalCase` | `WebTheme`, `AsyncWebLayout` |
| Hook / function / variable | `camelCase` | `useTheme`, `getScopedI18n` |
| Constant / enum value | `SCREAMING_SNAKE_CASE` | `DEFAULT_LOCALE` |
| CSS class / variable | `kebab-case` / `--prefix-name` | `.badge`, `--ion-color-primary` |

Boolean variables — prefix required:

| Prefix | Meaning | Example |
|---|---|---|
| `is*` | state / type check | `isProvided`, `isEligible` |
| `has*` | value present | `hasTheme` |
| `should*` | conditional intent | `shouldForwardProp` |
| `allow*` / `with*` | permission / feature flag | `withPrisma` |

Handler naming:

| Prefix | Role | Example |
|---|---|---|
| `on*` | callback prop from parent | `onChange`, `onSubmit` |
| `handle*` | internal handler | `handleSubmit` |
| `resolve*` / `get*` | computation / transform | `resolveLabel`, `getUsers` |

## Functions & types

- **Arrow-function consts**, not `function` declarations. Exceptions: generator functions, Next route handlers (`export const GET = async …` preferred, `function` allowed). `class` only for Nest providers/decorated classes + custom `Error` subclasses.
- **Named exports.** Default export only where framework requires (Next `page`/`layout` re-exports, Nest `bootstrap`, config files).
- `type` over `interface` (enforced). `interface` only for MUI module augmentation or a global augmentation (`declare global`).
- Compose types with `Pick` / `Omit` / `&`, no re-declared shapes.
- `ReactNode` for children — never `JSX.Element`. Import React types direct (`import type { ChangeEvent } from 'react'`), never `React.ChangeEvent`.

## Control flow

<<<<<<< ours
- **Early return** over `if/else` nesting — keep the happy path flat.
- **No nested ternaries** (enforced) — use `if / else if` or early returns. A single short
  ternary in JSX or a `const` is fine.
- Prefer `.map/.filter/.reduce/.forEach`; use `for…of` only for `break`/`continue` or sequential `await`.
- `?.` + `??` for null/undefined; be explicit (`=== null`) only when the distinction matters.
=======
- **Early return** over `if/else` nesting. Happy path flat.
- **No nested ternaries** (enforced) → `if / else if` or early return. Single short ternary in JSX or `const` OK.
- Prefer `.map/.filter/.reduce/.forEach`. `for…of` only for `break`/`continue` or sequential `await`.
- **No `await` inside argument** (`toView(await findOwned(id))`, `fn(a, await b())`): await into named `const` first, then pass. One thing per line. Tests: assert promise with `await expect(promise).resolves.toEqual(…)`, not `expect(await promise)`.
- `?.` + `??` for null/undefined. Explicit (`=== null`) only when distinction matters.
>>>>>>> theirs

## Comments

- One short line, plain English, junior gets it at glance. No multi-line prose, no insider jargon.
- Comment only non-obvious logic, workarounds, guards. Default: no comment.
- Never restate well-named code. "Why" not fit one line → rename symbol.

## Boundaries

- Package public API = `src/index.ts`. Import from package root (`@lukasbriza/x`), never deep-import internals.
- Shared config consumed as packages, never copied.
- Never edit generated output: `dist/`, `build/`, `.next/`, `*.generated.*`, prisma `generated/`.
- Edit conventions in `templates/` + shared packages, not scaffolded copies.

## Common Mistakes

| Mistake | Instead |
|---|---|
| `function foo() {}` | `const foo = () => {}` |
| `interface Props {}` (non-augmentation) | `type Props = {}` |
| Nested ternary | `if / else if` or early return |
| Deep import `@lukasbriza/theme/src/...` | import from `@lukasbriza/theme` |
| `React.ReactNode` | `import type { ReactNode } from 'react'` |
| Restating code in comment | delete or rename symbol |