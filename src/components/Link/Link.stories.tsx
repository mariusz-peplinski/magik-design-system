import preview from '../../../.storybook/preview';
import { Link } from './Link.js';

const meta = preview.meta({
  component: Link,
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'links',
      demoOnly: {
        // the plain link in running text: <span class="mg-text-ui">Text with a <a>plain link</a></span>
        'class:mg-text-ui': 'Type utility around the plain-link example; foundations, not this component',
      },
    },
  },
});

/**
 * A link that reads as text, in a toolbar, a list or a panel. Ink with an accent underline that
 * thickens on hover.
 * @summary Default text link: ink with an accent underline.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { href: '#links', children: 'Search documentation' },
});

/**
 * A link in a footer or a meta line that should not compete with the content: secondary ink, the
 * underline shows only on hover.
 * @summary Quiet link for footers and meta lines.
 */
export const Quiet = meta.story({
  tags: ['canonical'],
  args: { href: '#links', quiet: true, children: 'Changelog' },
});

/**
 * A link inside running text needs no component: inside `.mg` the base styles every unclassed
 * `<a>` the same way. Use `Link` only where the link stands on its own.
 * @summary Links inside running text stay plain `<a>`: the base styles them.
 */
export const InRunningText = meta.story({
  render: () => (
    <p>
      Text with a <a href="#links">plain link</a> inside.
    </p>
  ),
});
