<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/SegmentedControl/SegmentedControl.tsx or its stories. -->
# SegmentedControl

A few short options in a frame (radios), one chosen; the script slides a box to the choice.

`import { SegmentedControl } from 'magik-design-system/react';` · group: Navigation · Storybook id: `components-segmentedcontrol`

A segmented control: radios in a frame, for choosing one of a few short options in place.

## Use when

- Switching a view, range or mode among a few short options that fit in one row: Day / Week / Month, List / Board.

## Avoid when

- The options switch between panels of content: use Tabs.

## Alternatives

- **Tabs**: switching between panels of content.
- **Radio** (in a Fieldset): options in a column, each with a longer label.

## Rules

- SHOULD: Use `size="xs"` in the composer's options row and in dense toolbars.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The group's accessible name (`aria-label` on the `role="radiogroup"` frame): what is chosen, such as "Range". |
| size | `'md'\|'sm'\|'xs'` | `'md'` | Height: `md` 34px, `sm` 28px, `xs` 24px (the composer's options row, dense toolbars). |
| value | `string` |  | The chosen segment's `value`, for a controlled group. |
| defaultValue | `string` |  | The segment chosen at first, for an uncontrolled group. |
| onValueChange | `(value: string) => void` |  | Called with the new value when a person chooses a segment (click, arrow keys). |
| name | `string` |  | The radios' `name`, for a form. |
| children | `ReactNode` |  | `Segment` elements. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Choose one of a few short options in place; a disabled option is struck through.

```tsx
const Default = () => <SegmentedControl label="Range" defaultValue="day">
  <Segment value="day">Day</Segment>
  <Segment value="week">Week</Segment>
  <Segment value="month">Month</Segment>
  <Segment value="year" disabled>
    Year
  </Segment>
</SegmentedControl>;
```

### Controlled

Controlled view switch (`value` + `onValueChange`), 28px.

```tsx
const Controlled = () => {
  const [view, setView] = useState('list');
  return (
    <SegmentedControl
      label="View"
      size="sm"
      value={view}
      onValueChange={setView}
    >
      <Segment value="list">List</Segment>
      <Segment value="board">Board</Segment>
    </SegmentedControl>
  );
};
```

### Extra Small

24px control for the composer's options row and dense toolbars.

```tsx
const ExtraSmall = () => <SegmentedControl
  label="Effort"
  size="xs"
  defaultValue="medium"
>
  <Segment value="low">Low</Segment>
  <Segment value="medium">Medium</Segment>
  <Segment value="high">High</Segment>
</SegmentedControl>;
```

## More stories

- Keyboard Navigation: Keyboard contract: arrows choose the next segment, skip disabled ones; the box follows. (variant, no snippet)
- Survives Rerender: Contract test: an outside value change moves the box; re-renders keep one box. (variant, no snippet)
- Refused Change: Contract test: a refused change leaves the radio and the box on the old value. (variant, no snippet)

## Segment

One option of a SegmentedControl (a radio in a label); `disabled` strikes it through.

`import { Segment } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| value (required) | `string` |  | The value this segment stands for; the group's `value` when it is chosen. |
| children | `ReactNode` |  | The label, one or two short words in Sans ("Day", "Board"). |

## Classes

Renders `mg-indicator`, `mg-seg`, `mg-seg--sm`, `mg-seg--xs`, `mg-seg__item`, `mg-seg__label`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#segmented-control
- docs/install.md#react-and-the-sliding-indicators
