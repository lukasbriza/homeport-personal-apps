# Discovery — taking the brief like a designer

Run by `/design-brief` — see that command for steps. Main thread, before any design exists. Output = `design/DESIGN.md`'s Purpose and Requester's constraints, plus key questions for screens that matter — three inputs rest of pipeline cannot derive from repo.

Two rules govern whole conversation.

**Never ask what the repo already answers.** Contract gives entities, fields, enums, therefore screens. Asking "what will the app do" wastes requester attention, invites vaguer answer than schema already has. Open by *showing* what you know, ask them correct it.

**Every question must have a destination.** Purpose, constraint, key question, reference URL, or token decision. Answer lands nowhere → question not worth asking.

## Open by showing, not asking

Read contract, Prisma schema, decision records first. Then:

> From the contract I can see: accounts, categories, transactions, transfers, and a dashboard
> with monthly totals and a trend. That maps to six screens.
>
> Before I design anything: is that the app, or is something missing or not happening?

Correction here worth more than any answer to "what should it do".

## Round 1 — the five that matter

Ask together, numbered, accept short answers. Stop and design if answers already determine direction; no continuing out of completeness.

1. **Who opens this, and what are they about to do?**
   One or two sentences. "Me, on Sunday, checking whether I overspent" = complete answer.
   → Purpose.

2. **Which screen do you open most, and which would you show someone?**
   Offer derived list. Answer picks first screen to design, shows which screens are plumbing. → screen priority; also first `/design` target.

3. **When you open that screen, what are you trying to find out?**
   Top screen only, two max. Most important line in brief: one question per screen produces one visual hierarchy.
   → key question, marked as theirs.

4. **How often, where, and on what?**
   Daily on phone on sofa ≠ monthly at desk with two monitors.
   → density, touch targets, whether native platform in scope at all.

5. **What would make you close it and not come back?**
   Constraint harvester. Negatives far more informative than positives, arrive already checkable: "I don't want to scroll to see the month's total", "I don't want it to look like a bank app". → Requester's constraints.

## Round 2 — the look

Three routes, combination fine. Offer as lettered options so answer = one keystroke.

> **a)** Reference URLs — name two or three products whose interface you like. Best input.
> **b)** Pick a starting direction from the list below.
> **c)** Have three candidates dealt from your answers, and choose on a real screen.

If **b**, offer directions described by **properties, not moods** — mood word reintroduces exactly what pipeline rejects:

| | Properties |
|---|---|
| Data-first | dense rows, borders over shadows, tabular numerals, one accent colour, type does the work |
| Calm | generous spacing, few elements per view, large type, almost no colour |
| Editorial | strong type hierarchy, asymmetric layout, one large number per view, wide margins |
| Utility | compact controls, visible affordances, everything on one screen, no decoration |

Then one question with real cost behind it:

6. **Light or dark — which one?**
   Figma Starter plan: collection has one mode, so light and dark = two token sets, two designs. Say that. Both = legitimate answer; roughly doubles work.

## Round 3 — only when relevant

Skip any already settled by answers so far.

7. **Anything already fixed?** Existing logo, colour, or font committed to.
   One question avoids later redesign. → constraints.
8. **The awkward extremes.** Most accounts you'd have, transactions in heavy month, longest category name you'd actually type. → layout, truncation, table vs list.
9. **Anything that has to be visible without scrolling or clicking?**
   → hierarchy, plus checkable constraint.
10. **Anything about how you read screens?** Small text, glare, colour vision — ask once, plainly, accept "no". → constraints.
11. **What do you want out of this?** Figma file to show someone, design to implement from, or options to choose between. → Purpose; sets what "done" means.

## Conversation rules

- **Rounds, not a wall.** Five questions, then look, then only what still open. Eleven at once → eleven shallow answers.
- **Short answers are complete answers.** No pushing for detail design doesn't need.
- **Never ask for an adjective.** If one arrives anyway, ask what would make it wrong, record constraint behind it. "Premium" not constraint; "no stock photography, no gradients" is.
- **Reflect each answer back as its destination**, so misread caught in conversation, not in built screen.
- **One follow-up maximum per question.** Brief, not interrogation.
- **Do not design here.** No layouts, colours, component suggestions. Discovery drifting into design → direction nobody chose.

## Output

Write `design/DESIGN.md` with **only** these sections filled:

- `Purpose` — one line, from questions 1 and 11.
- `Requester's constraints` — from 5, 7, 9, 10, each phrased as what it rules out.
- `Figma`, `Token structure`, `Idea`, `Direction`, `Web`, `Native` — left as skeleton placeholders. **Phase 1 fills those and must not touch Purpose or the constraints.**

Record key questions where they belong: straight into `<ui>/design/brief.md` if exists, else in hand-off line below for `/design` to carry.

Then print exact next command, with reference URLs if given:

```
/design <their most-used screen> "<their key question>" https://<ref> https://<ref>
```

Close with one line: constraints binding, re-dealing direction keeps them, only requester can remove one.