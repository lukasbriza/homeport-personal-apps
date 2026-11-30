# Phase 2 + 4 — authoring HTML that imports cleanly into Figma

Importer rebuilds flex rows/columns as **native Auto Layout**, converts fills, linear + radial gradients, borders, corner radii, shadows, blur. Anything unmappable → flat frame at absolute offset. Not style preferences: each rule = difference between layer tree designer can edit and one they'd rather rebuild by hand.

Author for import from first line. Retrofitting built page slower than writing it right once.

## Hard rules

| Rule | Why |
|---|---|
| Layout `flex` or `grid` only | flex → Auto Layout; `position: absolute` → pinned frame, no layout behaviour |
| One wrapper element per visual group | redundant nesting collapses into unnamed single-child frames |
| Padding + gap carry spacing, never margins on children | Auto Layout has padding + gap; no per-child margin |
| No `transform` for layout | import reads computed geometry, translated node lands at untranslated slot |
| Every token referenced as CSS custom property | property name matched to Figma variable later |
| Fixed widths only where design genuinely fixed | else frame hard-codes viewport it rendered at |
| One screen per file, desktop-first at 1440, responsive down | import captures rendered width, only 1440 reaches Figma |

## What Figma cannot hold

Render + import these → flattened raster or nothing. Design depends on one → redesign that part.

- `backdrop-filter`, and glass effects built from it
- non-trivial `clip-path`, `mask-image`
- content generated in `::before` / `::after`
- CSS filters beyond `blur` and `drop-shadow`
- `mix-blend-mode` on text
- SVG filters, `foreignObject`
- anything whose look depends on `:hover`, `:focus` or media query at import time

State variants: render each state as own element in document, label it. Hover state existing only in CSS dies in import.

## Fonts

Font missing from Figma account → silently substituted, destroys metrics → every width in layout.

- Prefer fonts available in Figma: Google Fonts catalogue present by default.
- Self-hosted or licensed font: install locally, use Figma desktop app.
- Record exact family, weights, fallback stack in `design/DESIGN.md` (repo root).
- Set `line-height` and `letter-spacing` explicitly on every text token. Browser defaults relative; Figma stores absolute.

## Responsive, and what reaches Figma

Screen file responsive. Import not.

- Author desktop-first at 1440. That width becomes Figma frames.
- Narrower layouts real, must work, but reviewed as **screenshots in the report** — inspector renders 1440, 768, 390 — not as Figma frames.
- Set browser window to 1440 before import. Other width silently produces design nobody approved.
- Narrow layout needing own design, not reflow → separate screen: own file, own brief entry, own pipeline pass.

Deliberate trade. Starter plan: file holds 3 pages, so three frames per screen stops scaling at second screen — responsive truth lives in HTML anyway.

## Native screens

Native `<ui>` goes through same pipeline, but its HTML = **drawing surface**: exists to produce correct Figma frames, not to be implemented. Four consequences.

**1. Every native screen file opens with this banner.** Without it, future agent reads file as implementation input, ports CSS React Native lacks.

```html
<!--
  DRAWING SURFACE — NOT IMPLEMENTATION INPUT.
  This file exists only to produce Figma frames for a React Native screen.
  Do not port it. The implementation reads design/DESIGN.md, the tokens package
  and the Figma file. React Native has no CSS, no grid and no hover.
-->
```

**2. Authored at fixed 390.** No media queries, no responsive reflow. One width, one frame.

**3. Stay inside what native can express**, so frames honest about real screen:

| Avoid | Because |
|---|---|
| CSS grid | React Native flex only |
| `:hover`, `:focus-visible` as design states | no hover on touch screen |
| anything under 44 × 44 touch target | not reliably tappable |
| text relying on web font stack fallback | native loads fonts via `expo-font` |
| scroll-linked effects | entirely different mechanism on native |

Render state variants as separate elements, like web — pressed instead of hover.

**4. Gate reads differently.** Contrast, hierarchy, slop findings apply, must fix. Findings about *code* — semantic HTML, markup structure, class naming — noise on drawing surface. Record which dismissed + why, in report.

## Component inventory

Vocabulary lives in two files, split like tokens: shared meaning, per-platform realisation. Read both before markup; append to both after.

**`design/components.md`** — repo-wide, platform-free. What component *is*:

```markdown
## Metric card

- Role: one number plus its label and trend, in a row of peers
- Used on: web dashboard, web account detail, native home
- Tokens: colour `bg.surface`, radius `md`, the display type role
- States: default, loading, no-data
```

No markup, no pixel values, no platform words. Entry can't be written without naming platform → two components, not one.

**`<ui>/design/components.md`** — how this platform realises each shared entry:

```markdown
## Metric card

- Shared entry: design/components.md#metric-card
- Markup: `<article data-layer="Metric card">` with label, value, delta
- Tokens used: --color-bg-surface, --space-4, --radius-md, --font-size-display
- Platform notes: delta hidden under 480; on native the row wraps to two columns
```

Three rules that make them worth maintaining:

- Component on two screens of **same platform**: identical markup + identical tokens on both. Variant = state on existing entry, not new component.
- Component on two **platforms**: shares role, states, colour tokens. Markup + scales differ — whole reason for split.
- Every shared entry becomes Figma component in step 5 of hand-off. Unkept inventory = why imported file ends up as hundred unrelated frames.

## Layer naming

Layer names come from element, so name in markup. `data-layer` attribute = clearest signal; semantic tag + single class = fallback.

```html
<section data-layer="Dashboard / Summary" class="summary">
  <article data-layer="Metric card" class="metric">
    <p data-layer="Label" class="metric__label">Výdaje</p>
    <p data-layer="Value" class="metric__value">38 420 Kč</p>
  </article>
</section>
```

Name by role, not appearance: `Metric card`, not `White box`. Repeated instances share one name — makes component promotion in step 4 obvious.

## Handoff procedure

In this order. Variables before layers: layer binds only to existing variable.

1. **Tokens → variables.** `references/tokens-contract.md`. One-off per project, repeat only when tokens change.
2. **Screens → layers.** Set browser window to 1440. Open html2figma plugin in Figma **draft** file, drop
   `<ui>/design/screens/<name>.html`. Plugin also accepts pasted HTML + CSS, and `.zip` of saved page folder when images referenced relatively.
3. **Verify the import** before touching anything: frames Auto Layout, text editable text nodes, no unexpected raster images, fonts not substituted. Any fail → fix HTML, re-import. Don't repair in Figma.
4. **Promote** each repeated node to component, bind colour, radius, spacing to step 1 variables.
5. **Promote** each entry in `design/components.md` to Figma component, bind colour, radius, spacing to step 1 variables. Two platforms → shared entry becomes one component per platform — same name, platform suffix — since markup differs.
6. **Rename** anything markup didn't name well enough.
7. **Record the file's link** in `design/DESIGN.md`, so design + render stay tied.

Re-importing changed screen creates new frame; name it `<name> vN`, don't import over old one. Figma-side edits don't survive re-import — fix HTML instead.

## Starter-plan constraints

| Constraint | Consequence |
|---|---|
| 3 team files, 3 pages each; drafts unlimited | work in draft; one file holds whole system |
| No published libraries | components file-local — don't split system across files |
| One mode per variable collection | light + dark = two collections, not two modes |
| No Dev Mode | Figma-to-code direction unavailable; HTML stays master |
| Version history trimmed after a month | `design/` must be committed; Figma not archive |
| 3 pages per file | one page system, one screens, one spare |