import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Field } from './Field.js';
import { Input } from '../Input/Input.js';

const meta = preview.meta({
  component: Field,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'inputs',
      demoOnly: {
        'class:mg-input--sm': 'Input size, shown in the Input stories',
        'class:mg-input--mono': 'Input and Textarea modifier, shown in their stories',
        'class:mg-input--textarea': 'Textarea, its own component',
      },
    },
  },
  args: { label: 'Task name' },
});

/**
 * The usual field: a label above the control and a hint below it that says what the value is
 * for. The field wires the label and the hint to the input.
 * @summary Label, input and hint, wired to each other.
 */
export const WithHint = meta.story({
  tags: ['canonical'],
  args: { label: 'Task name', hint: 'Shown in the log and in notifications.' },
  render: (args) => (
    <Field {...args}>
      <Input placeholder="Migrate database…" />
    </Field>
  ),
});

/**
 * A value that failed validation. The error replaces colour-only signals with a glyph and a
 * word, and the input is marked invalid for screen readers.
 * @summary Invalid value: red edge, red hint with × and a word, aria-invalid.
 */
export const Invalid = meta.story({
  tags: ['canonical'],
  args: { label: 'E-mail', error: 'Error: the address needs a domain, e.g. zdzblo.pl' },
  render: (args) => (
    <Field {...args}>
      <Input type="email" defaultValue="zofia@zdzblo" />
    </Field>
  ),
});

/**
 * A field that cannot be changed right now. The input is dashed and greyed; the label stays.
 * @summary Disabled field: dashed input, label kept.
 */
export const Disabled = meta.story({
  tags: ['canonical'],
  args: { label: 'Disabled' },
  render: (args) => (
    <Field {...args}>
      <Input defaultValue="GŻ-412" disabled />
    </Field>
  ),
});

/**
 * A field with only a label: the common case when the label says it all.
 * @summary Label and input, no hint.
 */
export const LabelOnly = meta.story({
  tags: ['canonical', '!manifest'],
  args: { label: 'Hover' },
  render: (args) => (
    <Field {...args}>
      <Input defaultValue="Zofia Żak" />
    </Field>
  ),
});

/**
 * Proves the wiring: the label names the input, the hint and the error describe it, and an
 * error marks it invalid.
 * @summary Contract test: label, hint and error are wired to the control.
 */
export const Wiring = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <Field label="Task name" hint="Shown in the log.">
        <Input />
      </Field>
      <Field label="E-mail" hint="Work address." error="Error: the address needs a domain">
        <Input type="email" aria-describedby="extra" />
      </Field>
      <p id="extra">Extra description.</p>
      <Field label="Own id" controlId="own-id">
        <Input />
      </Field>
    </>
  ),
  play: async ({ canvas }) => {
    const name = canvas.getByLabelText('Task name');
    await expect(name).toHaveAccessibleDescription('Shown in the log.');
    await expect(name).not.toHaveAttribute('aria-invalid');

    const mail = canvas.getByLabelText('E-mail');
    await expect(mail).toHaveAttribute('aria-invalid', 'true');
    await expect(mail).toBeInvalid();
    // the field's hint and error first (the × is aria-hidden), then the control's own description
    await expect(mail).toHaveAccessibleDescription('Work address. Error: the address needs a domain Extra description.');

    await expect(canvas.getByLabelText('Own id')).toHaveAttribute('id', 'own-id');
  },
});
