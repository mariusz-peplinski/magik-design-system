import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { Segment, SegmentedControl } from './SegmentedControl.js';

const meta = preview.meta({
  component: SegmentedControl,
  subcomponents: { Segment },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'seg',
      reactOnly: {
        'class:mg-indicator': 'the sliding box js/magik.js inserts at init',
        'attr:aria-hidden': 'on the sliding box js/magik.js inserts at init',
      },
    },
  },
});

/**
 * Switching the range of a chart or a list among a few short options. Here a period that is not
 * available yet is disabled.
 * @summary Choose one of a few short options in place; a disabled option is struck through.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'Range', defaultValue: 'day' },
  render: (args) => (
    <SegmentedControl {...args}>
      <Segment value="day">Day</Segment>
      <Segment value="week">Week</Segment>
      <Segment value="month">Month</Segment>
      <Segment value="year" disabled>
        Year
      </Segment>
    </SegmentedControl>
  ),
});

/**
 * A view switch kept in the app's state: `value` and `onValueChange`. The box follows the value
 * also when it changes from outside.
 * @summary Controlled view switch (`value` + `onValueChange`), 28px.
 */
export const Controlled = meta.story({
  tags: ['canonical'],
  args: { label: 'View', size: 'sm' },
  render: function Render(args) {
    const [view, setView] = useState('list');
    return (
      <SegmentedControl {...args} value={view} onValueChange={setView}>
        <Segment value="list">List</Segment>
        <Segment value="board">Board</Segment>
      </SegmentedControl>
    );
  },
});

/**
 * The 24px control for the composer's options row and dense toolbars.
 * @summary 24px control for the composer's options row and dense toolbars.
 */
export const ExtraSmall = meta.story({
  tags: ['canonical'],
  args: { label: 'Effort', size: 'xs', defaultValue: 'medium' },
  render: (args) => (
    <SegmentedControl {...args}>
      <Segment value="low">Low</Segment>
      <Segment value="medium">Medium</Segment>
      <Segment value="high">High</Segment>
    </SegmentedControl>
  ),
});

/** The sliding box lies over `item` (within a pixel), once its transition has ended. */
async function expectBoxOver(group: HTMLElement, item: HTMLElement) {
  await waitFor(() => {
    const box = group.querySelector<HTMLElement>(':scope > .mg-indicator');
    expect(box).not.toBeNull();
    const a = box!.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    expect(Math.abs(a.left - b.left)).toBeLessThan(1.5);
    expect(Math.abs(a.width - b.width)).toBeLessThan(1.5);
  });
}

/**
 * The keyboard comes from the native radios: arrow keys move and choose, a disabled segment is
 * skipped, and the sliding box follows.
 * @summary Keyboard contract: arrows choose the next segment, skip disabled ones; the box follows.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { label: 'Range', defaultValue: 'day', onValueChange: fn() },
  render: Default.input.render,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Range' });
    const day = canvas.getByRole('radio', { name: 'Day' });

    await step('the script inserted one sliding box over the chosen segment', async () => {
      await expect(day).toBeChecked();
      await expect(canvasElement.querySelectorAll('.mg-indicator')).toHaveLength(1);
      await expectBoxOver(group, day.parentElement!);
    });

    await step('ArrowRight chooses the next segment and moves the box', async () => {
      day.focus();
      await userEvent.keyboard('{ArrowRight}');
      const week = canvas.getByRole('radio', { name: 'Week' });
      await expect(week).toBeChecked();
      await expect(week).toHaveFocus();
      await expect(args.onValueChange).toHaveBeenLastCalledWith('week');
      await expectBoxOver(group, week.parentElement!);
    });

    await step('the disabled segment is skipped: Month → Day', async () => {
      await userEvent.keyboard('{ArrowRight}');
      await expect(canvas.getByRole('radio', { name: 'Month' })).toBeChecked();
      await userEvent.keyboard('{ArrowRight}');
      await expect(day).toBeChecked();
      await expect(canvas.getByRole('radio', { name: 'Year' })).not.toBeChecked();
      await expectBoxOver(group, day.parentElement!);
    });
  },
});

// Test harness only: the parent owns the value and changes it from outside the group.
function OutsideHarness({ accept }: { accept: boolean }) {
  const [range, setRange] = useState('day');
  const [renders, setRenders] = useState(0);
  return (
    <>
      <SegmentedControl label="Range" value={range} onValueChange={accept ? setRange : () => {}}>
        <Segment value="day">Day</Segment>
        <Segment value="week">Week</Segment>
        <Segment value="month">Month</Segment>
      </SegmentedControl>
      <p>
        Range: {range}, render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRange('month')}>
        Set month
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode: a value set from outside the group moves
 * the box (the component calls `Magik.refresh`, as React sets the `checked` property, which the
 * script cannot observe), and re-renders keep one box.
 * @summary Contract test: an outside value change moves the box; re-renders keep one box.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <OutsideHarness accept />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Range' });
    const box = () => canvasElement.querySelectorAll('.mg-indicator');

    await step('StrictMode mounts leave one sliding box', async () => {
      await expect(box()).toHaveLength(1);
      await expectBoxOver(group, canvas.getByRole('radio', { name: 'Day' }).parentElement!);
    });

    await step('a value set from outside checks the radio and moves the box', async () => {
      const first = box()[0];
      await userEvent.click(canvas.getByRole('button', { name: 'Set month' }));
      const month = canvas.getByRole('radio', { name: 'Month' });
      await expect(month).toBeChecked();
      await expectBoxOver(group, month.parentElement!);
      await expect(box()[0]).toBe(first);
    });

    await step('re-renders keep the choice and the same box', async () => {
      const first = box()[0];
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(canvas.getByRole('radio', { name: 'Month' })).toBeChecked();
      await expect(box()).toHaveLength(1);
      await expect(box()[0]).toBe(first);
    });

    await step('a click chooses the segment', async () => {
      await userEvent.click(canvas.getByText('Week'));
      await expect(canvas.getByText(/Range: week/)).toBeInTheDocument();
      await expectBoxOver(group, canvas.getByRole('radio', { name: 'Week' }).parentElement!);
    });
  },
});

/**
 * A controlled parent that refuses the change keeps its value: React restores the radio, and the
 * box stays where the value is.
 * @summary Contract test: a refused change leaves the radio and the box on the old value.
 */
export const RefusedChange = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <OutsideHarness accept={false} />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Range' });
    await userEvent.click(canvas.getByText('Week'));
    const day = canvas.getByRole('radio', { name: 'Day' });
    await expect(day).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Week' })).not.toBeChecked();
    await expectBoxOver(group, day.parentElement!);
  },
});
