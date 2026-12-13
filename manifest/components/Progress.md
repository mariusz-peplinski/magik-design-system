<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Progress/Progress.tsx or its stories. -->
# Progress

4px progress line with a label and a Mono value; `tone` warn/danger near a limit; no value = indeterminate.

`import { Progress } from 'magik-design-system/react';` · group: Status · Storybook id: `components-progress`

A progress line: a label and a value in Mono above a 4px track (`role="progressbar"`) whose fill shows the share done.

## Use when

- Showing how far known work has got (a migration at 64%) or how full a resource is (disk, rate limit).
- Work whose length is unknown but which should show as a bar: leave `value` out.

## Alternatives

- **Spinner**: activity of unknown length, as one character next to a word.
- **CharacterBar**: a textual bar of characters, for ASCII-styled panels and segments.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | What is measured ("Migration", "Disk"): the visible label and the progress bar's accessible name. |
| value | `number` |  | How far it is, from 0 to `max`. |
| max | `number` | `100` | The value of a full bar. |
| tone | `'neutral'\|'warn'\|'danger'` | `'neutral'` | Colour of the fill: `warn` near a limit (a rate limit at 82%), `danger` at or over it (a disk at 96%). |
| valueText | `ReactNode` |  | The value as shown at the end of the head, in Mono. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Known work at 64%: label, value in Mono, neutral fill.

```tsx
const Default = () => <Progress label="Migration" value={64} />;
```

### Indeterminate

Unknown amount: no `value`, an indeterminate fill and `…`.

```tsx
const Indeterminate = () => <Progress label="Loading log" />;
```

### Danger

At a limit (`tone="danger"`); `warn` while it comes close.

```tsx
const Danger = () => <Progress label="Disk" value={96} tone="danger" />;
```

## More stories

- Warning: Near a limit (`tone="warn"`). (variant, no snippet)
- Counted: Counted work (`max`, `valueText`): "32 of 50". (variant, no snippet)
- Follows Value: Contract test: value text, `aria-valuenow` and the fill follow `value`. (variant, no snippet)

## Classes

Renders `mg-progress`, `mg-progress--danger`, `mg-progress--indeterminate`, `mg-progress--warn`, `mg-progress__fill`, `mg-progress__head`, `mg-progress__track`, `mg-progress__value`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#progress
