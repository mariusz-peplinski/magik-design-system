<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Count/Count.tsx or its stories. -->
# Count

Small framed number next to a tab, nav or sidebar item; `plain` without the frame.

`import { Count } from 'magik-design-system/react';` · group: Status · Storybook id: `components-count`

A count: a small framed number in Mono that sits next to a tab or a nav item ("All 6", "Inbox 3").

## Use when

- A tab, nav item or sidebar link shows how many items it holds or how many are new.

## Alternatives

- **Tag**: a category, not a number.
- **Status**: the state of a run or task.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| plain | `boolean` | `false` | Without the frame: a bare muted number, for a quiet count after a label. |
| hiddenLabel | `string` |  | Words after the number that only screen readers hear (`mg-sr`), so "3" in a nav item is read as "3 new". |
| children | `ReactNode` |  | The number, in Mono. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Framed number next to a tab or nav item.

```tsx
const Default = () => <Count>6</Count>;
```

### Plain

Bare muted number (`plain`) for a quiet count.

```tsx
const Plain = () => <Count plain>12</Count>;
```

### With Hidden Label

Count with words for screen readers only (`hiddenLabel`): heard as "3 new".

```tsx
const WithHiddenLabel = () => <Count hiddenLabel="new">3</Count>;
```

## Classes

Renders `mg-count`, `mg-count--plain`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#tags-and-counts
