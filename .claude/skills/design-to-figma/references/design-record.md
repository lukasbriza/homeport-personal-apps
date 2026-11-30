# `design/DESIGN.md` — the direction record

`/design-brief` writes Purpose + requester's constraints. Phase 1 fills rest, **must not touch those two sections**. Every later phase reads it. Per-repo contract: what design is, why, which values realise it. Repo-wide, because tokens package shared.

Treat like ADR. Change = repo-wide revision with stated blast radius, not edit.

## Skeleton

Keep platform sections even when only one platform exists. Empty `## Native` costs nothing, forces phase 1 to decide what shared — decision hardest to change later.

```markdown
# Design — <project>

Figma file: <link, filled in after the first hand-off>
Plan: <path>   Issue: <url>

## Purpose

One line: what this design is for and who judges it. A portfolio piece and an internal tool
earn different directions, and the difference is invisible unless it is written down.

## Requester's constraints

What the requester ruled out or required, in their words. These are **binding**: the phase 3
gate treats a violated constraint as a finding, and a revision may not quietly drop one.

- <constraint> — <what it rules out>

Empty is fine. A constraint is checkable; an adjective is not. "Dark", "dense", "no
illustrations", "numbers carry hierarchy" belong here. "Premium" does not — it was either
turned into a constraint or dropped, and the command records which.

## Idea

One sentence, derived from brief facts. Not a mood, not adjectives.

## Direction

What was chosen, in concrete terms: the register, the density, what carries hierarchy.
It must satisfy every constraint above; say how, where it is not obvious.

### Rejected

- <direction B> — why not
- <direction C> — why not

## Shared across platforms

- Palette and colour semantics: <which token roles mean what>
- Motion intent: <what moves, and why — not durations>
- Radii and elevation as roles: <when each applies>
- Component vocabulary: `design/components.md`

## Web

- Type scale: <tokens, and the unit — rem>
- Spacing unit and density
- Layout: breakpoints that matter, what reflows
- Navigation pattern
- Fonts: family, weights, fallback stack

## Native

- Type scale: <tokens, unitless>
- Spacing and minimum touch target
- Layout constraints: no CSS grid, no hover
- Navigation pattern
- Fonts: family and how they load (`expo-font`)

## Token structure

Which sets exist and what each is for. Mirrors `design/tokens.config.json`.

## Figma

- File: <link>, worked in drafts
- Collections: one per token set
- Pages: system / screens / spare
```

## Rules

- **Facts, not adjectives.** "Dense, numbers carry hierarchy, one accent" = direction. "Modern and clean" = nothing. Requester's own words go under Requester's constraints when they rule something out; else dropped on record.
- **Constraints bind.** Outlive direction: re-dealing direction keeps them. Removing one = requester's call, never agent's.
- **Record the rejected directions.** Two lines each. Stops choice re-litigated at screen four — same reason repo keeps ADRs.
- **Shared before platform.** Anything shareable goes in shared section. Value differing per platform = decision needing written reason.
- **The Figma link belongs here**, added after first hand-off, so design + render stay tied.