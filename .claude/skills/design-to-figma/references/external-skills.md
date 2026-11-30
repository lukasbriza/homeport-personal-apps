# External tools — what to take, what to ignore

**Dependencies, not copies.** Don't vendor into repo: they version + update alone, and `sync-template`'s 3-way merge would fight every upstream change. Install per project, commit nothing, keep pins in table honest.

`.gitignore` already excludes install dirs.

Check what present before pipeline starts, not discover in phase 3:

```bash
node .claude/skills/design-to-figma/scripts/preflight.mjs
```

## Pins

**App screen needs nothing installed.** Everything pipeline needs runs from `pnpm dlx` or uses what already on machine.

| Tool | Install | Licence | Role |
|---|---|---|---|
| impeccable detector | **nothing** — `pnpm dlx impeccable detect` | Apache-2.0 | phase 3 gate |
| designlang | `pnpm dlx designlang install-browser` once | MIT | reference extraction + brand check |
| `shoot.mjs` | **nothing** — ours, drives installed Chromium | — | phase 3 screenshots |
| html2figma | Figma Community plugin | free, unlimited | HTML → native layers |
| Tokens Studio | Figma Community plugin | free licence | DTCG → Figma variables |
| taste-skill | see below | MIT | **landing pages only** |

Re-run same command to update. Record breaking change here when one bites.

## There is no generator for app screens

Deliberate change after reading what installed taste-skill really is. App screen form dealt by procedure — `references/directions.md` — not tool, because part that prevents slop is facts, and no external skill can read this repo's contract.

Dense data screen: layout mostly dictated by what screen must show. Style matters far less than for hero section, which is exactly where skill ecosystem concentrated.

## taste-skill — landing pages, not app screens

Version 2.5.x builds **company and product websites**. Own description names landing, company, product, shop, cafe, hotel, studio, SaaS, AI, developer-tool and game sites; page kinds `software`, `product`, `service`, `place`, `gaming`, `tech`; references are sections, copy voice, photographs, effects, scenes. No app-screens reference; only product UI mention is mockup inside marketing hero — *"never a generic dashboard"*.

So it designs page that sells app, not app. Full pass: `references/landing-page.md`.

```bash
pnpm dlx skills add https://github.com/Leonxlnx/taste-skill \
  --skill "design-taste-frontend" --agent claude-code --copy --rename taste-skill -y
```

`--rename taste-skill` gives folder name `.gitignore` excludes. Install single skill, not whole collection — repo also ships image-generation + legacy style skills.

Real scripts: `start.mjs` (deals palettes + type pairings), `gate.mjs` (start + finish gates), `consistency.mjs` (five widths), `copy-lint.mjs`, `perf.mjs`, `shoot.mjs`, `moments.mjs`, `photos.mjs`, `icons.mjs`, `effects.mjs`. **No `inspect.mjs`** — earlier version of this file claimed one, taken from web guide not installed skill. Follow its own `SKILL.md`; authoritative, more detailed than anything worth copying here.

Needs Node 22+, Chromium-family browser or `CHROME_PATH`, network for asset fetching. `ffmpeg` on PATH optional. Kit = tens of MB of photos + icons, hence gitignored dependency, never vendored.

## impeccable — detector only

Take `pnpm dlx impeccable detect`: deterministic rule set, runs in code, no LLM, no API key. Cheap, repeatable, belongs in phase 3 gate.

**Do not** use its commands or skill. Complete orchestrator with own direction dealing + own context files; running beside taste-skill = two pipelines competing over same decisions, paying twice.

**Do not run `pnpm dlx impeccable install`.** Verified: detector runs straight from pnpm dlx, nothing installed.

```bash
pnpm dlx impeccable detect <file|folder|URL> [--json]
```

Tested vs deliberately bad screen; returned `low-contrast` + `italic-serif-display` findings with file, severity, category, snippet. `--json` writes structured form to stdout, pnpm progress lines to stderr, so `2>/dev/null` leaves parseable JSON.

**Exit code is gate**: 0 on clean file, non-zero when finds something. Measured both ways, clean screen + deliberately bad one.

**Never read that status through pipe.** `detect … | head` reports `head`'s status, always 0. That mistake made earlier version of this file claim detector always exits 0 — false, and gate built on that belief passes everything.

**WCAG AA contrast covered.** `low-contrast` rule reports measured ratio vs 4.5:1 body + 3:1 large-text thresholds. No separate contrast check needed.

Skipping install also skips what it would write: project install puts skill in `.claude/skills/impeccable/`, four subagents in `.claude/agents/`, PostToolUse + Stop hook in `settings.local.json`. Hook runs after each UI edit — contradicts repo rule that linting stays at commit time. No install = no telemetry, no remote roll call to opt out of.

## designlang — reference extraction and verification

Two uses, both optional, both cheap:

- `pnpm dlx designlang <url>` reads reference site in real browser, reports colours, type, spacing, radii, shadows, motion. Raw material for phase 1 — never design itself. Requires Node 20+. Drives Chromium via Playwright, so run `pnpm dlx designlang install-browser` **once** — without it falls back to installed Chrome, which may be missing.
- Can also write own agent rules, incl. `.claude/skills/designlang/SKILL.md`. Don't keep that file; collides with this skill's scope. `.gitignore` excludes it.
- `pnpm dlx designlang verify-ui localhost:4321/<name>.html --brand design/DESIGN.md` checks built screen vs recorded direction, scores how generic it reads. Part of phase 3.

`verify-ui` takes URL, so phase 3 serves screens — with `python3 -m http.server`, because `pnpm dlx serve` answers `301` on `.html` path and redirects to extensionless one.

Can also emit W3C DTCG tokens, overlapping our export script. Prefer script: reads project's tokens package, so code stays source of truth, not scrape.

Don't install its generated `SKILL.md` — collides with this skill's scope.

## Deliberately excluded

| Tool | Why not |
|---|---|
| React Bits | animated decorative components; no Figma representation, wrong for dense data screens |
| GSAP skills | runtime motion only; nothing to export. Worth adding for scroll-driven marketing page, in phase 5 |
| transitions.dev | same — belongs in phase 5, better default for app UI than GSAP |
| Figma MCP | Starter plan: read + write tools share 6-call monthly limit |
| html.to.design | 10 free imports, then 10/month |
| html2design | paid subscription |

Phase 5 motion separate concern on purpose. Transition has no representation in Figma frame, so pulling into design pipeline adds tokens + tool calls without changing deliverable.

## When to reconsider paying

Figma Professional with Full seat unlocks variable modes, published libraries, Dev Mode, agent-driven canvas writes. Worth it only once light **and** dark both in scope, or someone other than you edits Figma file.