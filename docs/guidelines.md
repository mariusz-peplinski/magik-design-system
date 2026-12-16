# Guidelines

Three tiers. **Fixed** rules are the brand: break one and the result is no longer Magik. **Adjustable** rules have a stated range: stay inside it and you need no permission. **Forbidden** lists the things that look tempting and are always wrong here.

When a rule and a product need collide, the order of authority is: accessibility, then Fixed, then the product need, then Adjustable defaults.

## Fixed

### Colour
- **Monochrome first.** A screen is greys plus, at most, one accent moment and a few status marks.
- **Accent `#ff0066` means "look here".** Focus ring, current item, selection, the `^` mark, one highlight per view. It is never a status and never the fill of the primary button.
- **Primary action is inverse ink** (`--mg-ink` background, `--mg-bg` text). One primary action per view.
- **Text on accent is dark** (`--mg-on-accent`). White on `#ff0066` fails contrast.
- **Status uses the extended palette** (`--mg-ok`, `--mg-warn`, `--mg-danger`, `--mg-info`), always as glyph + word, never colour alone.
- **Danger is palette red, outlined.** A destructive button is an outline with a `×` and a verb. It is never filled and never accent.
- **Extended colours are for data and status only**: tags, status labels, charts, syntax. Never for chrome, backgrounds of sections, or decoration.
- **All colour comes from tokens.** No literal hex in product CSS.

### Tokens
- **Colour always through tokens; spacing through tokens where a step exists.** The steps are `--mg-space-1…9` (4 to 128px) and the fine steps the components use, `--mg-space-fine-6`, `-10`, `-14`, `-18`, `-20`, `-22`, `-28`. A value between steps (a 1px nudge, an optical offset) may stay literal.
- **Change density on the tokens, on your root.** A product may re-declare density and spacing tokens (`--mg-row`, `--mg-control-*`, `--mg-section`, `--mg-rail`, `--mg-measure`) on its root element, within the Adjustable ranges below. Never colour tokens. The one place colour tokens are re-declared is the system's own print block in `base.css`: every theme prints black on white.

### Depth
- Depth is **surface tone plus a 1px line**. `bg` → `surface` → `surface-2`, each step one layer up.
- No shadows, gradients, blur, glow or translucency (the dialog scrim is the single exception).

### Type
- **IBM Plex Sans speaks, Source Code Pro measures.** Mono is for IDs, numbers, times, shortcuts, code, token names and ASCII. Labels, buttons, headings and prose are Sans. The only other bundled face is the ornament (see Adjustable): one decorative heading on a site, nothing else.
- Use the type scale tokens. Set a step with `Text`, or in CSS with `font: var(--mg-type-title)` plus its letter-spacing. Size and line height always travel together: a `.mg-text-*` class or a `--mg-type-*` token carries both. Headings are light or regular weight with tight tracking; emphasis comes from size and space, not from bold.
- Tabular numerals wherever numbers align in a column, and in a readout. A readout is the one measured value that is the main thing in its place (a count, a duration, a rate): `Text variant="readout"`, Mono at the title size. Several facts stay a `KeyValueList`.

### Shape
- Controls `3px`, panels/windows/dialogs `4px` (small marks `2px`). Nothing rounder. No pills, no circles (the radio is a diamond, the switch is a rectangle).
- Lines are 1px. Focus ring is 2px accent with 2px offset.

### Marks
- **`^`** in accent is the brand mark and the "current" marker. Use it for: the wordmark, the current nav item, section kickers, row hover, list bullets. Nowhere else.
- A site with its own logo keeps its logo. There `^` is only the "current" marker, not a second wordmark.
- **Section rule** `──┤ LABEL ├──` separates page sections. One per section, label in Sans.
- **Registration `+`** marks sit on the corners of at most one or two framed objects per view.

### ASCII
- ASCII is drawn in Mono, from glyphs the bundled font actually contains (see [ascii.md](ascii.md)).
- Decorative ASCII is `aria-hidden`. ASCII that carries data has a text alternative.
- Animated ASCII has a static first frame, pauses off-screen and stops under `prefers-reduced-motion`.

### Motion
- 140–240 ms, `--mg-ease`, explicit properties only.
- Motion explains a state change (selection moved, panel opened, row became current). It never loops for decoration, except ASCII fields.
- Everything is disabled under `prefers-reduced-motion`.

### Accessibility
- Text contrast ≥ 4.5:1 on the surface it sits on, in every theme. Run `node scripts/contrast.mjs` after touching tokens.
- Every interactive element has a visible focus state and works from the keyboard.
- Theme is set with `data-theme`, never with `prefers-color-scheme` alone.

## Adjustable

| What | Default | Range | Notes |
|---|---|---|---|
| Grey temperature | cool | cool or warm (`data-mg-temp="warm"`) | One temperature per product. |
| Theme | dark | dark or light | Ship both when you can; dark is the reference. |
| Density | 44px rows, 34px controls (28px small) | rows 36–48px, controls 28–36px (24px only inside chips and dense rows) | Tools go denser, sites go looser. Re-declare `--mg-row` and `--mg-control-*` on your root, not sizes on individual components. |
| Page whitespace | 136px between sections (`--mg-section`) | 72–160px | Sites only. A dense personal site: `.site { --mg-section: 88px; }` |
| Sidebar width | 216px (`--mg-rail`) | 200–280px | One width per product. Only `.mg-window` reads it; an app with its own shell uses `var(--mg-rail)` for its sidebar column. |
| Line length | 680px (`--mg-measure`), 760px under `.mg-reading` | 560–840px | Prose and documents. `.mg-reading` also sets running text to 16/27. |
| Display size | `--mg-text-display` | up to `--mg-text-hero` (exactly 1.5×, `.mg-text-hero`) for one statement on a site's first screen | Weight stays 300–400. Hero: a few short words, once per page. |
| Accent shades | `--mg-accent` | any step of `--mg-accent-100…900` | For hover/pressed, soft backgrounds and charts. Same hue only. |
| Accent frequency | one moment per view | zero to three | A site hero may use it a little more; an app screen should sit near one. |
| ASCII amount | marks + one figure | from "marks only" to "living field behind the hero" | Tools: marks, bars, sparklines, spinners. Sites: fields and plates are welcome. |
| ASCII ramp | `` .:-=+*#%@`` | any ramp from covered glyphs | Keep one ramp per product. |
| Extended palette | Baba (warm) | fixed set, but you choose which 2–4 colours a product uses | Fewer is better. |
| Display face | IBM Plex Sans | a serif display face for long-form editorial sites | Only for headings and pull quotes; UI stays Plex Sans. Ask first if unsure. |
| Ornament face | none | `.mg-text-ornament` (Old English Gothic Pixel PL, bundled) for one heading per page | Sites and documents only: a masthead, a chapter opening, a 404. A few short words in mixed case, at 40, 60 or 80px and nothing in between; no tracking, bold or italic. Never interface, labels, buttons or running text. The font has ASCII, Polish letters, dashes, the ellipsis and Polish quotes; no other language. |
| Layout | — | free | Grids, asymmetry, split panes, long documents: all fine while Fixed rules hold. |
| New components | — | free | Build from tokens and existing parts; follow the naming in [components.md](components.md). |

## Forbidden

- Accent-filled primary buttons, accent as success/error, accent body text on large areas.
- Shadows, gradients, glassmorphism, blur, glow, neon.
- Pills, fully round avatars-as-decoration, radius above 4px.
- Bento grids, icon-title-blurb feature cards, stat-banner rows, logo strips, pill badges above headings.
- Mono for prose, labels or buttons "because it looks technical".
- The ornament face anywhere but one heading: in app chrome, in body text, in several headings of one page, at sizes off its 20px grid, or in capitals only.
- Emoji or icon fonts as decoration. Glyphs come from the Mono font or are drawn in CSS.
- More than one primary button per view; more than one accent-coloured element competing for attention.
- Colour as the only carrier of meaning.
- `transition: all`, bouncy springs, hover-scale on cards, parallax, scroll-jacking, looping decorative animation.
- Hard-coded hex values, ad-hoc greys, a second accent colour, tinted greys outside the two temperatures.
- `prefers-color-scheme` as the only theme switch.

## Bending it without breaking it

When a product should feel less like the reference and more like itself, move along these axes and leave everything in Fixed alone:

1. **Temperature**: cool (default) or warm.
2. **Density**: tighten for tools, loosen for reading.
3. **ASCII role**: none but the marks, measured micro-texture, or a full living field.
4. **Layout and rhythm**: where the layers sit, how asymmetric the page is, how long the lines are.
5. **Which extended colours appear**, and how rarely.
6. **Display voice**: larger and lighter headings, (editorial sites only) a serif display face, or one heading in the pixel blackletter ornament face.

If a change is not on this list and not in the Adjustable table, it is a change to the system: propose it in the design-system repo instead of patching it into one product.
