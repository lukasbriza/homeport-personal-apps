# The landing-page pass

Marketing page = different deliverable from app screen, own generator. File says when pass applies, how it plugs in. **Not re-document taste-skill — that skill's own `SKILL.md` authoritative**, far more detailed than worth copying here.

## When this pass, and not the app pipeline

| You are building | Pass |
|---|---|
| screen behind login — dashboard, list, form, settings | app pipeline, phases 0–4 |
| page that sells product — hero, sections, pricing, footer | **this one** |

Two not variants of each other. Landing page content written, not queried: hierarchy from sales argument, substance from photographs + copy. App screen hierarchy from data + one key question. Tool built for one produces slop in other.

## The generator

taste-skill, installed as `.claude/skills/taste-skill/`:

```bash
pnpm dlx skills add https://github.com/Leonxlnx/taste-skill \
  --skill "design-taste-frontend" --agent claude-code --copy --rename taste-skill -y
```

`--rename taste-skill` matters: folder name `.gitignore` excludes. Kit = tens of MB photographs + icons, must not be committed.

Version 2.5.x. Builds company + product websites, owns own run: palette + type dealing, page plan per kind, copy voice, photographs, moments, effects, two gates. Read its `SKILL.md`, follow it. Notes below = only what this repo adds.

## Declare the kind first

Whole plan branches on kind, set in page's own metas. Product like this repo's — app being sold — kind = `software`, meaning **marketing site for** app:

| This repo's case | page type | site-kind |
|---|---|---|
| app, SaaS, AI or fintech product selling itself | `software` | `software` |

Not pick `software` because designed thing is software. Pick because page sells software. Admin screen = neither.

Also wants two sentences from brief; brief has them:

- `--category "<what is sold>"` — from Purpose line.
- `--primary "<main action>"` — one thing visitor should do. Portfolio piece may be "read the case study" not "sign up"; say which, gate checks it.

## Where the output lives

Scoped like everything else, own folder, never collides with app screens:

| Artifact | Path |
|---|---|
| the page | `<ui>/design/landing/index.html` |
| its assets | `<ui>/design/landing/` as generator writes them |
| its own state | `.taste-skill/` — gitignored, regenerable |
| report | `<ui>/design/reports/landing.md` |

Generator expects page = `index.html`. Keep name; no rename to match app screens' convention.

## What is shared with the app design, and what is not

| Shared | Not shared |
|---|---|
| brand colours, if product has any | type scale |
| logo + product name | density + spacing rhythm |
| Purpose line from `design/DESIGN.md` | layout system, sections, motion |
| Figma file + its token collections | component vocabulary |

People get this wrong both directions. Landing page inheriting app's dense utility scale looks cramped, cheap; app inheriting landing page's generous editorial scale wastes half screen people use daily. **Shared brand, separate systems.** Record landing page's own scale under `## Landing` section in `design/DESIGN.md`.

## Do not run both gates

taste-skill has own start gate + finish gate, plus copy lint, consistency pass across five widths, performance check. These replace app pipeline's phase 3 for this page — stricter, built for exactly this content.

App pipeline's detector OK as second opinion: `pnpm dlx impeccable detect` cheap, catches generic defaults in any HTML. **Not** run `designlang verify-ui --brand` against `design/DESIGN.md` here — measures marketing page against app's direction, fails it for being different, which is point of being different.

## Figma hand-off

Same route as app screen — Tokens Studio for variables, html2figma for layers — two differences:

- Landing page tall. Import produces one very long frame; put on own Figma page, not beside app screens.
- Photographs become image fills, frame heavy. Expect slow; no promoting photographic sections to components.

Starter plan: real cost, three pages per file. One for system, one for app screens, one for landing page — no spare.

## Order

Both in scope → build app first. App's tokens + real screens give landing page something true to show; product shot of existing screen beats invented mockup every time. Landing page built first must invent product it sells.