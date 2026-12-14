<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/EmptyState/EmptyState.tsx or its stories. -->
# EmptyState

Dashed plate for an empty view: quiet ASCII figure, one sentence, one action.

`import { EmptyState } from 'magik-design-system/react';` · group: ASCII · Storybook id: `components-emptystate`

The empty state of a view: a dashed plate with a quiet figure (settling dust over a flat line), one sentence and one action.

## Use when

- A list, table or view has nothing to show yet, or a filter left nothing.

## Alternatives

- **AsciiFigure**: a figure that shows something, rather than nothing.

## Rules

- MUST: Say in one sentence why the view is empty, and offer at most one action.
- SHOULD: Load js/magik.js (`import 'magik-design-system'`): it draws the figure; without it the plate has only the sentence and the action.
- SHOULD NOT: Put a second plate or a field on the same app screen: the empty state is the one plate.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children (required) | `ReactNode` |  | The one sentence that says why the view is empty ("No runs in this view yet."). |
| action | `ReactNode` |  | The one action that fills or widens the view: a `Button` with `size="sm"`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Empty view: why it is empty, and the one action that fills it.

```tsx
const Default = () => (
  <EmptyState
    action={<Button variant="secondary" size="sm">
      Show all runs
    </Button>}
  >
    No runs in this view yet.
  </EmptyState>
);
```

## More stories

- Without Action: Empty view without an action. (variant, no snippet)
- Survives Rerender: Contract test: the drawn figure survives re-renders and is redrawn to a new width. (variant, no snippet)

## Classes

Renders `mg-ascii__art`, `mg-ascii__far`, `mg-ascii__mid`, `mg-btn`, `mg-btn--secondary`, `mg-btn--sm`, `mg-empty`, `mg-empty__art`, `mg-empty__text`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#empty-state
- docs/ascii.md#when-to-use-it
