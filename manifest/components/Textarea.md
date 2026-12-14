<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Textarea/Textarea.tsx or its stories. -->
# Textarea

Multi-line text field (native textarea); wrap it in Field for its label.

`import { Textarea } from 'magik-design-system/react';` · group: Forms · Storybook id: `components-textarea`

A text field of several lines, filled like `Input`, at least 96px tall and resizable vertically.

## Use when

- A person writes more than a line: a note, a description, parameters as JSON.

## Alternatives

- **Input**: a one-line value.
- **Composer**: the message box of a chat.

## Rules

- SHOULD: Use `mono` for JSON and other code.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mono | `boolean` | `false` | Set the text in Mono at the Mono size, for JSON, logs and other code (`mg-input--mono`). |
| sample | `boolean` | `false` | A sample field: the text is the thing on show, a type tester or a heading preview, in the ornament face at 40px by default (`mg-input--sample`). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Multi-line text field in a Field.

```tsx
const Default = () => <Field label="Note">
  <Textarea placeholder="What should the next person know?" />
</Field>;
```

### Mono

Mono textarea for JSON and other code.

```tsx
const Mono = () => <Field label="Parameters">
  <Textarea
    mono
    rows={3}
    spellCheck={false}
    defaultValue={'{ "tables": 59, "batch": 50000 }'}
  />
</Field>;
```

### Sample

Sample field: the text on show in the ornament face, for a type tester.

```tsx
const Sample = () => <Field label="Try the ornament face">
  <Textarea
    sample
    spellCheck={false}
    defaultValue="Pchnąć w tę łódź jeża lub ośm skrzyń fig."
  />
</Field>;
```

## More stories

- Controlled And Uncontrolled: Contract test: controlled and uncontrolled use, typing several lines. (variant, no snippet)

## Classes

Renders `mg-field`, `mg-input`, `mg-input--sample`, `mg-input--textarea`, `mg-label`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#select-and-textarea
- docs/components.md#inputs-and-field-states
