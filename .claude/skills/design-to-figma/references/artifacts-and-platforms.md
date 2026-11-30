# Artifacts, platforms, what is committed

Detail moved out of `SKILL.md`. Read when deciding where design output goes or which platform rules apply.

## Web and native

Both platforms run whole pipeline. Differ: width, and what HTML *for*.

| | Web `<ui>` | Native `<ui>` |
|---|---|---|
| Authored at | 1440, responsive down | 390, fixed |
| The HTML is | the implementation's source | **a drawing surface, thrown away** |
| Imported to Figma | yes | yes |

Native target: HTML exists only to produce correct Figma frames in same file, same tokens, same components. **Never implementation input.** React Native has no CSS, no grid, no hover; porting files gives something that compiles and is wrong. Every native screen file carries banner saying so — see `references/figma-authoring.md`.

Direction, palette, component vocabulary shared. Scales not: native type scale unitless, spacing must clear touch target. Record both in `design/DESIGN.md` under platform sections; see `references/design-record.md`.

Design densest screen on narrower platform first. Dense desktop table not survive translation to 390; reverse only relaxation.

## Where design artifacts live

Output scoped same way `plan-project` scopes plan.

| Artifact | Scope | Path |
|---|---|---|
| `brief.md` | the app being designed | `<ui>/design/brief.md` |
| `components.md` — shared vocabulary: roles, states, tokens | repo-wide | `design/components.md` |
| `components.md` — how this platform realises them | the app being designed | `<ui>/design/components.md` |
| `screens/<name>.html` | same | `<ui>/design/screens/` |
| `reports/<name>.md` | same | `<ui>/design/reports/` |
| `DESIGN.md` — direction, shared core, per-platform sections | repo-wide | `design/DESIGN.md` |
| `tokens.config.json` — exports → DTCG mapping | repo-wide | `design/tokens.config.json` |
| `tokens/*.json` — generated | repo-wide | `design/tokens/` |
| `landing/index.html` — the marketing page, if any | the app being designed | `<ui>/design/landing/` |

Write every document in requester's language, link plan and GitHub issue at top. Create missing folders.

## What is committed

Unlike `plan-project` (plans gitignored), most output here **committed**. Deliberate: Starter-plan Figma file trims version history after month, so git must be archive. Plan = scaffolding for issues living in GitHub; screen = source both Figma file and React implementation derive from.

| Path | Committed | Why |
|---|---|---|
| `design/DESIGN.md` | yes | a decision of record, like an ADR |
| `design/tokens.config.json` | yes | hand-maintained, and the generator needs it |
| `<ui>/design/brief.md` | yes | the data and key questions are judgement, not pure extraction |
| `design/components.md` | yes | the shared vocabulary every platform conforms to |
| `<ui>/design/components.md` | yes | this platform's markup for that vocabulary |
| `<ui>/design/screens/*.html` | yes | the deliverable's source; Figma is only a render |
| `<ui>/design/reports/*.md` | yes | records which findings were accepted on purpose |
| `<ui>/design/reports/**/*.png` | no | screenshots, regenerable |
| `design/tokens/*.json` | no | generated from the tokens package |
