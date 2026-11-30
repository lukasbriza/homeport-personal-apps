# Driving the pipeline

How requester's input reach design, what first run should look like. Pipeline itself in `SKILL.md`; this part depend on person, not repo.

## Saying what you want

`/design-brief` take brief by interview before anything designed. Five questions, then look, then whatever still open. Writes `design/DESIGN.md`'s Purpose and constraints. Run once per repo. Exists because composing Purpose, constraints and key question in one shot, unprompted, is hardest part of pipeline. `references/discovery.md` holds question set and rules for running it.

Skipping fine. Same three inputs can arrive as free text on `/design` line:

Either way, input lands in one of three places. `/design` echoes where each piece went, so misroute caught before anything built.

| Kind | Destination | Binding? |
|---|---|---|
| Purpose — what output for, who judges it | `design/DESIGN.md` → Purpose | shapes direction |
| Constraint — rules something out, checkable | `design/DESIGN.md` → Requester's constraints | **yes — violation = gate finding** |
| Content intent — what screen for | `<ui>/design/brief.md` → key question | overrides derived one |

```
/design dashboard "dark, dense, numbers lead. Portfolio piece — a recruiter will
  look at it. The key question is whether I can afford something this month."
```

Bare adjective is none of these. "Premium" rules nothing out. So `/design` asks one question — *what would make it wrong?* — and records constraint behind it, takes reference URL, or drops it on record. Only place no-adjectives rule bends. Bends into something checkable, not into mood.

Constraints outlive direction. Re-deal keeps them. Only requester removes one.

## Starting from nothing

First run different shape from rest. Getting it wrong expensive.

**Do not settle the direction on its own when you are building one screen.** Phase 1 runs inside first `/design <screen>` anyway — tokens must exist before markup. Splitting gives direction approved on paper, nothing to look at. Skill's own rule: direction judged against real screens.

Split worth it only when several screens follow immediately. Then bad direction costs all of them.

**Pick the hardest screen first.** Not login page — densest one: table, dashboard, screen with filters, long labels, negative number. Direction and token set from sparse screen won't survive dense one. Reverse only relaxation.

**The one-screen window is when a direction change is cheap.** One screen built: re-deal costs that screen. Four: costs repo. Spend moment deliberately. Look at gate's 1440 / 768 / 390 screenshots, decide if direction holds, only then build screen two.

**No reference URLs is a supported path**, not degraded one. Three candidates dealt from brief's facts by procedure in `references/directions.md`. References better raw material for axes. If two or three products in same domain worth looking at, now cheapest moment to supply them. After screens exist, adding one = direction revision with repo-wide blast radius.

Each later screen then just `/design <name>`: reads `design/DESIGN.md` and both `components.md` files, conforms to them, appends what it adds.