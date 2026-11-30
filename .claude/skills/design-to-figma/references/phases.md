# Pipeline phases 0-4 in detail

Detail moved out of `SKILL.md`. `design-build` reads this before running phases 1-3.

## Driving it: your input, and the first run

Own idea, constraints, key question arrive as free text on `/design` line — or via `/design-brief` interview, question set in `references/discovery.md`. Either way land in one of three places, different weight:

| Kind | Destination | Binding? |
|---|---|---|
| Purpose — what the output is for, who judges it | `design/DESIGN.md` → Purpose | shapes the direction |
| Constraint — rules something out, checkable | `design/DESIGN.md` → Requester's constraints | **yes — a violation is a gate finding** |
| Content intent — what a screen is for | `<ui>/design/brief.md` → key question | overrides the derived one |

First run differs from rest; wrong = expensive: don't settle direction alone for single screen, pick hardest screen first, spend one-screen window deliberately — direction change still cheap then.

Both in full: `references/workflow.md`.

## Phase 0 — Ground

Resolve `<ui>` and `<api>` first. Then extract facts: published contract in `packages/*-api`, Prisma schema and decision records in `<api>`, plan from `<ui>` or `<api>`. Invent nothing, don't ask user for style words.
Procedure and extraction order: `references/brief-from-contract.md`.

## Phase 1 — Direction

Once per repo, not per screen. Skip to phase 2 when `design/DESIGN.md` exists — read it, conform. Changing later = revision with blast radius; see below.

1. If user supplied reference URLs, run extractor per URL. Raw material only — never ship extracted system as design.
2. Deal three candidate directions, pick one, derive idea sentence from brief facts. Must differ structurally, not by shade — procedure and axes in `references/directions.md`. Record two rejected ones and why, so choice not re-litigated at screen four.
3. **Derive token set from brief, not from list.** Screens say how many text levels, surfaces, which states app needs. If tokens package missing, scaffold from template then reshape — template = starting example, not schema to conform to.
4. Write `design/DESIGN.md` from skeleton in `references/design-record.md` — keep platform sections even with one platform. Record token structure there, map it in `design/tokens.config.json` so `scripts/tokens-to-dtcg.mjs` can project it. Project scaffolded from template usually renamed packages to avoid workspace-name collisions, so set `entry` explicitly, don't trust default. See `references/tokens-contract.md`.

## Phase 2 — Build

One static HTML file per screen. Web: **desktop-first at 1440, responsive down**. Native: **fixed 390, with the throwaway banner**. Every value from brief — never lorem, never placeholder amount.

**Read both component files before writing markup, append to both after.**
`design/components.md` holds shared vocabulary — role, states, tokens.
`<ui>/design/components.md` holds how this platform realises it. Split lets web card and native card be same component without pretending same markup; stops screen three inventing third card style that passes token gate yet looks unrelated to screen one.

Authoring rules not stylistic preference: decide whether Figma import gives Auto Layout or pile of absolute frames. Read `references/figma-authoring.md`.

## Phase 3 — Verify

Brand check and inspector both want URL, so screens must be served.

```bash
python3 -m http.server 4321 -d <ui>/design/screens >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT

pnpm dlx designlang verify-ui localhost:4321/<name>.html --brand design/DESIGN.md
```

Use `python3 -m http.server`, not `pnpm dlx serve`. Two tested reasons: `serve` answers `301` on `/<name>.html` and redirects to extensionless path, and `kill $SERVER` kills only `pnpm dlx` wrapper, so real server keeps port and next run reads stale page. If must use `serve`, start with `setsid`, tear down with `kill -- -$SERVER`, drop `.html` from URL.

Screenshots own, no dependency — Chrome's `--screenshot` flag does it:

```bash
node .claude/skills/design-to-figma/scripts/shoot.mjs <ui>/design/screens/<name>.html
```

Writes `<name>-1440.png`, `-768.png`, `-390.png` into `<ui>/design/reports/<name>/`, so report self-contained. `--widths` and `--height` override defaults.

Deterministic detector needs no server, no install. Reads file; **exit code is the gate**:

```bash
pnpm dlx impeccable detect <ui>/design/screens/<name>.html --json 2>/dev/null > detect.json
# 0 = clean, non-zero = findings. pnpm's progress goes to stderr, so the JSON stays parseable.
```

Covers WCAG AA contrast, so no separate contrast check.

**Never read its status through pipe.** `detect … | head` returns `head`'s exit code, always 0 — page with every warning then looks clean. Redirect first, read `$?`, then look at JSON.

Write findings, scores, screenshot paths to `<ui>/design/reports/<name>.md`. Fix and re-run **at most twice**; then report what left, not loop on pass costing many tokens each time. Finding kept on purpose recorded with reason, never silently suppressed.

**Never hand failing page to phase 4.** Repairing layer tree in Figma costs far more than repairing HTML that produced it.

## Phase 4 — Project to Figma

Manual, this order. Variables must exist before layers bind to them.

1. Tokens → Figma variables, via Tokens Studio. `references/tokens-contract.md`.
2. Screens → layers: set browser window to screen's authored width — 1440 web, 390 native — drop `<ui>/design/screens/<name>.html` into html2figma plugin.
3. Promote each entry in `components.md` to Figma component, bind variables, rename layers.
4. Put Figma file link in `design/DESIGN.md`, so design and render stay tied.

**Web screen: only 1440 width reaches Figma.** Import captures rendered width, so responsive reflows reviewed as screenshots in report, not Figma frames. Narrow layout that is design in own right, not reflow, = separate screen — and in repo with native app, usually belongs to native `<ui>`.

On Starter, components stay file-local, can't be published — keep whole system in one file, work in **drafts** (unlimited) not team folder (3 files).

Figma edits don't survive re-import. Treat file as output: fix HTML, re-import, name new frame `<name> vN`, don't import over old one.
