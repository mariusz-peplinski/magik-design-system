import preview from '../../../.storybook/preview';
import { Leader } from './Leader.js';

const row = { display: 'flex', alignItems: 'baseline', gap: 8 } as const;

const meta = preview.meta({
  component: Leader,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'leaders',
      demoOnly: { 'class:mg-mono': "Typography utility on the demo's time value, not part of the leader" },
    },
  },
});

/**
 * Key–value rows of your own layout: the leader fills the space between each key and its value.
 * @summary Dots between keys and values in flex rows.
 */
export const Default = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <div style={{ display: 'grid', gap: 4, maxWidth: 380 }}>
      <div style={row}>
        <span>Executor</span>
        <Leader {...args} />
        <span>agent · sójka-2</span>
      </div>
      <div style={row}>
        <span>Requested by</span>
        <Leader {...args} />
        <span>Łukasz Dąb</span>
      </div>
      <div style={row}>
        <span>Time</span>
        <Leader {...args} />
        <span>00:12:47</span>
      </div>
    </div>
  ),
});
