<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Spinner/Spinner.tsx or its stories. -->
# Spinner

Decorative (aria-hidden) ASCII activity mark: braille sand by default, at most 12 fps.

`import { Spinner } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-spinner`

A one-character ASCII spinner that js/magik.js animates.

## Use when

- Work of unknown length is in progress (loading, running).

## Avoid when

- Decoration: motion never loops for decoration (only ASCII fields do); a spinner marks work in progress.

## Alternatives

- **CharacterBar**: when the share done is known, as a line of squares next to its number.
- **Progress**: when the share done is known, as a progress line with a label and a value.
- **Status**: the running state of a run or task (`tone="run"`), glyph + word in one outline; it draws this spinner itself.

## Rules

- MUST: Use only glyphs Source Code Pro contains, braille or the bar squares `▪▫` in `frames`; no emoji, no shades `░▒▓`.
- MUST NOT: Run a spinner faster than 12 fps: an `interval` under 84 ms is raised to 84.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| preset | `string\|SpinnerPreset` | `'sand'` | Which animation to play: `'sand'` (the default, a braille sand fill at 12 fps), `'braille'`, `'line'`, `'arrows'`, `'letters'`, `'eq'` (three cells) or `'dots'` (three cells). |
| frames | `string` |  | Frames of your own, one character per frame (`"◐◓◑◒"`), instead of a preset. |
| interval | `number` |  | Milliseconds per frame. |
| paused | `boolean` | `false` | Hold the spinner on its current frame (`data-mg-paused`). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Default activity mark (sand preset) next to a word that says what is running.

```tsx
const Default = () => <span>
  <Spinner /> Loading
</span>;
```

### Preset

A named built-in preset instead of the default sand (here `braille`).

```tsx
const Preset = () => <span>
  <Spinner preset="braille" /> Loading
</span>;
```

### Paused

Held on its frame while the work it stands for is paused.

```tsx
const Paused = () => <span>
  <Spinner paused /> Loading
</span>;
```

## More stories

- Custom Frames: Own frames (one glyph each) when no preset fits. (variant, no snippet)
- Line: The `line` preset: `| / - \`. (variant, no snippet)
- Arrows: The `arrows` preset. (variant, no snippet)
- Letters: The `letters` preset. (variant, no snippet)
- Eq: The three-cell `eq` preset. (variant, no snippet)
- Dots: The three-cell `dots` preset. (variant, no snippet)
- Survives Rerender: Contract test: survives re-renders and StrictMode; a new preset mounts a fresh element. (variant, no snippet)

## Classes

Renders `mg-spinner`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#spinner
- docs/ascii.md
- docs/guidelines.md#motion
