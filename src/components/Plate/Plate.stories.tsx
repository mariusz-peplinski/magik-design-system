import preview from '../../../.storybook/preview';
import { Plate } from './Plate.js';

const meta = preview.meta({
  component: Plate,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'plate',
      demoOnly: { 'class:mg-mono': "Typography utility on the demo's values, not part of the plate" },
    },
  },
  decorators: [(Story) => <div style={{ paddingTop: 12 }}><Story /></div>],
});

/**
 * A short record in a frame, named by its notched label with its ID beside it.
 * @summary Framed record with a notched label and an ID.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'entry', meta: 'GŻ-412' },
  render: (args) => (
    <Plate {...args} style={{ display: 'grid', gap: 4, minWidth: 240 }}>
      <span>Migrate database to Postgres 17</span>
      <span>agent · sójka-2</span>
      <span>queue 1/3</span>
    </Plate>
  ),
});

/**
 * A plate with a label alone, for a few values that need a frame but no reference.
 * @summary Label only.
 */
export const LabelOnly = meta.story({
  tags: ['!manifest'],
  args: { label: 'parameters' },
  render: (args) => (
    <Plate {...args} style={{ minWidth: 240 }}>
      <span>timeout 30 s · retries 3</span>
    </Plate>
  ),
});
