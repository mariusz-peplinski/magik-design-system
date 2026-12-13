import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Fieldset } from './Fieldset.js';
import { Radio } from '../Radio/Radio.js';
import { Checkbox } from '../Checkbox/Checkbox.js';

const meta = preview.meta({
  component: Fieldset,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'radio' } },
});

/**
 * Radios that answer one question, under a legend that asks it. Screen readers announce the
 * legend with each choice.
 * @summary Radio group under a legend.
 */
export const RadioGroup = meta.story({
  tags: ['canonical'],
  args: { legend: 'When the run fails' },
  render: (args) => (
    <Fieldset {...args}>
      <Radio name="fieldset-fail" value="stop" defaultChecked>
        Stop and keep the backup
      </Radio>
      <Radio name="fieldset-fail" value="retry">
        Retry once
      </Radio>
      <Radio name="fieldset-fail" value="agent" disabled>
        Ask an agent (disabled)
      </Radio>
    </Fieldset>
  ),
});

/**
 * Checkboxes that belong together, under one legend.
 * @summary Group of checkboxes under a legend.
 */
export const CheckboxGroup = meta.story({
  args: { legend: 'Notify me about' },
  render: (args) => (
    <Fieldset {...args}>
      <Checkbox defaultChecked>Failed runs</Checkbox>
      <Checkbox>Finished runs</Checkbox>
    </Fieldset>
  ),
});

/**
 * A whole group that cannot be changed right now: `disabled` on the fieldset disables every
 * control inside.
 * @summary Disabled group: every control inside is disabled.
 */
export const Disabled = meta.story({
  tags: ['!manifest'],
  args: { legend: 'When the run fails', disabled: true },
  render: RadioGroup.input.render,
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole('radio')) await expect(radio).toBeDisabled();
  },
});
