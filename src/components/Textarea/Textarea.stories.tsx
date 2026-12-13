import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Textarea } from './Textarea.js';
import { Field } from '../Field/Field.js';

const meta = preview.meta({
  component: Textarea,
  tags: ['autodocs'],
  parameters: {
    magik: {
      // the plain and the sample textarea are in the "Select and textarea" block; the mono one is
      // in "Inputs and field states" (the Mono story, not canonical here)
      demo: 'select',
      demoOnly: {
        'class:mg-select': 'Select, its own component',
        'class:mg-select--sm': 'Select, its own component',
        'class:mg-input--sm': 'Select size, its own component',
      },
    },
  },
});

/**
 * Text of several lines, with its label: a note, a description, a message to the next person.
 * @summary Multi-line text field in a Field.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { placeholder: 'What should the next person know?' },
  render: (args) => (
    <Field label="Note">
      <Textarea {...args} />
    </Field>
  ),
});

/**
 * Parameters as JSON, a log excerpt, other code: Mono at the Mono size, with spell checking off.
 * @summary Mono textarea for JSON and other code.
 */
export const Mono = meta.story({
  args: { mono: true, rows: 3, spellCheck: false, defaultValue: '{ "tables": 59, "batch": 50000 }' },
  render: (args) => (
    <Field label="Parameters">
      <Textarea {...args} />
    </Field>
  ),
});

/**
 * A type tester or a heading preview: the text is the thing on show, in the ornament face at
 * 40px. Change the face and size with `--mg-sample-font`, `--mg-sample-size` and
 * `--mg-sample-leading` on it or on an ancestor.
 * @summary Sample field: the text on show in the ornament face, for a type tester.
 */
export const Sample = meta.story({
  tags: ['canonical'],
  args: { sample: true, spellCheck: false, defaultValue: 'Pchnąć w tę łódź jeża lub ośm skrzyń fig.' },
  render: (args) => (
    <Field label="Try the ornament face">
      <Textarea {...args} />
    </Field>
  ),
});

// Test harness only: a parent that owns the text.
function ControlledHarness() {
  const [note, setNote] = useState('Check the');
  return (
    <>
      <Field label="Note">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <p>Characters: {note.length}</p>
    </>
  );
}

/**
 * Proves the textarea is a plain native control: controlled (`value` + `onChange`) follows the
 * parent, uncontrolled (`defaultValue`) keeps its own text, Enter adds a line, and the Field
 * labels it.
 * @summary Contract test: controlled and uncontrolled use, typing several lines.
 */
export const ControlledAndUncontrolled = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <ControlledHarness />
      <Field label="Parameters">
        <Textarea mono defaultValue="{}" />
      </Field>
    </>
  ),
  play: async ({ canvas, userEvent, step }) => {
    await step('controlled: typing updates the parent', async () => {
      const note = canvas.getByLabelText('Note');
      await userEvent.type(note, ' backup{Enter}first');
      await expect(note).toHaveValue('Check the backup\nfirst');
      await expect(canvas.getByText('Characters: 22')).toBeInTheDocument();
    });
    await step('uncontrolled: defaultValue, then the textarea keeps what is typed', async () => {
      const params = canvas.getByLabelText('Parameters');
      await userEvent.clear(params);
      await userEvent.type(params, '{{ "batch": 50 }');
      await expect(params).toHaveValue('{ "batch": 50 }');
    });
  },
});
