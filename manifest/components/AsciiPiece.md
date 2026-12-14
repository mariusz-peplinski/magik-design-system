<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/AsciiPiece/AsciiPiece.tsx or its stories. -->
# AsciiPiece

Your own animated ASCII piece: a pure frame(t), frame 0 in the markup, run on Magik's clock (≤12 fps).

`import { AsciiPiece } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-asciipiece`

A piece of your own: ASCII of the product's own subject (runs leaving trails, a write head moving over a log, a signal settling), drawn by a pure `frame(t)` and animated on js/magik.js's clock.

## Use when

- The page has a subject of its own to draw, where another system would use an illustration or a loading shimmer.

## Avoid when

- A ready-made piece fits: AsciiTrace, AsciiField, CharacterBar, Sparkline, Spinner.

## Alternatives

- **AsciiArt**: the same art without motion.
- useAsciiAnimation: animate markup of your own (a single `pre`, a sized field).

## Rules

- MUST: Keep `frame` pure: a function of `t` only, no DOM access, randomness only from a seed.
- MUST: Give the piece a new `key` when its subject or size changes: frame 0 is read once, at mount.
- MUST: Draw only with glyphs Source Code Pro or Magik Glyphs contain, in the three greys and at most one accent.
- MUST NOT: Run faster than 12 fps or reach for requestAnimationFrame: `fps` is clamped to 1–12.
- SHOULD: Change little per frame: aim for a mean under 5% of cells (`useAsciiAnimation(...).stats().mean`).
- SHOULD: Make the loop long (20 s or more) or invisible.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| frame (required) | `AsciiFrameFunction` |  | The piece: a pure function of the time `t` in seconds that returns one string per layer (lines joined with `\n`). |
| tones | `readonly AsciiPieceTone[]` | `['far', 'mid', 'near']` | The tone of each layer, in the order `frame` returns them. |
| fps | `number` |  | Frames per second, 1–12 (js/magik.js clamps it); the script's default is 8. |
| paused | `boolean` | `false` | Hold the piece on its current frame (`data-mg-paused`); time resumes where it stopped. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Swell

Own piece (pure frame(t), two tones) in a captioned plate.

```tsx
const Swell = () => <AsciiFigure plate caption="Swell">
  <AsciiPiece frame={swell} tones={['far', 'mid']} fps={8} />
</AsciiFigure>;
```

### With Hook

useAsciiAnimation on markup of your own (one pre).

```tsx
const WithHook = function WriteHead() {
  // a one-layer piece: a write head moving over a line, one cell per frame
  const frame = (t: number) => {
    const x = Math.floor(t * 4) % 40;
    return `${'·'.repeat(x)}▌${' '.repeat(39 - x)}`;
  };
  const animation = useAsciiAnimation<HTMLPreElement>(frame, { fps: 4 });
  return <AsciiArt ref={animation.ref}>{frame(0)}</AsciiArt>;
};
```

## More stories

- Paused: Held on its frame (`paused`). (variant, no snippet)
- Survives Rerender: Contract test: one clock, survives re-renders, pauses, restarts on fps, stops on unmount. (variant, no snippet)
- Stats: Contract test: stats() reports the change per frame (under 5%). (variant, no snippet)

## Classes

Renders `mg-ascii`, `mg-ascii--plate`, `mg-ascii__art`, `mg-ascii__cap`, `mg-ascii__far`, `mg-ascii__layers`, `mg-ascii__mid`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#your-own-piece
- docs/ascii.md#your-own-piece
- docs/ascii.md#motion
