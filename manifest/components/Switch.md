<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.1). Do not edit: change the JSDoc in src/components/Switch/Switch.tsx or its stories. -->
# Switch

Native checkbox switch (role="switch") with a rectangular track and an on/off word; works without the script.

`import { Switch } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-switch`

A switch: a rectangular track with a square knob, the label, and a state word (on / off).

## Use when

- A setting takes effect at once: notifications, a night export, a mode.

## Alternatives

- **Checkbox**: an option inside a form that is saved with the form.
- **SwitchButton**: the button form, toggled by js/magik.js, which fires `magik:toggle`.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactNode` |  | The label: the setting it turns on or off ("E-mail on failure"). |
| on | `string` | `'on'` | The state word shown after the label while on (`data-on`), in small capitals. |
| off | `string` | `'off'` | The state word shown after the label while off (`data-off`). |
| className | `string` |  | Classes for the `<label class="mg-switch">` that wraps the track, the label and the state word. |
| style | `CSSProperties` |  | Inline style of the label, like `className`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Switch (native checkbox, role="switch") with its label and on/off word.

```tsx
const Default = () => <Switch defaultChecked>E-mail on failure</Switch>;
```

### Button Form

Button form (SwitchButton): toggled by the script, fires magik:toggle.

```tsx
const ButtonForm = () => <SwitchButton>Night export</SwitchButton>;
```

### Disabled

Disabled switch: dashed track, grey label.

```tsx
const Disabled = () => <Switch disabled>Disabled</Switch>;
```

## More stories

- State Words: Own state words (`on`, `off` props). (variant, no snippet)
- Keyboard Navigation: Keyboard contract: Space toggles the checkbox switch; the state word follows. (variant, no snippet)
- Survives Rerender: Contract test: the script owns aria-checked; onCheckedChange follows; re-renders keep it. (variant, no snippet)

## SwitchButton

Switch as a button that js/magik.js toggles (`magik:toggle`); uncontrolled only.

`import { SwitchButton } from 'magik-design-system/react';`

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it toggles the button; without it the switch does nothing.
- MUST NOT: Control its state from React: the script owns `aria-checked`; follow `onCheckedChange`.

| Prop | Type | Default | Description |
|---|---|---|---|
| defaultChecked | `boolean` | `false` | Whether it starts on. |
| onCheckedChange | `(checked: boolean) => void` |  | Called when js/magik.js turns it on or off. |
| children | `ReactNode` |  | The label: the setting it turns on or off ("E-mail on failure"). |
| on | `string` | `'on'` | The state word shown after the label while on (`data-on`), in small capitals. |
| off | `string` | `'off'` | The state word shown after the label while off (`data-off`). |
| className | `string` |  | Classes for the `<label class="mg-switch">` that wraps the track, the label and the state word. |
| style | `CSSProperties` |  | Inline style of the label, like `className`. |

## Classes

Renders `mg-switch`, `mg-switch__state`, `mg-switch__track`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#switch
