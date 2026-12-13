import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Checkbox } from './Checkbox.js';

const meta = preview.meta({
  component: Checkbox,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'check' } },
});

/**
 * An option a person turns on or off, with its label: clicking the label toggles the box.
 * @summary Unchecked checkbox with its label.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { children: 'Notify me' },
});

/**
 * An option that starts on (`defaultChecked`, or `checked` with `onChange` when the parent keeps
 * the state). Checked is inverse ink.
 * @summary Checked checkbox: inverse ink with a tick.
 */
export const Checked = meta.story({
  tags: ['canonical'],
  args: { defaultChecked: true, children: 'Keep backup' },
});

/**
 * A "select all" whose items are partly chosen: the box shows a dash. The parent keeps the mixed
 * state and passes `indeterminate`; the component sets the DOM property HTML has no attribute for.
 * @summary Mixed state (a dash) for a partly chosen select-all.
 */
export const Indeterminate = meta.story({
  tags: ['canonical'],
  args: { indeterminate: true, children: 'Some tables' },
});

/**
 * An option that cannot be changed right now: the box turns dashed and the label grey.
 * @summary Disabled checkbox: dashed box, grey label.
 */
export const Disabled = meta.story({
  tags: ['canonical', '!manifest'],
  args: { disabled: true, children: 'Disabled' },
});

/**
 * An option that is on and cannot be changed right now.
 * @summary Disabled and checked: a grey filled box.
 */
export const DisabledChecked = meta.story({
  tags: ['canonical', '!manifest'],
  args: { disabled: true, defaultChecked: true, children: 'Disabled, on' },
});

// a spy outside args: a fn() in the args of any story ends up as a storybook/test import in the
// snippet of every story of the file
const changed = fn();

/**
 * The box is a real checkbox: Tab reaches it and Space toggles it, with `onChange` each time.
 * @summary Keyboard contract: Space toggles the native checkbox and fires onChange.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    changed.mockClear();
    return <Checkbox onChange={changed}>Notify me</Checkbox>;
  },
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox', { name: 'Notify me' });
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
    await expect(changed).toHaveBeenCalledTimes(2);
  },
});

const TABLES = ['users', 'runs', 'logs'];

// Test harness only: a select-all over three items, the parent owns every checked state.
function SelectAllHarness() {
  const [chosen, setChosen] = useState<string[]>(['users']);
  const all = chosen.length === TABLES.length;
  const some = chosen.length > 0 && !all;
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <Checkbox checked={all} indeterminate={some} onChange={() => setChosen(all ? [] : TABLES)}>
        All tables
      </Checkbox>
      {TABLES.map((t) => (
        <Checkbox
          key={t}
          checked={chosen.includes(t)}
          onChange={(e) => setChosen((c) => (e.target.checked ? [...c, t] : c.filter((x) => x !== t)))}
        >
          {t}
        </Checkbox>
      ))}
    </div>
  );
}

/**
 * Proves controlled use and the mixed state: the parent's `checked` and `indeterminate` drive
 * the boxes, a click on the mixed box clears the dash and checks all, and re-renders keep the
 * dash while some items are chosen.
 * @summary Contract test: controlled select-all with the indeterminate property.
 */
export const ControlledSelectAll = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <SelectAllHarness />,
  play: async ({ canvas, userEvent, step }) => {
    const all = canvas.getByRole<HTMLInputElement>('checkbox', { name: 'All tables' });
    await step('some chosen: the select-all is mixed', async () => {
      await expect(all.indeterminate).toBe(true);
      await expect(all).toBePartiallyChecked();
    });
    await step('a click on the mixed box checks everything', async () => {
      await userEvent.click(all);
      await expect(all.indeterminate).toBe(false);
      await expect(all).toBeChecked();
      for (const t of TABLES) await expect(canvas.getByRole('checkbox', { name: t })).toBeChecked();
    });
    await step('unchecking one item makes it mixed again', async () => {
      await userEvent.click(canvas.getByRole('checkbox', { name: 'runs' }));
      await expect(all.indeterminate).toBe(true);
      await expect(all).not.toBeChecked();
    });
    await step('clicking the label text toggles it too', async () => {
      await userEvent.click(canvas.getByText('runs'));
      await expect(all).toBeChecked();
      await expect(all.indeterminate).toBe(false);
    });
  },
});
