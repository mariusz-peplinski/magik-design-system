import preview from '../../../.storybook/preview';
import { KeyValueItem, KeyValueList } from './KeyValueList.js';

const meta = preview.meta({
  component: KeyValueList,
  subcomponents: { KeyValueItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'kv' } },
});

/**
 * The facts of one run in a detail panel. Measured values (time, percent) are in Mono; names and
 * relative times stay in Sans. A value too long for its row is cut with an ellipsis.
 * @summary Facts about one object with dotted leaders; measured values in Mono.
 */
export const Default = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <KeyValueList {...args} style={{ width: '100%', maxWidth: 340 }}>
      <KeyValueItem label="Executor">agent · sójka-2</KeyValueItem>
      <KeyValueItem label="Requested by">Łukasz Dąb</KeyValueItem>
      <KeyValueItem label="Time" mono>00:12:47</KeyValueItem>
      <KeyValueItem label="When">12 min ago</KeyValueItem>
      <KeyValueItem label="Progress" mono>64%</KeyValueItem>
    </KeyValueList>
  ),
});

/**
 * Values that are addresses, lists or sentences: they wrap onto more lines instead of being cut,
 * still within 62% of the row.
 * @summary Long values (addresses, lists) that wrap instead of being cut.
 */
export const Wrap = meta.story({
  tags: ['canonical'],
  args: { wrap: true },
  render: (args) => (
    <KeyValueList {...args} style={{ width: '100%', maxWidth: 340 }}>
      <KeyValueItem label="Address">ul. Źdźbłowa 12/4, 00-950 Warszawa</KeyValueItem>
      <KeyValueItem label="Tables">faktury, klienci, żądania, płatności, zwroty</KeyValueItem>
      <KeyValueItem label="Time" mono>00:12:47</KeyValueItem>
    </KeyValueList>
  ),
});
