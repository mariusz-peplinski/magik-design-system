import preview from '../../../.storybook/preview';
import { Reading } from './Reading.js';

const meta = preview.meta({
  component: Reading,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'reading' } },
});

const TEXT =
  'Every run leaves a trace: who asked, which agent worked, what changed and what is still open. The log is written for the person who reads it half a year later.';

/**
 * A document section inside an app page: its running text switches to body 16/27. A site or a
 * whole document puts reading mode on `<html>` instead.
 * @summary A section in reading mode: running text at 16/27, a wider prose measure.
 */
export const Section = meta.story({
  tags: ['canonical'],
  args: { as: 'article', children: <p>{TEXT}</p> },
});

/**
 * The same paragraph in an app (14/20) and under reading mode (16/27), side by side.
 * @summary App text (14/20) next to reading mode (16/27).
 */
export const Compared = meta.story({
  tags: ['!manifest'],
  args: {},
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 28 }}>
      <div>
        <p>{TEXT}</p>
      </div>
      <Reading>
        <p>{TEXT}</p>
      </Reading>
    </div>
  ),
});
