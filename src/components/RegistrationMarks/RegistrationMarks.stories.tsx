import preview from '../../../.storybook/preview';
import { Frame } from '../Figure/Figure.js';
import { Text } from '../Text/Text.js';
import { RegistrationMarks, RegistrationScope } from './RegistrationMarks.js';

// a stand-in for the important frame of the first two stories
const box = { width: 220, padding: 22, border: '1px solid var(--mg-line-strong)', borderRadius: 'var(--mg-radius-panel)', fontSize: 13 } as const;

const meta = preview.meta({
  component: RegistrationMarks,
  subcomponents: { RegistrationScope },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'reg',
      demoOnly: {
        'attr:data-mg-reg': 'The script-inserted form; the component writes the marks in the markup (the mg-reg form), which needs no script',
      },
    },
  },
  decorators: [(Story) => <div style={{ padding: 32 }}><Story /></div>],
});

/**
 * The one frame that matters most on the screen, marked on its four corners.
 * @summary Four + marks around the one important frame.
 */
export const Default = meta.story({
  tags: ['canonical'],
  render: (args) => (
    <RegistrationMarks {...args} style={box}>
      Marked in markup
    </RegistrationMarks>
  ),
});

/**
 * A frame that opens something: the marks wait tucked in and move out when it is hovered or holds
 * keyboard focus.
 * @summary Marks that appear on hover or keyboard focus.
 */
export const OnHover = meta.story({
  tags: ['canonical'],
  args: { hover: true },
  render: (args) => (
    <RegistrationMarks {...args} style={box} tabIndex={0}>
      Hover or focus me
    </RegistrationMarks>
  ),
});

/**
 * A card whose title links to the framed picture: hovering or focusing the title marks the
 * picture it opens. The picture is a cropped, linked `Frame` (out of the tab order
 * since the title is the link), wrapped by the marks because a frame clips what sits outside it.
 * @summary Card (RegistrationScope) whose title link moves the marks of its picture.
 */
export const InCard = meta.story({
  tags: ['canonical'],
  render: () => (
    <RegistrationScope as="article" style={{ display: 'grid', gap: 12, alignContent: 'start', width: 220 }}>
      <Text as="h4" variant="subhead" style={{ margin: 0 }}>
        <a href="#reg">Run list, phone width</a>
      </Text>
      <RegistrationMarks hover>
        <Frame crop href="#reg" tabIndex={-1} aria-hidden="true">
          <div style={{ height: 300, background: 'var(--mg-line)' }} />
        </Frame>
      </RegistrationMarks>
    </RegistrationScope>
  ),
});
