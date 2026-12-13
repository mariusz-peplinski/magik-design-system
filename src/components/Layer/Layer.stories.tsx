import preview from '../../../.storybook/preview';
import { Text } from '../Text/Text.js';
import { Layer } from './Layer.js';

const meta = preview.meta({
  component: Layer,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'layers' } },
});

/**
 * The three planes nested as an app uses them: the frame holds the panel, the panel holds the
 * raised detail. Tone and a 1px line set them apart; the padding is the layout's own.
 * @summary Frame → panel → raised, nested as in an app; tone and 1px lines, no shadows.
 */
export const Nested = meta.story({
  tags: ['canonical'],
  args: { level: 0 },
  render: (args) => (
    <Layer {...args} style={{ padding: 14 }}>
      <Text variant="label">Layer 0 · frame</Text>
      <Layer level={1} style={{ marginTop: 10, padding: 14 }}>
        <Text variant="label">Layer 1 · panel</Text>
        <Layer level={2} style={{ marginTop: 10, padding: '14px 16px' }}>
          <Text variant="label">Layer 2 · raised</Text>
          <Text variant="ui" as="p" style={{ margin: '6px 0 0', color: 'var(--mg-ink-2)' }}>
            Detail panel, dialog, menu, toast.
          </Text>
        </Layer>
      </Layer>
    </Layer>
  ),
});

/**
 * The panel plane on its own, for a list or a group of controls inside a frame of your own.
 * @summary Panel plane (level 1) for a list inside your own layout.
 */
export const Panel = meta.story({
  args: { level: 1, as: 'section', 'aria-label': 'Runs', style: { padding: 16 }, children: 'A list of runs sits on the panel plane.' },
});

/**
 * The raised plane on its own, for a detail panel of your own beside a list.
 * @summary Raised plane (level 2) for a detail panel of your own.
 */
export const Raised = meta.story({
  args: { level: 2, as: 'aside', 'aria-label': 'Run details', style: { padding: 16 }, children: 'The detail of the selected run.' },
});
