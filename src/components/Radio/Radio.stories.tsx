import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Radio } from './Radio.js';
import { Fieldset } from '../Fieldset/Fieldset.js';

const meta = preview.meta({
  component: Radio,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'radio' } },
});

/**
 * One answer to one question: radios with the same `name` in a Fieldset whose legend asks the
 * question. A choice that is not available stays visible, disabled, with the reason in its label.
 * @summary Radio group in a Fieldset with a legend, one choice disabled.
 */
export const Group = meta.story({
  tags: ['canonical'],
  render: () => (
    <Fieldset legend="When the run fails">
      <Radio name="on-fail" value="stop" defaultChecked>
        Stop and keep the backup
      </Radio>
      <Radio name="on-fail" value="retry">
        Retry once
      </Radio>
      <Radio name="on-fail" value="agent" disabled>
        Ask an agent (disabled)
      </Radio>
    </Fieldset>
  ),
});

// Test harness only: the parent owns the choice.
function ControlledHarness() {
  const [choice, setChoice] = useState('retry');
  return (
    <>
      <Fieldset legend="Retries">
        {['none', 'retry', 'twice'].map((v) => (
          <Radio key={v} name="retries" value={v} checked={choice === v} onChange={(e) => setChoice(e.target.value)}>
            {v}
          </Radio>
        ))}
      </Fieldset>
      <p>Chosen: {choice}</p>
    </>
  );
}

/**
 * The radios of a group are one stop in the tab order; the arrow keys move the choice and skip
 * disabled ones. Controlled use (`checked` + `onChange`) follows the parent.
 * @summary Keyboard contract: arrows move the choice inside the group; controlled use.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <Fieldset legend="When the run fails">
        <Radio name="kb-fail" value="stop" defaultChecked>
          Stop and keep the backup
        </Radio>
        <Radio name="kb-fail" value="retry">
          Retry once
        </Radio>
        <Radio name="kb-fail" value="agent" disabled>
          Ask an agent (disabled)
        </Radio>
      </Fieldset>
      <ControlledHarness />
    </>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const stop = canvas.getByRole('radio', { name: 'Stop and keep the backup' });
    const retry = canvas.getByRole('radio', { name: 'Retry once' });
    await step('the group is named by its legend', async () => {
      await expect(canvas.getByRole('group', { name: 'When the run fails' })).toContainElement(stop);
    });
    await step('Tab lands on the checked radio; ArrowDown moves the choice', async () => {
      await userEvent.tab();
      await expect(stop).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(retry).toBeChecked();
      await expect(retry).toHaveFocus();
    });
    await step('controlled: a click changes the parent value', async () => {
      await userEvent.click(canvas.getByRole('radio', { name: 'twice' }));
      await expect(canvas.getByText('Chosen: twice')).toBeInTheDocument();
      await expect(canvas.getByRole('radio', { name: 'retry' })).not.toBeChecked();
    });
  },
});
