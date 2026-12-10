---
name: sync-template
description: Pull updates from @lukasbriza/monorepo-template into project scaffolded from it — .claude/, shared configs, docker, husky, turbo generators, templates/ — via reviewable 3-way merge that keeps local edits. Use when user says "sync template", "update from template", "pull template changes", "upgrade the template", or "refresh the AI workflow". Never blind overwrite; applies only template delta since last sync recorded in .claude/.template-ref. No touch apps/* or packages/*.
---

# Sync from monorepo-template

Updates template-owned files in project created from `@lukasbriza/monorepo-template`. Local changes survive. `apps/*` and `packages/*` never touched.

## When to use

- Template gained new/updated skills, agents, hooks, configs, docker, or generators.
- Upgrade older scaffolded project to current template.

## How it works

Template = git remote (`template`). Last synced commit stored in `.claude/.template-ref`. Sync computes template diff on *owned paths* since that ref, applies with `git apply --3way`. Local edits survive. Real conflicts show as normal merge conflict markers.

## Owned paths (maintained by the template)

`.claude/`, `turbo/generators/`, `templates/` (the sources the generators copy, including `templates/variants/`), `docker/`, `.husky/`, root config files (`turbo.json`, `tsconfig.json`, `prettier.config.js`, `commitlint.config.js`, `lint-staged.config.js`, `.eslintrc.cjs`, `.editorconfig`, `.npmrc`, `.nvmrc`, ignore files). Edit conventions in template, not scaffolded copies, so they propagate.

## Procedure

1. From project root, run:

   ```bash
   bash .claude/skills/sync-template/sync.sh
   ```

2. Script creates `chore/template-sync-*` branch, applies delta.
3. Review diff. Resolve conflict markers (your edit vs. template change).
4. Commit, open PR:

   ```bash
   git commit -m "chore: sync template $(date +%F)"
   ```

## Notes

- `templates/` is synced as plain files. Already scaffolded `apps/*` and `packages/*` are copies and stay as they are: a
  new template version reaches only what you scaffold afterwards. To update an existing app or package, compare it with
  its template by hand.
- Whether `templates/` is a pnpm workspace (`templates/*` in `pnpm-workspace.yaml`, which is yours, not synced) is your
  choice. The generators work either way: they rename every copy and refuse a name that already exists. If it is a
  workspace, run `pnpm install` after a sync: the templates bring their dependencies, and the lockfile changes.
- The first sync offers the whole `templates/` tree, so the first diff is large. A template that the template repo
  deleted is deleted here too. If you edited it, it stays, and the script lists it under "NOT applied": keep it or
  delete it by hand.
- First run (no `.template-ref`) offers full owned tree from template's first commit — review carefully before commit.
- Override source with `TEMPLATE_REMOTE` / `TEMPLATE_URL` / `TEMPLATE_BRANCH` env vars.
- Refuses dirty working tree — commit or stash first.
- Never edits `apps/*` or `packages/*`.