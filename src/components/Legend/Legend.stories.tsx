import preview from '../../../.storybook/preview';
import { CharacterBar } from '../CharacterBar/CharacterBar.js';
import { Legend, LegendItem } from './Legend.js';

const meta = preview.meta({
  component: Legend,
  subcomponents: { LegendItem },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'legend' } },
});

/**
 * The key of a segmented bar: one entry per segment, in the bar's colours and order, each with
 * its name and value in words, so no segment is told by colour alone.
 * @summary Key under a segmented CharacterBar, same colours and order.
 */
export const WithBar = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <CharacterBar value={[4, 78, 18]} colors={['cyan', 'ink', 'violet']} cells={28} />
      <Legend {...args}>
        <LegendItem color="cyan" value="0:29">backup</LegendItem>
        <LegendItem color="ink" value="10:00">migration</LegendItem>
        <LegendItem color="violet" value="2:18">manual index</LegendItem>
      </Legend>
    </div>
  ),
});

/**
 * Planned work keyed with the open square, as the bar draws planned cells.
 * @summary Done and planned entries (`▪` and `▫`).
 */
export const Planned = meta.story({
  tags: ['!manifest'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <CharacterBar value={55} plan={25} cells={24} />
      <Legend {...args}>
        <LegendItem color="ink" value="47">done</LegendItem>
        <LegendItem color="ink" glyph="▫" value="8">queued</LegendItem>
      </Legend>
    </div>
  ),
});
