---
name: design-to-figma
description: Use when designing or redesigning a frontend — producing screen designs, choosing a visual direction, writing design tokens, reviewing a UI for generic "AI slop", or exporting a design into Figma. Triggers on /design, "navrhni UI", "design the screens", "make a mockup", "pick a visual direction", and on any work in design/ or the tokens package. Not for implementing an already-approved design in React — that is coding-conventions plus the motion skills.
---

## Overview

Produces screen designs that read deliberate, not generated. Repo's API contract supplies content, dealt direction supplies form, deterministic gate blocks slop before handoff.

**`design/` in git = source of truth. Figma = one-way render of it.**

Everything **per repo**. Template ships examples, not design system: token set, direction, component vocabulary are project's own, derived from project's screens. Only universal rule: screen contains no value that is not token.

Figma MCP deliberately not wired: on Figma Starter plan read and write tools share 6-call monthly limit. Phase 4 = two manual plugin steps instead, no cost.

## When to Use

- Designing new screen, flow, or landing page
- Choosing or recording visual direction or design tokens
- Revising existing screen, tokens, or direction
- Exporting approved design into Figma
- Reviewing existing UI for generic patterns

## Two workspaces

Design and facts rarely live in same workspace. Frontend in `apps/<fe>` designed against contract owned by `apps/<be>`, published by `packages/<name>-api`.

| | Meaning |
|---|---|
| `<ui>` | where design output **written** — app being designed, or repo root when shared |
| `<api>` | where facts **read** — workspace(s) with `prisma/schema.prisma` and `docs/decisions/` |

`<api>` may be several workspaces. Take all, track which field came from which.

`/design` detects candidates and **confirms both with requester before any work starts** — subagent doing work runs isolated, cannot ask. Given wrong contract, builds plausible wrong design, no way to notice.

Fresh frontend app has no ADRs, no schema. Looking for domain semantics in `<ui>` finds nothing, invites invention — the failure this skill exists to prevent. If frontend app not exist yet, scaffold shell first or write to repo root — `references/brief-from-contract.md` has resolution procedure and both fallbacks.

## Reference map

| Need | Read |
|---|---|
| Web vs native rules, artifact paths, what is committed | `references/artifacts-and-platforms.md` |
| Phases 0-4 procedure, first run, input routing | `references/phases.md` |
| Landing page pass, revision blast radius | `references/landing-and-revising.md` |

## Before anything runs

```bash
node .claude/skills/design-to-figma/scripts/preflight.mjs
```

Checks runtime, tokens package, project design files; prints exact install command for anything missing. Exits non-zero when required item absent, so `/design` stops and asks requester to install instead of failing three phases in.

**App screen needs nothing installed.** No external generator: facts from contract, form dealt here by procedure in `references/directions.md`. Detector and brand check run straight from `pnpm dlx`; screenshots use Chromium already on machine. Only two Figma plugins manual; preflight lists them as reminder.

Marketing page = different deliverable, own generator — `references/landing-page.md`.
Tool inventory and pins: `references/external-skills.md`.

## Pipeline

Run in order. Every gate blocks next phase. Phases 1–3 belong in `design-build` subagent — reading contract and decision records, dealing three directions, building screen costs many tokens; must not land in main thread.

| # | Phase | Output | Gate |
|---|---|---|---|
| 0 | Ground | `<ui>/design/brief.md` | brief contains zero style adjectives |
| 1 | Direction | `design/DESIGN.md`, the tokens package | tokens committed, structure recorded |
| 2 | Build | `<ui>/design/screens/<name>.html` | real data, flex-only, every value a token |
| 3 | Verify | `<ui>/design/reports/<name>.md` | detector findings = 0, or accepted in writing |
| 4 | Project | Figma file | manual, two plugins, variables first |

Phase procedures: `references/phases.md`. Phase 4 (Figma hand-off) is manual: tokens to variables via Tokens Studio first, then screens via html2figma.

## Scope boundaries

| Concern | Belongs to |
|---|---|
| Turning a brief into a plan and tracked tasks | `plan-project` (runs first) |
| Visual direction, tokens, screen layout | this skill |
| Motion, transitions, scroll animation | phase 5, separate skills |
| React implementation, naming, structure | `coding-conventions` |
| Render performance | `web-performance` / `native-performance` |

## Common Mistakes

| Mistake | Instead |
|---|---|
| Asking user for "modern" or "premium" | ask what would make it wrong; record constraint |
| Passing requester's adjectives through raw | classify them, or drop on record |
| Dropping stated constraint during revision | constraints outlive direction |
| Building screen before tokens committed | phase 1 first, always |
| Treating template's token set as schema | derive from brief; template = example |
| Hardcoding value because no token exists | add token, then reference it |
| Building screen N without reading `components.md` | read first, append after |
| Lorem ipsum, `$1,234.00`, "Category 1" | real amounts, dates, names from brief |
| `position: absolute` for layout | flex or grid only |
| Running gate without serving screens | both checks want URL |
| Looping on gate until perfect | two rounds, then report what left |
| Importing into Figma to preview result | gate is phase 3; import is hand-off |
| Re-dealing direction mid-build | repo-wide revision; stop and ask |
| Fixing layer tree inside Figma | fix HTML, re-import as `vN` |
| Running whole pipeline in main thread | dispatch `design-build` |
| Guessing workspaces inside subagent | `/design` confirms first; subagent stops instead |
| Looking for ADRs or schema in frontend app | they live in `<api>`; `<ui>` has none |
| Writing into app not scaffolded yet | scaffold shell, or use repo root |
| Porting native screen's HTML into React Native | drawing surface; read Figma and tokens |
| One `components.md` doing both platforms | shared roles repo-wide, markup per `<ui>` |
| Native screen authored at 1440 | 390, fixed |
| Reaching for animated component libraries | runtime-only, no Figma representation |