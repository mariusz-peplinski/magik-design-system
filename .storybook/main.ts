import { defineMain } from '@storybook/react-vite/node';
import remarkGfm from 'remark-gfm';

// MAGIK_SB_ONLY="Button,Menu" limits the build (and the Vitest run) to those component folders;
// add "mdx" to keep the stand-alone docs pages. For working on a few components while others are
// mid-edit: one broken stories file elsewhere would otherwise fail the whole build.
const only = (process.env.MAGIK_SB_ONLY ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const mdx = '../stories/**/*.mdx';
const stories = only.length
  ? [
      ...(only.includes('mdx') ? [mdx] : []),
      ...only
        .filter((name) => name !== 'mdx')
        .map((name) => ({ directory: `../src/components/${name}`, files: '*.stories.tsx', titlePrefix: 'Components' })),
    ]
  : [
      // stand-alone docs pages (foundations, guides): stories/**/*.mdx
      mdx,
      // one stories file per component, next to it; titles come from the path:
      // src/components/Button/Button.stories.tsx -> "Components/Button"
      { directory: '../src/components', files: '**/*.stories.tsx', titlePrefix: 'Components' },
    ];

export default defineMain({
  stories,
  addons: [
    // GitHub-flavoured Markdown in the MDX pages: without it a `| table |` renders as text
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-mcp',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
  ],
  // every story renders inside <StrictMode>: effects run twice on mount, which is how the
  // React/magik.js bridge has to survive in apps too
  framework: { name: '@storybook/react-vite', options: { strictMode: true } },
});
