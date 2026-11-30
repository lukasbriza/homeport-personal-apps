# Phase 1 — dealing three directions

No external tool do this. App-screen pipeline has no generator: facts come from contract, form decided here, by you, from brief.

Dealing three not for variety's sake. Goal: stop first idea winning by default. First idea almost always mean of everything seen, which exactly what reads as generated.

## Make them genuinely different

Three candidates differ on **structure**, not shade. Test: if palette swap makes two identical, they one candidate with two skins. Pick three points far apart on axes below, not three neighbours.

| Axis | Range |
|---|---|
| What carries hierarchy | size · weight · colour · position · whitespace |
| Density | every row visible, scan-first · comfortable, read-first · one figure per view |
| How records are shown | table · cards · list with inline detail |
| Colour's job | neutral chrome plus one accent · category-coded · near-monochrome, type does the work |
| Type | one family two weights · a pairing · separate numeral treatment (tabular, mono) |
| Edges | hairline borders · surface elevation · nothing, spacing alone separates |

Candidate names its choice on each axis. "Dense table, hierarchy by weight, neutral with one
accent, tabular numerals, hairline borders" = candidate. "Clean and modern" = not.

## Derive each from the brief, not from a mood

Each candidate must answer screen's **key question** better than other two in some specific way. Pitch says how:

> **A — Ledger.** Every transaction of month visible without scrolling; hierarchy by weight
> so total reads first. Answers "did I overspend" at glance, loses per-category story.
>
> **B — Category-led.** Categories are structure, each with share of income. Answers
> "where did it go" first; individual transaction needs second click.
>
> **C — One figure.** Month's number dominates; rest secondary and scrollable.
> Answers "am I fine" instantly, weakest of three for anything more.

Trade-off sentence mandatory. Candidate with no cost = candidate nobody examined.

## Honour the constraints

Requester's constraints in `design/DESIGN.md` bind **all three**. Candidate violating one not candidate — must replace it. Constraints narrow space, so step gets easier, not harder.

If constraints leave no room for three genuinely different candidates, say so, present two. Padding to three with variant worse than admitting narrow space.

## Judge on a real screen, not on the description

Pick one best answering key question, build **that one** as screen, look at it. Description not design: candidate that reads well but looks wrong is common. That why one-screen window matters.

Record in `design/DESIGN.md`:

- chosen direction, as axis choices plus idea sentence;
- other two under Rejected, one line each, with **why not** — stops choice being re-litigated at screen four.

## Idea sentence

One sentence, from brief facts, later screen can be checked against. States what design does, not how it feels.

- Good: "Numbers lead, chrome recedes, one accent marks only what needs action."
- Useless: "Clean, modern and trustworthy."

If screen can't be checked against sentence, sentence is mood. Rewrite.

## References, when there are any

`pnpm dlx designlang <url>` on product requester admires reports its real colours, type, spacing, radii, shadows, motion. Use as **raw material for the axes** — shows what density and colour discipline look like in production.

Never ship extracted system as design. Belongs to someone else's content, built for their key question, not this one.