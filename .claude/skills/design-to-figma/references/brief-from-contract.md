# Phase 0 — brief from the contract

Brief = anti-slop mechanism. Generator asked for "a modern finance dashboard" invents finance dashboard. Same generator given real entities, field names, enum values, stated question per screen has nothing left to invent. All here is extraction, not authoring.

## Two workspaces, not one

Design and facts almost never live in same workspace. Frontend in `apps/<fe>` designed against contract owned by `apps/<be>`, published by `packages/<name>-api`. Resolve both before extracting.

| Placeholder | Meaning | Typical value |
|---|---|---|
| `<ui>` | where design output written | app being designed; repo root when shared across several apps |
| `<api>` | where contract + semantics read from — one or several | workspace holding `prisma/schema.prisma` and `docs/decisions/` |

**Resolution is main thread's job, not subagent's.** `/design` detects candidates, confirms both with requester, passes them in. Subagent runs isolated, cannot ask → treats them as given, stops rather than guess. Detection rules below exist for command and for human reader.

Find `<api>` mechanically:

1. `packages/*-api/src/schema.json` = published contract. One hit = normal case.
2. Owning app = `apps/*` that exports it — has `prisma/schema.prisma`, OpenAPI export script or `tsconfig.openapi.json`, populated `docs/decisions/`.
3. Several backends = legit answer, not ambiguity to resolve away. Take all, read each contract + ADRs, record per field which `<api>` it came from. Two services can spell same concept differently; screen merging them silently = how contract mismatch reaches production.

`<ui>` and `<api>` often same workspace for full-stack app, never same for this monorepo's split. Don't read ADRs from `<ui>` expecting domain semantics — fresh frontend app has none.

### When the frontend app does not exist yet

Designing before app scaffolded is normal. Path cannot be scoped to absent workspace. Two options:

1. **Scaffold the shell first** (preferred). One command — `pnpm turbo gen app-next` or `app-react` — and `<ui>` unambiguous. Design needs app's routes anyway; app needs `packages/tokens` and `packages/api` wired regardless.
2. **Write to the repo root** `design/`, move into `<ui>/design/` once app exists. Matches rule: anything not owned by one workspace goes to root.

Never invent path inside app that isn't there.

## Extraction order

Read in this order. Earlier sources machine-generated or decision-of-record → win over prose on disagreement.

| # | Source | Where | Gives |
|---|---|---|---|
| 1 | OpenAPI schema | `packages/*-api/src/schema.json` | endpoints, request/response shapes, enums, required fields, status codes |
| 2 | Prisma schema | `<api>/prisma/schema.prisma` | entities, relations, nullability, defaults, uniqueness |
| 3 | Decision records | `<api>/docs/decisions/*.md` | domain semantics schema cannot express |
| 4 | Plan | `<ui>/docs/plans/`, then `<api>/docs/plans/` | goal, scope, milestones, explicit non-goals |
| 5 | Issue tracker | `gh` — see `plan-project/references/github.md` | what shipped vs still open |
| 6 | Workspace context | `<ui>/CLAUDE.md`, `<api>/CLAUDE.md`, root `CLAUDE.md` | locale, currency, stack decisions |

If source 1 exists, never guess field name or enum value. Read it.

Contract in `packages/*-api` is what frontend actually consumes → it, not backend controllers, decides what screen can show. Read backend only for semantics behind it.

Don't read `graphify-out/` — see root `CLAUDE.md`.

## Decision records are the richest source

ADRs record why thing works way it does → semantics screen must respect: how money represented, what transfer actually is, which totals dashboard may claim. Schema gives shape; ADRs give meaning.

Also bulky — mature app can carry thirty. Don't read all.

1. Read `<api>/docs/decisions/README.md` first. It is index.
2. From index, open only ADRs naming entity, metric or flow on this screen.
3. Record resulting constraint in brief, cite ADR by number.

Same restraint for per-app `CLAUDE.md`, which can run tens of thousands of words. Need only locale or currency rule → grep it, don't load whole. Backend's `CLAUDE.md` usually larger — grep that one especially.

## Plans

Design usually implements already-approved plan. Look in `<ui>/docs/plans/` first, then `<api>/docs/plans/` — backend task often carries requirements screen must meet. Read before anything else in list above: states goal and, more useful, non-goals.

Older projects predate convention, may keep single plan at repo root under other name. Glob `docs/*plan*.md` as fallback before concluding no plan exists.

Tasks live in GitHub, not file. For what actually shipped, query issues, don't trust checklist committed to repo.

## Deriving screens from endpoints

Screen not a guess. Map contract mechanically, then cut:

| Endpoint shape | Implied screen |
|---|---|
| `GET /x` returning a collection | list or table of `x` |
| `GET /x` with query params | same list + filter bar built from exactly those params |
| `POST /x` + `PATCH /x/{id}` | one create/edit form, fields from request body |
| `GET /x/{id}` | detail view |
| `DELETE /x/{id}` | destructive confirm, inside list or detail |
| aggregate or summary endpoint | dashboard panel per field in response |
| auth callback / session | sign-in + signed-out state |

Then cut to what was asked. Designing eleven screens when request was dashboard = own failure mode.

## What the brief must contain

Write to `<ui>/design/brief.md`, in requester's language. One section per screen, every line traceable to source above.

```markdown
## <screen name>

- Route: <path>
- Endpoints: <method path>, <method path>
- Key question: the one thing the user opens this screen to find out
- Role: who is looking (from the auth model; single-user is a valid answer)
- Fields: <name> (<type>, <enum values | range>, <required?>)
- Volume: how many rows or items in a realistic month
- Empty state: what is true before any data exists
- Failure states: which status codes the contract can return here
- Constraints: semantics from `<api>` ADRs, each cited by number
- Out of scope: what the plan explicitly defers
```

**Key question** = most load-bearing line. Screen without one becomes wall of equally-weighted cards — exactly what generated output looks like. One question per screen → one visual hierarchy → one thing biggest.

Derive from contract, but **the requester's own key question wins** when given — they know which question matters; endpoints only show what's answerable. Record whose: `Key question: <text> (requester)`. Their question needs data contract cannot return → conflict to surface, not gap to design around.

Link plan + GitHub issue at top of file, same way plan links its issue and decisions. Brief nobody can trace to tracked task drifts from it.

## Realistic data rules

Placeholder data = most visible tell of generated design. Column widths, truncation, alignment all decided by real value shape.

- Currency, number, date formats follow project locale. Read from workspace `CLAUDE.md`, ADR, or i18n config — never default to USD or `MM/DD/YYYY`.
- Amounts in plausible domain magnitudes with real spread: few large, many small, at least one negative where model allows.
- Names from actual domain vocabulary — categories real user would create, not `Category 1`.
- Include awkward cases on purpose: longest plausible label, zero, value that must truncate, row that wraps.
- Dates clustered as domain clusters them, not evenly spaced.

## Gate

Brief passes when it has **no style adjectives at all** — no "modern", "clean", "premium", "minimal", "sleek", "professional". Words carry no info, push generator toward mean of training data. Requester supplied them → record under direction in `design/DESIGN.md`, never in brief.

Also check: every field name spelled as contract spells it, every screen has key question, every constraint cites ADR, report names both resolved workspaces.