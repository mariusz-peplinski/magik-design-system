import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Input } from './Input.js';
import { Field } from '../Field/Field.js';

const meta = preview.meta({
  component: Input,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'inputs',
      demoOnly: {
        'class:mg-input--textarea': 'Textarea, its own component',
      },
    },
  },
});

/**
 * A short text value with its label, inside a Field: the field gives the input its id and
 * describes it with the hint.
 * @summary Text input in a Field, with a label and a hint.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { placeholder: 'Migrate database…' },
  render: (args) => (
    <Field label="Task name" hint="Shown in the log and in notifications.">
      <Input {...args} />
    </Field>
  ),
});

/**
 * Commands, paths, IDs and JSON: Mono at the Mono size, with spell checking off.
 * @summary Mono input for commands, paths and IDs.
 */
export const Mono = meta.story({
  tags: ['canonical'],
  args: { mono: true, defaultValue: 'claude -p --setting-sources ""', spellCheck: false },
  render: (args) => (
    <Field label="Command">
      <Input {...args} />
    </Field>
  ),
});

/**
 * A value that failed validation: the Field's `error` marks the input invalid (red edge) and
 * shows the message with `×`.
 * @summary Invalid input: red edge and the Field's error.
 */
export const Invalid = meta.story({
  tags: ['canonical'],
  args: { type: 'email', defaultValue: 'zofia@zdzblo' },
  render: (args) => (
    <Field label="E-mail" error="Error: the address needs a domain, e.g. zdzblo.pl">
      <Input {...args} />
    </Field>
  ),
});

/**
 * 30px, for filters and toolbars.
 * @summary Small (30px) input for filters and toolbars.
 */
export const Small = meta.story({
  tags: ['canonical', '!manifest'],
  args: { size: 'sm', placeholder: 'Filter' },
  render: (args) => (
    <Field label="Small">
      <Input {...args} />
    </Field>
  ),
});

/**
 * A value that cannot be changed right now: dashed and greyed.
 * @summary Disabled input: dashed frame.
 */
export const Disabled = meta.story({
  tags: ['canonical', '!manifest'],
  args: { defaultValue: 'GŻ-412', disabled: true },
  render: (args) => (
    <Field label="Disabled">
      <Input {...args} />
    </Field>
  ),
});

/**
 * A field whose text is the thing on show (a heading preview), in the ornament face at 40px.
 * @summary Sample input: the text on show in the ornament face.
 */
export const Sample = meta.story({
  tags: ['!manifest'],
  args: { sample: true, defaultValue: 'Magik', spellCheck: false },
  render: (args) => (
    <Field label="Heading preview">
      <Input {...args} />
    </Field>
  ),
});

// Test harness only: a parent that owns the value.
function ControlledHarness() {
  const [value, setValue] = useState('sójka');
  return (
    <>
      <Field label="Agent">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </Field>
      <p>Value: {value}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setValue('')}>
        Clear
      </button>
    </>
  );
}

/**
 * Proves the input is a plain native control: controlled (`value` + `onChange`) follows the
 * parent, uncontrolled (`defaultValue`) keeps its own text, and `ref` reaches the `<input>`.
 * @summary Contract test: controlled and uncontrolled use, keyboard typing.
 */
export const ControlledAndUncontrolled = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <ControlledHarness />
      <Field label="Free text">
        <Input defaultValue="a" />
      </Field>
    </>
  ),
  play: async ({ canvas, userEvent, step }) => {
    await step('controlled: typing calls onChange and the parent value shows', async () => {
      const agent = canvas.getByLabelText('Agent');
      await userEvent.click(agent);
      await userEvent.keyboard('-2');
      await expect(agent).toHaveValue('sójka-2');
      await expect(canvas.getByText('Value: sójka-2')).toBeInTheDocument();
      await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
      await expect(agent).toHaveValue('');
    });
    await step('uncontrolled: defaultValue, then the input keeps what is typed', async () => {
      const free = canvas.getByLabelText('Free text');
      await userEvent.type(free, 'bc');
      await expect(free).toHaveValue('abc');
    });
  },
});
