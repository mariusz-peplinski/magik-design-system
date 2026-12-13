// A pattern, not a component: no index.ts, so nothing here enters the package. It shows how the
// accent and the danger red are used, with the components that carry them.
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button.js';
import { Wordmark } from '../Caret/Caret.js';
import { Link } from '../Link/Link.js';
import { Status } from '../Status/Status.js';
import { TabLink, TabNav } from '../Tabs/Tabs.js';
import { Tag } from '../Tag/Tag.js';
import { Text } from '../Text/Text.js';

const meta = preview.meta({
  tags: ['!manifest'],
  parameters: { magik: { demo: 'accent-danger' } },
});

const column = { display: 'grid', gap: 14, justifyItems: 'start', alignContent: 'start' } as const;
const caption = { margin: 0, color: 'var(--mg-mute)', fontSize: 11, lineHeight: '16px', letterSpacing: '.1em', textTransform: 'uppercase' } as const;

/**
 * The accent `#ff0066` means "look here, this is current" and is rare: the caret, the selected
 * tab's line, link underlines, the focus ring (Tab to the button to see it). It is never a status,
 * never a fill behind text, never a button. Danger is the palette red, always with a glyph and a
 * word, and a destructive button is outlined.
 * @summary Where the accent goes (current, focus) and where the danger red goes (errors, destructive actions, always with × and a word).
 */
export const AccentVsDanger = meta.story({
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px 28px', alignItems: 'start' }}>
      <div style={column}>
        <p style={caption}>Accent · current</p>
        <Wordmark href="#accent-danger">gżegżółka</Wordmark>
        {/* the sliding line off, so the current tab shows its own accent line */}
        <TabNav label="Accent example" rule data-mg-indicator="off">
          <TabLink href="#accent-danger" aria-current="page">
            Runs
          </TabLink>
          <TabLink href="#accent-danger">Log</TabLink>
        </TabNav>
        <Link href="#accent-danger">A link in running text</Link>
        <Button>Tab here: focus ring</Button>
      </div>
      <div style={column}>
        <p style={caption}>Danger · palette red + glyph + word</p>
        <Status tone="error">Error</Status>
        <Button variant="danger">Delete task</Button>
        {/* the error hint on its own, as in the demo: Field renders it only under a control, and no
            component renders it alone */}
        <p className="mg-hint mg-hint--error">
          <span className="mg-mono" aria-hidden="true">
            ×
          </span>{' '}
          Error: the address needs a domain.
        </p>
        <Tag color="red">incident</Tag>
      </div>
      <div style={{ ...column, gap: 10 }}>
        <p style={caption}>Never</p>
        <Text as="p" variant="small" style={{ margin: 0, color: 'var(--mg-ink-2)' }}>
          × an accent-filled primary button
          <br />× the accent as an error or a warning
          <br />× red without a glyph and a word
          <br />× shadows, gradients, blur, glow, pills
          <br />× mono for prose
        </Text>
      </div>
    </div>
  ),
});
