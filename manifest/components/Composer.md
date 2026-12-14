<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.6.0). Do not edit: change the JSDoc in src/components/Composer/Composer.tsx or its stories. -->
# Composer

Chat prompt box: growing textarea, options row and a primary Send (Ctrl+Enter, or Enter with `sendKey`).

`import { Composer } from 'magik-design-system/react';` · group: Chat · Storybook id: `components-composer`

The prompt box of a chat (`form.mg-composer`): a textarea that grows with its text, an options row and one primary send button that shows its keys.

## Use when

- Writing the next message to a person or an agent, with options for the answer (model, effort, attachments).

## Alternatives

- **Input or Textarea** (in a Field): a form field that is not a message.

## Rules

- SHOULD: Size the options row's controls to fit it: `--sm` chips and `--xs` buttons, selects, steppers and segmented controls.
- SHOULD: Stop Enter in a single-line input of the options row in its `keydown` if it should not send the message.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | `'Message'` | The textarea's accessible name (`aria-label`). |
| placeholder | `string` |  | Placeholder of the textarea: what to write, and how ("Use `backticks` for names."). |
| value | `string` |  | The text, for a controlled composer; pair it with `onValueChange`. |
| defaultValue | `string` |  | The first text of an uncontrolled composer. |
| onValueChange | `(value: string) => void` |  | Called with the new text on every change of the textarea. |
| rows | `number` | `2` | Rows of the textarea where `field-sizing: content` is not supported (elsewhere it grows with its text). |
| sendKey | `'ctrl-enter'\|'enter'` | `'ctrl-enter'` | The key that sends from the textarea. |
| sendLabel | `ReactNode` | `'Send'` | The send button's label. |
| disabled | `boolean` | `false` | Turn the textarea and the send button off, for example while an answer is being written. |
| onSend | `(text: string, event: SubmitEvent<HTMLFormElement>) => void` |  | Called on submit (the send button, the send key, or Enter in a single-line input of the options row) with the textarea's text. |
| options | `ReactNode` |  | The options row, before the send button: `--sm` chips and `--xs` controls (a ghost `Button` or a `Menu` with `size="xs"`, selects, steppers, segmented controls). |
| inputProps | `DetailedHTMLProps<TextareaHTMLAttributes<HTMLTextAreaElement>, HTMLTextAreaElement>` |  | Other attributes and a `ref` for the `<textarea>` (`name`, `maxLength`, `onKeyDown`, …). |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Controlled prompt box: Ctrl+Enter or Send calls onSend; clear the text there.

```tsx
const Default = () => {
  const [text, setText] = useState('');
  return <Composer
    placeholder="Describe the task. Use `backticks` for names."
    value={text}
    onValueChange={setText}
    onSend={() => setText('')}
  />;
};
```

### With Options

Options row with an Attach menu (xs, opens upward).

```tsx
const WithOptions = () => (
  <Composer
    placeholder="Describe the task. Use `backticks` for names."
    options={<Menu label="Attach" variant="ghost" size="xs" glyph="+" side="up" chevron={false}>
      <MenuItem>File…</MenuItem>
      <MenuItem>Run log</MenuItem>
    </Menu>}
  />
);
```

### Enter Sends

Enter sends, Shift+Enter adds a line.

```tsx
const EnterSends = () => <Composer sendKey="enter" placeholder="Ask sójka-2" />;
```

## More stories

- Full Options: Full options row: attach menu, file chip, model select, effort switch. (variant, no snippet)
- Keyboard Shortcut: Keyboard contract: Enter adds a line, Ctrl+Enter sends, Send button sends. (variant, no snippet)
- Enter Sends Keyboard: Keyboard contract: Enter sends, Shift+Enter adds a line. (variant, no snippet)

## Classes

Renders `mg-btn`, `mg-btn--ghost`, `mg-btn--primary`, `mg-btn--sm`, `mg-btn--xs`, `mg-btn__glyph`, `mg-chip`, `mg-chip--sm`, `mg-chip--violet`, `mg-chip__label`, `mg-chip__remove`, `mg-chip__tag`, `mg-composer`, `mg-composer__bar`, `mg-composer__input`, `mg-composer__options`, `mg-composer__send`, `mg-indicator`, `mg-input`, `mg-input--xs`, `mg-kbd`, `mg-menu`, `mg-menu__item`, `mg-menu__list`, `mg-menu__list--up`, `mg-seg`, `mg-seg--xs`, `mg-seg__item`, `mg-seg__label`, `mg-select`, `mg-select--xs`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#composer
