# Component audit and visual QA — December 2026

A pass over every component in `src/components/{ui,anvil,agent}` (169 files, 165 component pages, 998 stories)
on 2026-12-22. What was checked, what was fixed in this PR, and what is left (Figma flags and follow-ups).

## Method

1. **Static scan** of every component file:
   - utilities that generate no CSS;
   - arbitrary values and inline styles;
   - off-grid spacing and px literals;
   - hex and raw colour functions;
   - shadows and radii used;
   - type styles used;
   - raw `<button>` / `<input>` / `<textarea>` in compositions.
2. **Keyboard focus sweep**: every story was tabbed through in Chromium. For each focused element the
   script compared its look (outline, box-shadow, background, border) focused against blurred.
3. **Screenshots** of each component's Default story and its main grid story, in light and in dark (330 + 165).
   Each was reviewed for padding, alignment, clipping, double borders, elevation and dark-mode contrast. Every
   finding was then checked in the code before it was fixed.

## Result in short

- **Tokens:**
  - No hex or raw colour in any component.
  - Every utility resolves to a token.
  - Arbitrary values are limited to token references (`gap-(--space-lg)`, `z-(--z-modal)`, Radix sizing
    variables), transition property lists, Map View's illustrative percentages and shadcn's own Sidebar offsets.
  - Off-grid steps (`py-2.75`, `size-3.25`, `p-1.75`) match Figma's 1.5px strokes and 13px icons.
- **Composition:** compositions reuse Button, Badge, Item, Card, Chip, Icon Tile, Alert and the shell parts.
  Raw elements are either inside their own atom (Chip's remove button, Citation Chip) or rendered `asChild`
  through Item or Card. The one exception is Prompt Input (see Follow-ups).
- **Focus:** one element had no visible focus: the toast. Every other flagged element was a Radix focus
  guard, a tab list handing focus to its tab, or Input OTP's hidden input, whose slot shows the ring.

## Fixed in this PR

| Component | Problem | Fix |
| --- | --- | --- |
| Checkbox | Check / minus glyph near-black on the blue fill in dark (`--foreground-inverse` is `--neutral-10` there), about 2.5:1 | `text-primary-foreground`, like Radio |
| Code Block | `terminal` / `terminal-error` rendered as white blocks in dark (`--background-inverse` flips) | the block scopes `.light`, so a terminal stays dark in both themes |
| Toast | No keyboard focus ring: Sonner's unlayered `[data-sonner-toast]:focus-visible` box-shadow beat the layered utility | `focus-visible:focus-ring!` |
| Pulse Dot, Avatar (agent), Icon (`tone="agent"`) | `--agent` (purple-50) is about 2.6:1 on dark surfaces | `dark:…-agent-medium`, as Icon Tile already did |
| Availability Calendar | The today outline (`--info`, blue-50) was nearly invisible in dark | `dark:border-info-medium` |
| Alert `shape="full-bleed"` | A doubled line where it meets a shell header or footer (Change Review, Parallel Agents, Run Limits, …) | drops its top / bottom stroke next to `shell-header` / `shell-footer` |
| Criteria Matrix | A second rounded, bordered table inside the card, overlapping the legend | `Table variant="flush"` |
| Comparison Table | The choose row's divider missed the label column | the row header gets the same `border-t` |
| Quantity Selector | 2px divider under the header (header border + first row border) | `first:border-t-0` |
| Survey | Question legend 6–8px under the header divider (a `<legend>` ignores the fieldset's padding-top); square bottom corners | margin instead of padding, legend gap, `overflow-hidden` |
| Model and Tools Picker | Model and Tools sections 8px apart at the left edge | `CommandList` `p-0` |
| Parallel Agents | Progress bars ended at different points per lane (the counts column sized to its text) | fixed `w-36` counts column |
| Agent Inbox | Tab rule stopped short of the column; the needs-you action touched the selected row | `TabsList w-full`; `pt-1` |
| Message Scroller | Bottom fade dimmed the newest line even at the end | fade only while `data-scrollable` includes `end` |
| Link (`inverse`) | Focus ring gap painted in `--background` on the inverse surface | `ring-offset-background-inverse` |
| Launcher | Preview card floated with `shadow/md` | `shadow-elevation-raised` (floating surfaces use elevation) |
| Element Spotlight | `py-[3px]` on a fixed-height Badge | removed |
| Breadcrumb, Sidebar stories | Hand-drawn agent tiles (low contrast in dark) and a hand-drawn pulse dot; status indicators of different widths | Icon Tile, Pulse Dot, one 16px indicator slot |

## Figma flags (tokens come only from Figma: not changed in code)

- **`--background-disabled` in dark is `--neutral-40` (#737373)**, and `--foreground-disabled` is `--neutral-30`.
  - Disabled Input, Textarea, Select, Combobox, Input Group, and unchecked disabled Checkbox and Radio render as
    light-grey slabs in dark. The text on them is darker than the surface, about 1.9:1.
  - Suggest about `--neutral-20` for the surface and `--neutral-50` for the text. Re-pull the tokens after.
- **Placeholder in dark** (`--foreground-disabled`, `--neutral-30`) is about 2.1:1 on `--background`.
- **Checkbox glyph**: Figma draws it in `--foreground-inverse`, which only works in light. Code uses
  `--primary-foreground`.
- **Code Block terminal in dark**: Figma has no dark frame. Code keeps the block dark (light tokens scoped).
- **Price `sale`**: `--danger-strong` reads close to the default foreground; only the Badge signals the sale.

## Follow-ups (not in this PR)

- **Prompt Input** says it is built on Input Group, but it draws its own container and a raw `<textarea>`.
  Move it onto `InputGroup` / `InputGroupTextarea`. This is a bigger change to the composer, so it gets its own PR.
- **Story layout:**
  - Fixed-width grids clip at 960px: Code Block › Variants, Image Generation Card › Statuses, Widget Media ›
    Statuses, Accordion › Item States.
  - Shell › Default uses an inset ring that the bar backgrounds cover.
  - Label › States uses a native checkbox.
- **Polish:**
  - Guardrail Notice actions are centred while the message is top-aligned.
  - Starter Prompt Card's hover colour matches its Icon Tile.
  - Media Gallery's "+11" overlay sits over the placeholder icon.
  - Offer Carousel's third slide is cut without a deliberate peek.
  - Parallel Agents' waiting lane hides the Progress track (`bg-muted` on `bg-muted`).
  - Widget Table's `max-w-160` inside Artifact Panel.
