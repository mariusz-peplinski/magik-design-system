# ASCII: marks, figures and animation

ASCII is Magik's ornament and its illustration style. This guide is for whoever builds a new ASCII piece, human or agent. The package ships a few ready ones (`data-mg-ascii`, bars, sparklines, spinner); anything beyond those you build yourself, following this page.

## When to use it

| Use | Good for | Where |
|---|---|---|
| **Marks** (`^`, `──┤ ├──`, `+`) | orientation, brand | everywhere |
| **Micro-texture** (bars `█▓▒░`, sparklines `▁▂▃▅▇`, dotted leaders, spinners) | showing a quantity or a state in one line | tables, detail panels, logs, status lines |
| **Plate** (a framed, captioned figure) | one idea per page that deserves a picture | article figures, empty states, dialogs, 404, footers |
| **Field** (a large living texture) | atmosphere, the first screen of a site | site hero, login/boot screen, section break |

Rules of thumb:
- **An app screen gets marks and micro-texture.** At most one plate (the empty state). No fields behind working UI: they compete with the data.
- **A site gets one field or one large plate per page**, usually in the hero, plus marks.
- **A site with its own logo keeps its logo.** The `^` then only marks what is current (the nav item, a kicker), never a second brand mark.
- **Use ASCII where another system would use an illustration, an icon set, a gradient or a loading shimmer.** If none of those would have been there, ASCII probably should not be either.
- **It should be about something.** The best pieces visualise the product's own subject: runs leaving trails, a write head moving over a log, a signal settling, a graph filling in. Generic "matrix rain" and random noise are the ASCII equivalent of a stock photo.
- **Never use it for information that has no text alternative.** A bar needs its number next to it.

## Vibe

Quiet instrument, not arcade. Think oscilloscope trace, bubble-chamber photograph, weather radar, plotter drawing, tide table. The piece should be legible as a still image and only slightly more alive when it moves.

- **Sparse beats dense.** Most cells are empty or a `.`. Dense regions are small and mean something.
- **Slow beats fast.** Drift, decay, settle. Things fade out through the ramp instead of disappearing.
- **Structured beats random.** Use fields with shape: flow, waves, trails, contours, interference, cellular growth. Seed the randomness so the first frame is always the same.
- **One idea per piece.** A trail and its head. A wave and its source. Not five effects layered.

## Glyphs

Draw only with glyphs **IBM Plex Mono contains**, otherwise the browser substitutes a fallback font and the grid breaks.

| Set | Glyphs |
|---|---|
| Density ramp (default) | `` .:-=+*#%@`` (space first) |
| Shades | `░ ▒ ▓ █` |
| Eighth blocks | `▁ ▂ ▃ ▄ ▅ ▆ ▇ █` |
| Box drawing | `─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ ╌` and the rest of U+2500–257F |
| Arrows and marks | `← ↑ → ↓ ✓ × » · … ^ + ~ / \ \| _` |

**Not in the font, do not use:** braille (`⠋⠙…`), `✕`, `‖`, `■ □ ◆ ◇ ▲ ●`, emoji. Check a new glyph before relying on it:

```sh
python -c "from fontTools.ttLib import TTFont; c=TTFont('fonts/IBMPlexMono-Regular.woff2').getBestCmap(); print([hex(ord(g)) for g in '░▒▓' if ord(g) not in c])"
```

Keep **one ramp per piece** and do not mix the character ramp with block shades in the same field.

## Colour

ASCII is grey. Use the neutral tokens as three tones and nothing else:

| Tone | Token | Use |
|---|---|---|
| far | `--mg-line-strong` | background texture, the bulk of the field |
| mid | `--mg-mute` | structure, trails |
| near | `--mg-ink-2` | the few brightest cells |

- **Accent: at most one glyph or one short run**, and it marks the subject (the head of a trail, the current sample, the `^`). A field with no accent at all is fine.
- **Extended colours only when the piece is a chart** and the colour is the same status colour used elsewhere on the screen.
- Never colour by position, never rainbow, never gradient across the field.
- Colour through the tone classes (or tokens), never literal values, so the piece follows dark/light and cool/warm without redrawing.

## Type and grid

- `font-family: var(--mg-font-mono)`, `line-height: 1` to `1.2`, `letter-spacing: 0`, `white-space: pre`, `font-variant-ligatures: none`.
- Size 11–14px. Large pieces can go down to 10px; never scale glyphs up into "pixel art".
- Plates and fields take their size from `--mg-ascii-size` / `--mg-ascii-leading`: md 12/14 by default, sm 10/12 with `.mg-ascii--sm`. Set the tokens (or the class) on the piece rather than a font size.
- A cell is roughly 0.6em wide and 1.2em tall: correct your maths for the 1:2 aspect or circles become ovals.
- Let the piece be cut off by its container (`overflow: hidden`) rather than reflowed. Compute columns and rows from the container size.

## Motion

- **Static first frame.** The piece must look finished before it moves. Render frame 0 immediately. The ready-made `data-mg-ascii` renderers draw in the browser, so without JavaScript they are empty: when a piece must be there without scripts (a site hero, a plate in an article), put frame 0 in the markup (see [Frame 0 in the markup](#frame-0-in-the-markup)).
- **6–12 fps** for fields, 8–10 fps for spinners. Never `requestAnimationFrame` at 60 fps for text.
- **Pause** when off-screen (`IntersectionObserver`), when the tab is hidden (`visibilitychange`), and stop entirely under `prefers-reduced-motion: reduce` (keep the static frame).
- **Change little per frame.** A good target is under 5% of cells. The eye should find the moving part, not a shimmering wall.
- **Ease through the ramp.** A cell brightens or decays one or two ramp steps per frame.
- **Loops are long or invisible.** Either the loop is 20 s or more, or the simulation never visibly repeats.
- **Interaction is optional and gentle**: the field may lean toward the pointer or ripple once on click. It never blocks input (`pointer-events: none` on decorative pieces).

## Building one

Keep it small and dependency-free.

```html
<figure class="mg-ascii mg-ascii--plate">
  <pre class="mg-ascii__art" aria-hidden="true"><span class="mg-ascii__far">…</span><span class="mg-ascii__mid">…</span><span class="mg-ascii__near">…</span></pre>
  <figcaption class="mg-ascii__cap">Fig. 1 — Every run leaves a trace</figcaption>
</figure>
```

Tone classes map to the three greys: `mg-ascii__far`, `mg-ascii__mid`, `mg-ascii__near`, plus `mg-ascii__accent` for the single accent glyph. For animation, stack one `<pre>` per tone and write each one's `textContent` once per frame.

```js
const RAMP = ' .:-=+*#%@';
function frame(t, cols, rows, sample) {          // sample(x, y, t) -> 0..1
  let out = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const v = sample(x / cols, y / rows * 0.5, t);   // 0.5: cell aspect
      out += RAMP[Math.min(RAMP.length - 1, (v * RAMP.length) | 0)];
    }
    out += '\n';
  }
  return out;
}
```

### Frame 0 in the markup

Write the first frame into the HTML, as a server, a build step or by hand. The renderers keep markup that is already there as frame 0: a plate or trace until the container no longer fits its column count, a field until its first animation tick (so under reduced motion it stays). With a fixed `data-mg-seed` a renderer draws the same frame at the same width every time, so the easiest source is the renderer itself. Open the page at the width the piece will have, then copy what it drew:

```js
copy(document.querySelector('#hero-field').innerHTML)   // browser devtools console
```

Paste it inside the element. A plate or trace is one `<pre class="mg-ascii__art">` with tone spans; a field is three, one per tone:

```html
<div class="mg-ascii mg-ascii--field" id="hero-field" data-mg-ascii="field" data-mg-seed="412" aria-hidden="true">
  <pre class="mg-ascii__art mg-ascii__far">  .  .:  ..</pre>
  <pre class="mg-ascii__art mg-ascii__mid">     -=  </pre>
  <pre class="mg-ascii__art mg-ascii__near">      #</pre>
</div>
```

Keep the frame as short as the piece allows (a trace is two lines, a plate six): it is page weight, and a field pre-rendered at 6 000 cells is up to 18 KB of text.

Checklist before shipping a piece:

1. Does it say something about the product, and would the page be worse without it?
2. Still frame looks finished. If the piece must survive without scripts, frame 0 is in the markup.
3. Only covered glyphs; one ramp.
4. Three grey tones from tokens; zero or one accent mark.
5. ≤ 12 fps, pauses off-screen and on hidden tab, stops under reduced motion.
6. Cell count capped (about 6 000 cells for a hero field, far fewer elsewhere); one `textContent` write per layer per frame; skip the write when the frame did not change.
7. Decorative: `aria-hidden="true"` and `pointer-events: none`. Informative: text alternative next to it.
8. Looks right in dark and light, cool and warm, and at 390px wide.

## Ready-made pieces

See [components.md](components.md) for markup: `mg-rule`, `mg-caret`, `mg-bar`, `mg-spark`, `mg-spinner`, `mg-kv` / `mg-leader` (dotted leaders), `mg-empty`, `mg-ascii` plates and the `data-mg-ascii` renderers. Start from those; write a custom piece only when the page has a subject of its own to draw.
