<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Radio/Radio.tsx or its stories. -->
# Radio

Native radio with a CSS-drawn diamond and its label; group them in a Fieldset with one name.

`import { Radio } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-radio`

One choice of a group: a diamond drawn in CSS (no glyph) over a real, invisible `<input type="radio">`, with its label.

## Use when

- A person picks exactly one of a few choices that should all stay visible.

## Alternatives

- **Select**: a longer list, or a choice that does not need to stay visible.
- **Checkbox**: choices that can be combined.
- **Swatches**: one of the palette colours.

## Rules

- MUST: Group radios in a Fieldset with a legend, and give the radios of a group the same `name`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The label, after the diamond. |
| className | `string` |  | Classes for the `<label class="mg-radio">` that wraps the diamond and its text. |
| style | `CSSProperties` |  | Inline style of the label, like `className`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Group

Radio group in a Fieldset with a legend, one choice disabled.

```tsx
const Group = () => (
  <Fieldset legend="When the run fails">
    <Radio name="on-fail" value="stop" defaultChecked>
      Stop and keep the backup
    </Radio>
    <Radio name="on-fail" value="retry">
      Retry once
    </Radio>
    <Radio name="on-fail" value="agent" disabled>
      Ask an agent (disabled)
    </Radio>
  </Fieldset>
);
```

## More stories

- Keyboard Navigation: Keyboard contract: arrows move the choice inside the group; controlled use. (variant, no snippet)

## Classes

Renders `mg-fieldset`, `mg-label`, `mg-radio`, `mg-radio__box`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#radio
