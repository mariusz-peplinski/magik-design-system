<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Input/Input.tsx or its stories. -->
# Input

One-line text field (native input); wrap it in Field for its label, hint and error.

`import { Input } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-input`

A one-line text field: filled, with a stronger bottom edge.

## Use when

- A person types a short value: a name, an address, a filter, a command.

## Alternatives

- **Textarea**: text of several lines.
- **Select**: a choice from a fixed list.
- **Search**: a search field with a key hint.
- **Stepper**: a small whole number stepped up and down.

## Rules

- SHOULD: Use `mono` for commands, paths, IDs and JSON.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| size | `'md'\|'sm'\|'xs'` | `'md'` | Height: `md` 36px, `sm` 30px for filters and toolbars, `xs` 24px inside chips. |
| mono | `boolean` | `false` | Set the value in Mono at the Mono size, for commands, paths, IDs and JSON (`mg-input--mono`). |
| sample | `boolean` | `false` | A sample field: the text is the thing on show, in the ornament face at 40px by default (`mg-input--sample`). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Text input in a Field, with a label and a hint.

```tsx
const Default = () => <Field label="Task name" hint="Shown in the log and in notifications.">
  <Input placeholder="Migrate database…" />
</Field>;
```

### Mono

Mono input for commands, paths and IDs.

```tsx
const Mono = () => <Field label="Command">
  <Input
    mono
    defaultValue={'claude -p --setting-sources ""'}
    spellCheck={false}
  />
</Field>;
```

### Invalid

Invalid input: red edge and the Field's error.

```tsx
const Invalid = () => <Field label="E-mail" error="Error: the address needs a domain, e.g. zdzblo.pl">
  <Input type="email" defaultValue="zofia@zdzblo" />
</Field>;
```

## More stories

- Small: Small (30px) input for filters and toolbars. (variant, no snippet)
- Disabled: Disabled input: dashed frame. (variant, no snippet)
- Sample: Sample input: the text on show in the ornament face. (variant, no snippet)
- Controlled And Uncontrolled: Contract test: controlled and uncontrolled use, keyboard typing. (variant, no snippet)

## Classes

Renders `mg-field`, `mg-hint`, `mg-hint--error`, `mg-input`, `mg-input--mono`, `mg-input--sm`, `mg-label`, `mg-mono`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#inputs-and-field-states
