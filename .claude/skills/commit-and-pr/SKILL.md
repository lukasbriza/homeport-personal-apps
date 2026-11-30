---
name: commit-and-pr
<<<<<<< ours
description: Use when committing changes or opening a pull request in this repo — writing a commit message, staging and committing, or creating a PR. Ensures messages pass the Conventional Commits commit-msg hook (@commitlint/config-conventional) and PRs follow a consistent shape. Trigger on "commit this", "commit and push", "open a PR", "create a pull request".
=======
description: Use when committing changes or opening pull request in this monorepo — writing commit message, staging and committing, or creating PR. Ensures messages pass Conventional Commits commit-msg hook (@commitlint/config-conventional) and PRs follow consistent shape. Trigger on "commit this", "commit and push", "open a PR", "create a pull request".
>>>>>>> theirs
---

## Overview

Husky `commit-msg` hook validates commits via `@commitlint/config-conventional`. `pre-commit` runs `lint-staged`. Write message right first time so hook pass. No fighting hooks, no bypass with `--no-verify`.

**Sandboxed environments:** if the hook can't run at all (e.g. `.husky/_/husky.sh` missing in a
throwaway checkout), `--no-verify` is fine — that's a broken hook installation, not a message you're
trying to sneak past. Still write the message as if the hook would check it.

## When to Use

- Finished work → one or more commits
- Commit message must pass commitlint
- Opening PR for branch

## Commit procedure

<<<<<<< ours
1. `git status` + `git diff` — know exactly what changed. Don't stage blindly.
2. Group into **logical commits** (one concern each); split unrelated changes.
3. Stage (`git add <paths>`), then commit. `pre-commit` (lint-staged) auto-fixes staged files —
   if it modifies files, re-stage and commit again.
4. Never `git add .` sweeping in unrelated changes; never commit `.env*`, `values-prod.yaml` secrets,
   or anything `kubectl create secret` should own instead.
5. Do **not** use `--no-verify` to skip a *working* hook. If a hook fails, fix the cause.
=======
1. `git status` + `git diff` — know exactly what changed. No blind staging.
2. Group into **logical commits** (one concern each). Split unrelated changes.
3. Stage (`git add <paths>`), then commit. `pre-commit` (lint-staged) auto-fixes staged files. If it modifies files → re-stage, commit again.
4. Never `git add .` sweeping unrelated changes. Never commit `.env*` or secrets.
5. **No** `--no-verify` to skip hooks. Hook fails → fix cause.
>>>>>>> theirs

> **No AI attribution.** Commit as user: never add `Co-Authored-By: Claude`, "Generated with Claude Code" footer, or any AI mention in message. (`.claude/settings.json` sets `includeCoAuthoredBy: false`, but hold rule regardless of client.)

## Message format (Conventional Commits)

`type(scope)?: subject` — scope optional. Optional body/footer after blank line.

| Rule (enforced) | Requirement |
|---|---|
| type | one of table below, lower-case |
| subject | present, **lower-case start**, imperative, **no trailing period** |
| header | `type(scope): subject` ≤ **100 chars** |
| body / footer | separated from header by **blank line** |
| breaking change | footer `BREAKING CHANGE: …`, or `type!:` in header |

| type | use for |
|---|---|
| `feat` | new capability (a new app, a new chart, a new workflow) |
| `fix` | bug fix |
<<<<<<< ours
| `refactor` | code/manifest change that isn't a feat or fix |
| `docs` | docs / comments / CLAUDE.md / README / DEPLOYMENT.md |
| `build` | dependency bumps, tsconfig/eslint/prettier config |
| `ci` | GitHub Actions workflow changes |
| `chore` | tooling, repo layout, `.claude` upkeep |
| `style` | formatting only (no logic/behavior change) |
| `revert` | reverting a prior commit |

Scope, when used, is the app or area: `feat(seafile): …`, `fix(ghostfolio): …`, `chore(actual): …`.
Keep it short and lower-case — see `CONTRIBUTING.md` for more examples.
=======
| `refactor` | code change, not feat or fix |
| `perf` | performance improvement |
| `docs` | docs / comments / CLAUDE.md / README |
| `test` | add or fix tests |
| `build` | build system, deps, turbo/tsconfig |
| `ci` | CI config |
| `chore` | tooling, scaffolding, template/`.claude` upkeep |
| `style` | formatting only (no logic) |
| `revert` | revert prior commit |

Scope = workspace or area: `feat(app-nest): …`, `chore(templates): …`, `fix(eslint-config): …`. Short, lower-case.
>>>>>>> theirs

```
feat(seafile): add memcached deployment

Referenced via MEMCACHED_HOST in both compose files but never actually
defined as a service in either — added as a real Deployment in the chart.
```

## Pull request procedure

1. Push branch (`git push -u origin <branch>`).
2. Open PR with `gh` **if available** (`gh pr create`). Else print title + body for user to paste. Check `gh --version` first — no assuming installed.
3. **Title**: Conventional-Commits style, same rules as commit header (becomes squash subject).
4. **Body** — keep tight:

```
## What
<one or two sentences: what changed and why>

## How to verify
<commands / steps a reviewer runs: kubectl get pods, argocd app sync, manual check>

## Notes
<risks, follow-ups, breaking changes — omit if none>
```

<<<<<<< ours
5. The PR title and body are authored **as the user** — no Claude/AI attribution anywhere in
   the title, body, or trailers.
=======
5. PR title and body authored **as user** — no Claude/AI attribution in title, body, or trailers.
6. Suggest `reviewer` subagent (`/review`) before opening PR.
>>>>>>> theirs

## Common Mistakes

| Mistake | Instead |
|---|---|
| `Fix: Bug` / `Fixed bug.` | `fix: correct …` (lower type, lower subject, no period) |
| Header > 100 chars | shorten; detail to body |
| One commit mixing feat + refactor + docs | separate commits |
<<<<<<< ours
| `git commit --no-verify` on a working hook | fix what the hook flags |
=======
| `git commit --no-verify` | fix what hook flags |
>>>>>>> theirs
| `git add .` then commit | stage explicit paths |
| PR title in sentence case | Conventional-Commits header |
| `Co-Authored-By: Claude` / "Generated with Claude Code" | omit — commit/PR as user |