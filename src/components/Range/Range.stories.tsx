import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fireEvent, fn } from 'storybook/test';
import { Range } from './Range.js';
import { Field } from '../Field/Field.js';

const meta = preview.meta({
  component: Range,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'range' } },
});

/**
 * A value picked by feel, with a Mono readout next to it because the number matters here: the
 * parent keeps the value and shows it.
 * @summary Slider with a Mono readout kept in step by the parent.
 */
export const WithReadout = meta.story({
  tags: ['canonical'],
  render: function WithReadout() {
    const [size, setSize] = useState(60);
    return (
      <>
        <Range
          min={20}
          max={120}
          step={20}
          value={size}
          onChange={(e) => setSize(e.target.valueAsNumber)}
          aria-label="Sample size"
          style={{ maxWidth: 280 }}
        />{' '}
        <span className="mg-mono">{size} px</span>
      </>
    );
  },
});

/**
 * A slider that cannot be moved right now: the name says why, the slider fades.
 * @summary Disabled slider, the reason in its name.
 */
export const Disabled = meta.story({
  tags: ['canonical'],
  args: { min: 0, max: 100, defaultValue: 30, 'aria-label': 'Volume (locked)', disabled: true, style: { maxWidth: 160 } },
});

/**
 * A slider with a visible label above it, inside a Field.
 * @summary Slider in a Field, with a visible label.
 */
export const InField = meta.story({
  args: { min: 0, max: 200, defaultValue: 100 },
  render: (args) => (
    <Field label="Zoom" hint="Percent of the original size.">
      <Range {...args} />
    </Field>
  ),
});

// Test harness only: the same controlled slider and readout as WithReadout.
function ReadoutHarness() {
  const [size, setSize] = useState(60);
  return (
    <>
      <Range min={20} max={120} step={20} value={size} onChange={(e) => setSize(e.target.valueAsNumber)} aria-label="Sample size" />{' '}
      <span className="mg-mono">{size} px</span>
    </>
  );
}

const moved = fn();

/**
 * Proves the slider is a plain native control: `onChange` runs on every move and a controlled
 * readout follows, `defaultValue` works uncontrolled, and the Field labels it. (Story events are
 * untrusted, so they cannot press the native arrow keys; the move is dispatched as an input event.)
 * @summary Contract test: controlled and uncontrolled use, onChange on every move.
 */
export const ControlledAndUncontrolled = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    moved.mockClear();
    return (
      <>
        <ReadoutHarness />
        <Field label="Zoom">
          <Range min={0} max={200} defaultValue={100} onChange={moved} />
        </Field>
      </>
    );
  },
  play: async ({ canvas, step }) => {
    await step('controlled: a move updates the parent and its readout', async () => {
      const size = canvas.getByRole('slider', { name: 'Sample size' });
      await expect(size).toHaveValue('60');
      fireEvent.input(size, { target: { value: '100' } });
      await expect(size).toHaveValue('100');
      await expect(canvas.getByText('100 px')).toBeInTheDocument();
    });
    await step('uncontrolled: defaultValue, onChange on every move', async () => {
      const zoom = canvas.getByRole('slider', { name: 'Zoom' });
      await expect(zoom).toHaveValue('100');
      fireEvent.input(zoom, { target: { value: '150' } });
      fireEvent.input(zoom, { target: { value: '160' } });
      await expect(zoom).toHaveValue('160');
      await expect(moved).toHaveBeenCalledTimes(2);
    });
  },
});
