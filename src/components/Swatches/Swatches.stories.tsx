import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Swatch, Swatches } from './Swatches.js';

const meta = preview.meta({
  component: Swatches,
  subcomponents: { Swatch },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'swatches',
      demoOnly: {
        'class:mg-text-small': 'Type utility around the demo readout of Magik.palette.nearest; foundations',
        'class:mg-tag': 'The demo’s readout of the stored colour: a Tag that a demo-only script recolours with Magik.palette.nearest',
      },
    },
  },
});

/**
 * A colour for a tag or a label, picked from the seven palette colours. A colour that cannot be
 * picked stays visible, disabled, with the reason in its name.
 * @summary The seven palette colours as a radio group; one disabled with its reason.
 */
export const TagColour = meta.story({
  tags: ['canonical'],
  args: { label: 'Tag colour', defaultValue: 'green' },
  render: (args) => (
    <Swatches {...args}>
      <Swatch color="red" label="Red" />
      <Swatch color="orange" label="Orange" />
      <Swatch color="yellow" label="Yellow" />
      <Swatch color="green" label="Green" />
      <Swatch color="cyan" label="Cyan" />
      <Swatch color="blue" label="Blue" />
      <Swatch color="violet" label="Violet (in use)" title="Violet, in use" disabled />
    </Swatches>
  ),
});

/**
 * A colour stored as a hex fill, with "no colour" and the neutral grey first. The neutral fill is
 * `#8a8f98` in every theme; for `none` store nothing.
 * @summary Swatches that store hex fills, with "no colour" and neutral grey first.
 */
export const StoredAsHex = meta.story({
  tags: ['canonical'],
  args: { label: 'Persona colour', defaultValue: '#8a8f98' },
  render: (args) => (
    <Swatches {...args}>
      <Swatch color="none" label="No colour" />
      <Swatch color="neutral" label="Grey" value="#8a8f98" />
      <Swatch color="red" label="Red" value="#e06479" />
      <Swatch color="green" label="Green" value="#8db456" />
      <Swatch color="blue" label="Blue" value="#599fd8" />
    </Swatches>
  ),
});

// Test harness only: the parent keeps the choice.
const picked = fn();
function ControlledHarness() {
  const [colour, setColour] = useState('blue');
  return (
    <>
      <Swatches
        label="Label colour"
        value={colour}
        onValueChange={(v) => {
          setColour(v);
          picked(v);
        }}
      >
        <Swatch color="red" label="Red" />
        <Swatch color="green" label="Green" />
        <Swatch color="blue" label="Blue" />
      </Swatches>
      <p>Colour: {colour}</p>
    </>
  );
}

/**
 * Proves the group is native radios: Tab lands on the chosen swatch, the arrow keys move the
 * choice and skip a disabled one, every swatch is named and titled, and a controlled `value`
 * follows `onValueChange`.
 * @summary Keyboard contract: arrows move the choice; controlled value; names and tooltips.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => {
    picked.mockClear();
    return (
      <>
        <Swatches label="Tag colour" defaultValue="cyan">
          <Swatch color="green" label="Green" />
          <Swatch color="cyan" label="Cyan" />
          <Swatch color="violet" label="Violet (in use)" title="Violet, in use" disabled />
          <Swatch color="blue" label="Blue" />
        </Swatches>
        <ControlledHarness />
      </>
    );
  },
  play: async ({ canvas, userEvent, step }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Tag colour' });
    const cyan = canvas.getByRole('radio', { name: 'Cyan' });
    await step('named swatches with tooltips, one radio name per group', async () => {
      await expect(group).toContainElement(cyan);
      await expect(cyan.closest('label')).toHaveAttribute('title', 'Cyan');
      await expect(canvas.getByRole('radio', { name: 'Violet (in use)' }).closest('label')).toHaveAttribute('title', 'Violet, in use');
      const green = group.querySelector('input[value="green"]')!;
      await expect(cyan).toHaveAttribute('name', green.getAttribute('name'));
      await expect(cyan).toHaveAttribute('value', 'cyan');
    });
    await step('Tab lands on the chosen swatch; ArrowRight skips the disabled one', async () => {
      await userEvent.tab();
      await expect(cyan).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(group.querySelector('input[value="blue"]')).toBeChecked();
    });
    await step('controlled: a click calls onValueChange and the parent value shows', async () => {
      const labelGroup = canvas.getByRole('radiogroup', { name: 'Label colour' });
      const red = labelGroup.querySelector<HTMLInputElement>('input[value="red"]')!;
      await userEvent.click(red);
      await expect(picked).toHaveBeenLastCalledWith('red');
      await expect(canvas.getByText('Colour: red')).toBeInTheDocument();
      await expect(red).toBeChecked();
    });
  },
});
