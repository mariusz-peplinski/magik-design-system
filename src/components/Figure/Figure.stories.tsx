import preview from '../../../.storybook/preview';
import appDark from '../../../docs/screenshots/app-dark.png';
import appMobile from '../../../docs/screenshots/app-mobile.png';
import siteDark from '../../../docs/screenshots/site-dark.png';
import { Figure, Frame } from './Figure.js';

const meta = preview.meta({
  component: Figure,
  subcomponents: { Frame },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'frame',
      demoOnly: { 'class:mg-mono': 'Inline Mono utility in a demo caption, not part of the figure' },
    },
  },
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
});

/**
 * A screenshot with its number and caption, framed by a 1px line and the panel radius.
 * @summary Screenshot with a number and caption.
 */
export const Screenshot = meta.story({
  tags: ['canonical'],
  args: { number: 'Fig. 2', caption: 'The run list in the app example' },
  render: (args) => (
    <Figure {...args}>
      <Frame>
        <img src={appDark} alt="The app example: a sidebar, a list of runs and a detail panel" width={1440} height={900} />
      </Frame>
    </Figure>
  ),
});

/**
 * Terminal output or a log excerpt in Mono (`variant="mono"`): it keeps its line breaks and scrolls
 * sideways instead of wrapping.
 * @summary Terminal output in a Mono frame that keeps line breaks and scrolls sideways.
 */
export const TerminalOutput = meta.story({
  tags: ['canonical'],
  args: { number: 'Fig. 4', caption: 'Terminal output in a mono frame' },
  render: (args) => (
    <Figure {...args}>
      <Frame variant="mono">{'$ npm run build\n69 components documented'}</Frame>
    </Figure>
  ),
});

/**
 * A row of shots of different shapes cut to one ratio (`crop`, 16 / 10 from the top left), each a
 * link to the full picture (`href`). A cropped Mono excerpt gets the same shape.
 * @summary Cropped linked shots (and a cropped Mono excerpt) that line up in a row.
 */
export const CroppedRow = meta.story({
  tags: ['canonical'],
  args: {},
  decorators: [(Story) => <div style={{ maxWidth: 'none' }}><Story /></div>],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px 28px', alignItems: 'start' }}>
      <Figure caption="A portrait shot, cut to 16 / 10">
        <Frame crop href={appMobile}>
          <img src={appMobile} alt="The app example at phone width" width={390} height={844} loading="lazy" />
        </Frame>
      </Figure>
      <Figure caption="A landscape one, the same shape">
        <Frame crop href={siteDark}>
          <img src={siteDark} alt="The site example, dark theme" width={1440} height={900} loading="lazy" />
        </Frame>
      </Figure>
      <Figure caption="Terminal output, cropped to the same shape">
        <Frame variant="mono" crop>
          {'$ npm run build\n69 components documented\ndist/magik.css      164 KB\ndist/magik.min.css  113 KB'}
        </Frame>
      </Figure>
    </div>
  ),
});

/**
 * A type specimen, a quoted message or UI copy, framed with padding on the panel plane in the
 * reading size (`variant="sample"`).
 * @summary Text sample (specimen, quoted copy) in a padded frame.
 */
export const TextSample = meta.story({
  tags: ['canonical'],
  args: { number: 'Fig. 3', caption: 'IBM Plex Sans 16/27, the reading size' },
  render: (args) => (
    <Figure {...args}>
      <Frame variant="sample">Zażółć gęślą jaźń. Pchnąć w tę łódź jeża lub ośm skrzyń fig.</Frame>
    </Figure>
  ),
});
