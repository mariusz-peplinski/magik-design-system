import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Field } from '../Field/Field.js';
import { Stepper } from './Stepper.js';

const meta = preview.meta({
  component: Stepper,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'stepper',
      demoOnly: {
        // the second stage puts two xs steppers in small chips
        'class:mg-chip': 'Chip, its own component (its stories put a Stepper inside)',
        'class:mg-chip--sm': 'Chip, its own component',
        'class:mg-chip--green': 'Chip, its own component',
        'class:mg-chip--violet': 'Chip, its own component',
        'class:mg-chip__tag': 'Chip, its own component',
        'class:mg-chip__label': 'Chip, its own component',
      },
    },
  },
});

/**
 * A small whole number a person nudges up or down. The buttons are named after the quantity;
 * js/magik.js steps the input within `min` and `max` and fires `onChange`.
 * @summary Number with − and + buttons, stepped by the script within min and max.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Parallel agents',
    decrementLabel: 'Fewer agents',
    incrementLabel: 'More agents',
    defaultValue: 2,
    min: 1,
    max: 8,
  },
});

/**
 * A number with a unit after it (30 s). The unit is shown, hidden from screen readers, and said
 * in the input's own label instead.
 * @summary Number with a unit after it (`suffix`), the unit also in `inputLabel`.
 */
export const WithUnit = meta.story({
  tags: ['canonical'],
  args: {
    size: 'sm',
    label: 'Timeout',
    inputLabel: 'Timeout in seconds',
    decrementLabel: 'Shorter timeout',
    incrementLabel: 'Longer timeout',
    suffix: 's',
    defaultValue: 30,
    min: 5,
    max: 300,
    step: 5,
  },
});

/**
 * A number that cannot be changed right now. The group's name says why; the buttons and the
 * input are disabled.
 * @summary Locked stepper: disabled buttons and input, the reason in the group's name.
 */
export const Disabled = meta.story({
  tags: ['canonical'],
  args: {
    label: 'Workers (locked)',
    inputLabel: 'Workers',
    decrementLabel: 'Fewer workers',
    incrementLabel: 'More workers',
    defaultValue: 4,
    disabled: true,
  },
});

/**
 * 28px with a larger `step`, for a toolbar or a panel.
 * @summary Small (28px) stepper with a step of 100.
 */
export const Small = meta.story({
  tags: ['canonical', '!manifest'],
  args: {
    size: 'sm',
    label: 'Batch size',
    decrementLabel: 'Smaller batch',
    incrementLabel: 'Larger batch',
    defaultValue: 500,
    min: 100,
    max: 5000,
    step: 100,
  },
});

/**
 * 24px, for a stepper inside a chip.
 * @summary Extra-small (24px) stepper, as inside chips.
 */
export const ExtraSmall = meta.story({
  tags: ['canonical', '!manifest'],
  args: {
    size: 'xs',
    label: 'Retries',
    decrementLabel: 'Fewer retries',
    incrementLabel: 'More retries',
    defaultValue: 0,
    min: 0,
    max: 9,
  },
});

/**
 * A unit before the number (× 3), for a count of copies or repeats.
 * @summary Number with a unit before it (`prefix`).
 */
export const WithPrefix = meta.story({
  tags: ['canonical', '!manifest'],
  args: {
    size: 'sm',
    label: 'Copies',
    inputLabel: 'Copies (times)',
    decrementLabel: 'Fewer copies',
    incrementLabel: 'More copies',
    prefix: '×',
    defaultValue: 3,
    min: 1,
    max: 9,
  },
});

/**
 * A value of one or two digits in a tight place, such as a chip: the value box shrinks to fit.
 * @summary Narrow value box for one or two digits.
 */
export const Narrow = meta.story({
  tags: ['canonical', '!manifest'],
  args: {
    size: 'xs',
    narrow: true,
    label: 'Reviewers',
    inputLabel: 'Reviewers (times)',
    decrementLabel: 'Fewer reviewers',
    incrementLabel: 'More reviewers',
    prefix: '×',
    defaultValue: 2,
    min: 1,
    max: 9,
  },
});

/**
 * A stepper as the control of a `Field`, as in a settings dialog: the field's visible label points
 * at the number input and its hint describes it, with no ids to wire by hand. Keep `label` the same
 * words as the field's label: it names the group and the input.
 * @summary Stepper inside a Field: the visible label points at the input, the hint describes it.
 */
export const InField = meta.story({
  args: {
    label: 'Batch size',
    decrementLabel: 'Smaller batch',
    incrementLabel: 'Larger batch',
    defaultValue: 500,
    min: 100,
    max: 5000,
    step: 100,
  },
  render: (args) => (
    <Field label="Batch size" hint="Rows written per transaction.">
      <Stepper {...args} />
    </Field>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const input = canvas.getByRole('spinbutton', { name: 'Batch size' });
    await step('the visible label points at the number input', async () => {
      await expect(canvasElement.querySelector('label.mg-label')).toHaveAttribute('for', input.id);
    });
    await step('the hint describes the input', async () => {
      await expect(input).toHaveAccessibleDescription('Rows written per transaction.');
    });
  },
});

const stepped = fn();

/**
 * The stepper from the keyboard: Tab reaches −, the input and +; Enter or Space on a button
 * steps through the script; typing changes the number.
 * @summary Keyboard contract: Enter on the buttons steps, typing changes the value.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    stepped.mockClear();
    return (
      <Stepper
        label="Parallel agents"
        decrementLabel="Fewer agents"
        incrementLabel="More agents"
        defaultValue={2}
        min={1}
        max={8}
        onChange={stepped}
      />
    );
  },
  play: async ({ canvas, userEvent, step }) => {
    const value = canvas.getByRole('spinbutton', { name: 'Parallel agents' });
    await step('the group and its parts are named', async () => {
      await expect(canvas.getByRole('group', { name: 'Parallel agents' })).toContainElement(value);
    });
    await step('Tab to −, Enter steps down; Tab twice to +, Space steps up', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Fewer agents' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await expect(value).toHaveValue(1);
      await userEvent.tab();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'More agents' })).toHaveFocus();
      await userEvent.keyboard(' ');
      await userEvent.keyboard(' ');
      await expect(value).toHaveValue(3);
      await expect(stepped).toHaveBeenCalledTimes(3);
    });
    await step('typing a number changes it', async () => {
      await userEvent.clear(value);
      await userEvent.type(value, '7');
      await expect(value).toHaveValue(7);
    });
  },
});

// Test harness only: an uncontrolled stepper, a controlled one and one whose parent ignores
// onChange, all in a parent that re-renders on demand.
const retried = fn();
function RerenderHarness() {
  const [agents, setAgents] = useState(2);
  const [renders, setRenders] = useState(0);
  return (
    <>
      <Stepper
        label="Retries"
        decrementLabel="Fewer retries"
        incrementLabel="More retries"
        defaultValue={1}
        min={0}
        max={2}
        onChange={retried}
      />{' '}
      <Stepper
        label="Agents"
        decrementLabel="Fewer agents"
        incrementLabel="More agents"
        min={1}
        max={3}
        value={agents}
        onChange={(e) => setAgents(e.target.valueAsNumber)}
      />
      <p>
        Agents: {agents}, render {renders}
      </p>
      <Stepper label="Fixed" decrementLabel="Fewer fixed" incrementLabel="More fixed" value={5} onChange={() => {}} />{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: the script steps an uncontrolled input and fires `onChange`
 * once per click (not twice for its input and change events); at `max` and `min` it fires
 * nothing; parent re-renders keep the stepped values; a controlled value follows the parent; a
 * parent that ignores `onChange` keeps its value, as React restores a controlled input.
 * @summary Contract test: script stepping, one onChange per click, min/max, re-renders, controlled values.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    retried.mockClear();
    return <RerenderHarness />;
  },
  play: async ({ canvas, userEvent, step }) => {
    const retries = canvas.getByRole('spinbutton', { name: 'Retries' });
    const more = canvas.getByRole('button', { name: 'More retries' });
    const fewer = canvas.getByRole('button', { name: 'Fewer retries' });

    await step('the script is what steps: the buttons carry data-mg-step', async () => {
      await expect(fewer).toHaveAttribute('data-mg-step', '-1');
      await expect(more).toHaveAttribute('data-mg-step', '1');
    });

    await step('uncontrolled: one click, one step, one onChange', async () => {
      await userEvent.click(more);
      await expect(retries).toHaveValue(2);
      await expect(retried).toHaveBeenCalledTimes(1);
      await expect((retried).mock.calls[0]![0].target.value).toBe('2');
    });

    await step('at max a click changes nothing and fires nothing', async () => {
      await userEvent.click(more);
      await expect(retries).toHaveValue(2);
      await expect(retried).toHaveBeenCalledTimes(1);
    });

    await step('down to min, then nothing', async () => {
      await userEvent.click(fewer);
      await userEvent.click(fewer);
      await userEvent.click(fewer);
      await expect(retries).toHaveValue(0);
      await expect(retried).toHaveBeenCalledTimes(3);
    });

    await step('parent re-renders keep the value the script stepped', async () => {
      await userEvent.click(more);
      await expect(retries).toHaveValue(1);
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 1/)).toBeInTheDocument();
      await expect(retries).toHaveValue(1);
    });

    await step('controlled: the parent state follows the script and survives re-renders', async () => {
      const agents = canvas.getByRole('spinbutton', { name: 'Agents' });
      await userEvent.click(canvas.getByRole('button', { name: 'More agents' }));
      await expect(canvas.getByText(/Agents: 3/)).toBeInTheDocument();
      await expect(agents).toHaveValue(3);
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(agents).toHaveValue(3);
    });

    await step('a parent that ignores onChange keeps its value', async () => {
      const fixed = canvas.getByRole('spinbutton', { name: 'Fixed' });
      await userEvent.click(canvas.getByRole('button', { name: 'More fixed' }));
      await expect(fixed).toHaveValue(5);
    });
  },
});
