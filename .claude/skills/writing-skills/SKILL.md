---
name: writing-skills
<<<<<<< ours
description: Use when creating a new skill file in .claude/skills/, updating an existing skill, reviewing skill quality, or when asked to document a repo pattern as a reusable agent instruction.
=======
description: Use when creating a new skill in .claude/skills/, updating an existing skill, reviewing skill quality, or when asked to document a codebase pattern as a reusable agent instruction. Also covers adding a subagent (.claude/agents/) or a slash command (.claude/commands/) and deciding which of the three a concern belongs in.
>>>>>>> theirs
---

## Overview

Writing skills = TDD applied to process docs. Iron law:
**NO SKILL WITHOUT A FAILING TEST FIRST.** Before writing skill, show agent behaves wrong without it. Then write minimal skill that fixes failure.

<<<<<<< ours
A skill is a `SKILL.md` file in `.claude/skills/<skill-name>/SKILL.md` that teaches the AI agent how to handle a specific area of this repo.
=======
Skill = `SKILL.md` in `.claude/skills/<skill-name>/SKILL.md`, teaches agent one area of this **pnpm + Turborepo TypeScript monorepo**. Skills live in-repo, inherited by every project scaffolded from template. Must not depend on anything existing only in one project.
>>>>>>> theirs

---

## When to Use

<<<<<<< ours
- Creating a new skill for an undocumented repo area
- Updating an existing skill that no longer matches the repo
- Reviewing whether a skill is effective or has gaps
=======
- New skill for undocumented area
- Update skill no longer matching code
- Review skill effectiveness or gaps
- Decide skill vs subagent vs slash command

---

## Which mechanism

| Concern | Mechanism | Lives in |
|---|---|---|
| Durable knowledge agent needs while working | skill | `.claude/skills/<name>/` |
| Role with own context + tool scope | subagent | `.claude/agents/<name>.md` |
| Repeatable workflow invoked on demand | command | `.claude/commands/<name>.md` |
| Deterministic lifecycle automation | hook | `.claude/hooks/` + `settings.json` |
| Always-on project context | `CLAUDE.md` | repo root or workspace root |

Command needing >~40 lines of knowledge = skill with thin command in front. Task burning lots of context before answer = subagent. `/design` → `design-build` → `design-to-figma` trio = canonical example of all three.

Routing lives in one place: the `## Routing` block of root `CLAUDE.md` plus `model:` in each agent's frontmatter. A skill states routing only when it differs from that default.
>>>>>>> theirs

---

## Core Pattern: RED-GREEN-REFACTOR

### RED — Establish Baseline Failure

<<<<<<< ours
1. Identify a task the agent handles poorly without guidance
2. Run the task WITHOUT the skill present
=======
1. Pick task agent handles poorly without guidance
2. Run task WITHOUT skill
>>>>>>> theirs
3. Document exact failures: wrong patterns, missed conventions, broken rules
4. Note rationalizations agent uses to justify shortcuts

Real baseline failures in this monorepo:

<<<<<<< ours
Examples of baseline failures in this project:
- Agent references migration phases or task numbers in a YAML/config comment instead of
  just technical rationale (see `CLAUDE.md` — Conventions)
- Agent adds a standalone PVC without `helm.sh/resource-policy: keep`, risking data loss
  on `helm uninstall`
- Agent deploys a new app's Ingress without checking whether the `legacy-proxy` namespace
  already owns that hostname first (see `CLAUDE.md` — Known gotchas)
=======
- Copies eslint/prettier/tsconfig content into app instead of extending shared package
- Deep-imports `@lukasbriza/theme/src/...` instead of package root
- Hand-patches scaffolded app for something belonging in `templates/`
- Derives state with `useEffect` instead of computing it
- Writes `function foo() {}` instead of arrow-function const
- Edits generated output (`dist/`, prisma `generated/`, openapi `api.d.ts`)
- Puts logic in Nest controller instead of service
>>>>>>> theirs

### GREEN — Write Minimal Skill

1. Write smallest skill addressing documented failures
2. Re-run same task WITH skill
3. Verify agent follows correct pattern
4. Failures persist → expand skill. Never deploy broken skill

### REFACTOR — Close Loopholes

1. Test under pressure: complex tasks, time constraints, multiple concerns
2. Watch for new rationalizations/workarounds
3. Add explicit counter per workaround
4. Re-test until reliable

---

## Skill File Structure

```markdown
---
name: kebab-case-name
description: Use when [specific triggering conditions].
---

## Overview
One paragraph: what this skill covers and why it exists.

## When to Use
Bullet list of concrete triggers.

## Core Pattern / Quick Reference
Tables, code blocks, checklists — the main content.

## Common Mistakes
What the agent gets wrong without this skill.
```

Supporting files, loaded only when skill points at them:

| Subfolder | Use | Example |
|---|---|---|
| `references/` | per-topic detail skill links to | `coding-conventions/references/nestjs.md` |
| `rules/` | one file per atomic rule, indexed by `SKILL.md` | `web-performance/rules/*.md` |
| `scripts/` | executable skill invokes | `sync-template/sync.sh` |

### Frontmatter Rules

| Field | Rule |
|-------|------|
| `name` | Lowercase, hyphens only. Must match folder name. |
| `description` | Starts "Use when...". Max 1024 chars. Describes WHEN to activate, not WHAT skill contains. |

### The Description Is Critical

`description` decides when agent loads skill. Vague description → never activated, or activated wrong times.

<<<<<<< ours
**Good:** `Use when adding a new self-hosted app to this repo — new apps/<name>/ folder, Helm chart, or Infisical secret wiring.`

**Bad:** `Skill about adding apps.`

Rules:
- Start with "Use when..."
- List concrete triggers: file names, workflow steps, commands
- Never summarize the workflow — only describe activation conditions
=======
**Good:** `Use when writing, editing, or reviewing any code in this monorepo — TypeScript,
React/MUI, Next.js, React Native (Expo), or NestJS: components, hooks, routes, modules, types,
state, or naming.`

**Bad:** `Skill about code conventions and how we write things.`

Rules:

- Start "Use when..."
- List concrete triggers: file globs, framework names, workflow steps, command names
- Say what skill **not** for when neighbouring skill owns that ground
- Never summarize workflow — only activation conditions
>>>>>>> theirs

---

## Content Guidelines

### What to Include

<<<<<<< ours
- **File paths and directory structure** relevant to the area
- **Real examples from this repo** (not generic Kubernetes/Docker advice)
- **Checklists** for multi-step workflows (e.g. "Adding a new app checklist")
- **Tables** for quick reference (conventions, required secrets, port numbers)
- **Rules and constraints** the agent cannot derive by reading the manifests alone
- **Common mistakes** specific to this area

### What NOT to Include

- Generic Kubernetes/Helm/Docker advice — the agent already knows this
- Rules already in `CLAUDE.md` — cross-reference instead of duplicating
- Long narrative explanations — prefer tables, code blocks, bullets
- Outdated patterns — verify against the current manifests before writing
- Information the agent can discover by reading the file (e.g. a chart's own values already documented in its comments)
=======
- **File paths + directory structure**, as globs holding in any scaffolded project
- **Code patterns** with real examples from this monorepo (not generic React/TS)
- **Checklists** for multi-step workflows
- **Tables** for quick reference (conventions, types, destinations)
- **Rules + constraints** agent can't derive from code alone
- **Common mistakes** specific to area

### What NOT to Include

- Generic TypeScript/React advice — agent knows it
- Rules already in `CLAUDE.md` or enforced by `@lukasbriza/eslint-config` — cross-reference instead
- Long narrative — prefer tables, code blocks, bullets
- Outdated patterns — verify against current code first
- Info agent can discover by reading file
- Paths into specific scaffolded project or other repo
  (`<repo>/apps/<app>/...`) — template skills ship to every project, those files don't exist there. Inline content in skill or its `references/` instead
>>>>>>> theirs

---

## Anti-Patterns

| Anti-Pattern | Why It Fails |
|---|---|
<<<<<<< ours
| Narrative examples tied to a specific past session/migration | Becomes stale immediately, wastes tokens |
| Descriptions that summarize workflow | Agent loads skill at wrong times or never |
| Duplicating `CLAUDE.md` rules | Creates conflicts when rules are updated in one place |
| Generic code/YAML examples | Agent ignores them — use real repo patterns |
| Deploying untested skills | No evidence the skill actually changes agent behavior |
| Skills over 400 lines | Token waste — split into focused skills or trim |
=======
| Narrative examples tied to sessions | Stale immediately, wastes tokens |
| Descriptions summarizing workflow | Loads at wrong times or never |
| Duplicating `CLAUDE.md` rules | Conflicts when one place updated |
| Generic code examples | Agent ignores — use real project patterns |
| Deploying untested skills | No evidence skill changes behavior |
| Skills over 400 lines | Token waste — split or trim |
| Folder with `references/` but no `SKILL.md` | Loads nothing; dead weight, not skill |
>>>>>>> theirs

---

## Token Efficiency

`SKILL.md` loads whenever skill fires. Every word competes with actual task.

- Target **under 200 words** for frequently-loaded skills
<<<<<<< ours
- Maximum **400 lines** for any skill — split if larger
- Use tables instead of prose for reference data
- Cross-reference other skills (`see skill: commit-and-pr`) instead of repeating content
- Compress examples to the minimum that shows the pattern
=======
- Max **400 lines** per `SKILL.md` — push detail into `references/` or `rules/`
- Tables over prose for reference data
- Cross-reference other skills (`see skill: coding-conventions`) instead of repeating
- Compress code examples to minimum showing pattern
>>>>>>> theirs

---

## Existing Skills — Check Before Creating

| Skill | Area |
|-------|------|
<<<<<<< ours
| `commit-and-pr` | Conventional Commits, staging, PR shape |
| `writing-skills` | How to create and maintain skills |

Before creating a new skill, check if the topic fits into an existing one. Extending an existing skill is better than creating overlap.
=======
| `coding-conventions` | TypeScript, React/MUI, Next, Expo, Nest conventions; `references/<framework>.md` |
| `web-performance` | React/Next/RSC/bundle/JS performance rules |
| `native-performance` | Expo/React Native performance rules |
| `commit-and-pr` | Conventional Commits passing commitlint, PR shape |
| `plan-project` | Brief → scoped plan → tasks as GitHub issues |
| `deploy-k8s` | Helm chart, release workflow, Infisical, ArgoCD hand-off |
| `design-to-figma` | Visual direction, design tokens, screens, Figma handoff |
| `sync-template` | Pull template deltas into scaffolded project |
| `writing-skills` | Create + maintain skills |

Subagents: `reviewer` (read-only diff review), `test-writer` (vitest specs),
`design-build` (design phases 0–3).
Commands: `/scaffold`, `/review`, `/design`.

Before new skill, check if topic fits existing one. Extending beats overlap.
>>>>>>> theirs

---

## Quality Checklist

<<<<<<< ours
Before deploying a skill, verify:

- [ ] **RED tested:** Documented baseline failure without the skill
- [ ] **GREEN tested:** Verified the skill fixes the failure
- [ ] **REFACTOR tested:** Closed loopholes under pressure scenarios
- [ ] `name` matches the folder name
- [ ] `description` starts with "Use when..." and lists concrete triggers
- [ ] No duplication with `CLAUDE.md`
- [ ] No overlap with other skills (cross-reference instead)
- [ ] All file paths exist and are relative to project root
- [ ] All examples match current repo state
- [ ] Content is concise — tables and code blocks over prose
- [ ] Skill is under 400 lines
=======
Before deploy, verify:

- [ ] **RED tested:** Baseline failure documented without skill
- [ ] **GREEN tested:** Skill fixes failure
- [ ] **REFACTOR tested:** Loopholes closed under pressure
- [ ] `name` matches folder name
- [ ] `description` starts "Use when..." + lists concrete triggers
- [ ] No duplication with `CLAUDE.md` or `@lukasbriza/eslint-config`
- [ ] No overlap with other skill (cross-reference instead)
- [ ] Paths = globs holding in any scaffolded project, not one repo's layout
- [ ] Code examples match current monorepo patterns
- [ ] Concise — tables + code blocks over prose
- [ ] `SKILL.md` under 400 lines
- [ ] Added to inventory table above + `CLAUDE.md`'s AI workflow section
>>>>>>> theirs
