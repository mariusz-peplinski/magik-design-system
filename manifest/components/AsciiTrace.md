<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/AsciiTrace/AsciiTrace.tsx or its stories. -->
# AsciiTrace

Decorative ASCII ridge (footer signature), drawn by js/magik.js to its width; `live` drifts at 6 fps.

`import { AsciiTrace } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-asciitrace`

A trace: a noisy ridge drawn in the ASCII ramp, the footer signature of a site or a quiet echo of uptime.

## Use when

- A site needs a quiet signature mark: a footer, the end of an article, an uptime echo.

## Avoid when

- The screen is a working app view: apps get marks and micro-texture, not decorative pieces.

## Alternatives

- **AsciiField**: a large living texture for a hero, one per page.
- **AsciiPiece**: a piece of your own subject, animated by js/magik.js.

## Rules

- MUST: Load js/magik.js (`import 'magik-design-system'`): it draws the trace; without it only a `columns` first frame is there.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| live | `boolean` | `false` | Let the ridge drift slowly, at 6 fps (`data-mg-live`). |
| peak | `number` |  | Where the ridge peaks, 0 (start) to 1 (end) (`data-mg-peak`). |
| rows | `number` |  | Height in rows (`data-mg-rows`). |
| seed | `number` |  | Seed of the noise (`data-mg-seed`): the same seed draws the same ridge at the same width. |
| columns | `number` |  | Fix the width in characters and put the first frame in the markup, so the trace is there on the server, without the script and under reduced motion. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Static ridge as wide as its box (footer signature).

```tsx
const Default = () => <AsciiTrace />;
```

### Live

Drifting ridge (6 fps), peak and height set.

```tsx
const Live = () => <AsciiTrace live peak={0.3} rows={3} />;
```

### First Frame In Markup

First frame in the markup at a fixed width, for pages that must work without the script.

```tsx
const FirstFrameInMarkup = () => <AsciiTrace columns={50} />;
```

## More stories

- Matches Script: Contract test: the component's first frame equals the script's. (variant, no snippet)
- Survives Rerender: Contract test: the live trace keeps drifting through re-renders; a new setting remounts. (variant, no snippet)

## Classes

Renders `mg-ascii__art`, `mg-ascii__far`, `mg-ascii__mid`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#trace
- docs/ascii.md#frame-0-in-the-markup
