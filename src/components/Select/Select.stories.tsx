import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Select } from './Select.js';
import { Field } from '../Field/Field.js';

const meta = preview.meta({
  component: Select,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'select',
      demoOnly: {
        'class:mg-input--textarea': 'Textarea, its own component',
        'class:mg-input--sample': 'Textarea (sample field), its own component',
      },
    },
  },
});

/**
 * A value from a short fixed list, with its label: the Field gives the select its id.
 * @summary Drop-down in a Field, with a label.
 */
export const Default = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <Field label="Executor">
      <Select {...args}>
        <option>agent · sójka-2</option>
        <option>agent · puchacz</option>
        <option>Zofia Żak</option>
      </Select>
    </Field>
  ),
});

/**
 * A compact drop-down for sorting or a toolbar, as wide as its text.
 * @summary Small (30px) select for sorting and toolbars.
 */
export const Small = meta.story({
  tags: ['canonical'],
  args: { size: 'sm' },
  render: (args) => (
    <Field label="Small select">
      <Select {...args}>
        <option>Sort: newest</option>
        <option>Sort: oldest</option>
      </Select>
    </Field>
  ),
});

/**
 * Inside a chip, where the chip's label says what it is: 24px, named with `aria-label`. See the
 * Chip stories for the whole chip.
 * @summary Extra-small (24px) select for a chip, named with aria-label.
 */
export const InChip = meta.story({
  args: { size: 'xs', 'aria-label': 'Model' },
  render: (args) => (
    <Select {...args}>
      <option>large</option>
      <option>small</option>
    </Select>
  ),
});

// Test harness only: a parent that owns the value.
function ControlledHarness() {
  const [value, setValue] = useState('oldest');
  return (
    <>
      <Field label="Sort">
        <Select value={value} onChange={(e) => setValue(e.target.value)}>
          <option value="newest">Sort: newest</option>
          <option value="oldest">Sort: oldest</option>
        </Select>
      </Field>
      <p>Sorted by {value}</p>
    </>
  );
}

/**
 * Proves the select is a plain native control: controlled (`value` + `onChange`) follows the
 * parent, uncontrolled (`defaultValue`) keeps its own choice, and `className` lands on the
 * wrapper while `ref` and the rest land on the `<select>`.
 * @summary Contract test: controlled and uncontrolled use; className on the wrapper.
 */
export const ControlledAndUncontrolled = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <ControlledHarness />
      <Field label="Executor">
        <Select defaultValue="b" className="extra" data-testid="native">
          <option value="a">agent · sójka-2</option>
          <option value="b">agent · puchacz</option>
        </Select>
      </Field>
    </>
  ),
  play: async ({ canvas, userEvent, step }) => {
    await step('controlled: choosing calls onChange and the parent value shows', async () => {
      const sort = canvas.getByLabelText('Sort');
      await expect(sort).toHaveValue('oldest');
      await userEvent.selectOptions(sort, 'newest');
      await expect(canvas.getByText('Sorted by newest')).toBeInTheDocument();
      await expect(sort).toHaveValue('newest');
    });
    await step('uncontrolled: defaultValue, then the select keeps the new choice', async () => {
      const exec = canvas.getByLabelText('Executor');
      await expect(exec).toHaveValue('b');
      // userEvent's keys are untrusted, so they do not run the native select's arrow keys; the
      // keyboard is the browser's own <select>
      await userEvent.selectOptions(exec, 'a');
      await expect(exec).toHaveValue('a');
    });
    await step('className goes to the wrapper, other props to the select', async () => {
      const native = canvas.getByTestId('native');
      await expect(native.tagName).toBe('SELECT');
      await expect(native.parentElement).toHaveClass('mg-select', 'extra');
      await expect(native).not.toHaveClass('extra');
    });
  },
});
