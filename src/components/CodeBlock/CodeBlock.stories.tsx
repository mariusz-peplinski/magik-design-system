import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, spyOn, waitFor } from 'storybook/test';
import { CodeBlock, CodeLine, CodeToken } from './CodeBlock.js';

const meta = preview.meta({
  component: CodeBlock,
  subcomponents: { CodeLine, CodeToken },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'code' } },
});

/**
 * Code someone will read and copy, in documentation or a long answer: a caption with the language
 * and what the code does, numbered lines, syntax colours and a Copy button.
 * @summary Numbered, coloured code with a caption and a Copy button.
 */
export const Numbered = meta.story({
  tags: ['canonical'],
  args: { caption: 'JavaScript · query normalisation' },
  render: (args) => (
    <CodeBlock {...args}>
      <CodeLine><CodeToken kind="comment">// fold a query before comparing</CodeToken></CodeLine>
      <CodeLine>
        <CodeToken kind="keyword">const</CodeToken> <CodeToken kind="function">fold</CodeToken> = (<CodeToken kind="variable">text</CodeToken>){' '}
        <CodeToken kind="keyword">=&gt;</CodeToken> <CodeToken kind="variable">text</CodeToken>
      </CodeLine>
      <CodeLine>  .<CodeToken kind="function">normalize</CodeToken>(<CodeToken kind="string">"NFD"</CodeToken>)</CodeLine>
      <CodeLine>  .<CodeToken kind="function">replace</CodeToken>(<CodeToken kind="string">{'/[\\u0300-\\u036f]/g'}</CodeToken>, <CodeToken kind="string">""</CodeToken>)</CodeLine>
      <CodeLine>  .<CodeToken kind="function">replace</CodeToken>(<CodeToken kind="string">/ł/g</CodeToken>, <CodeToken kind="string">"l"</CodeToken>)</CodeLine>
      <CodeLine>  .<CodeToken kind="function">toLowerCase</CodeToken>();</CodeLine>
      <CodeLine />
      <CodeLine>
        <CodeToken kind="function">fold</CodeToken>(<CodeToken kind="string">"Zażółć gęślą jaźń"</CodeToken>);{' '}
        <CodeToken kind="comment">// → "zazolc gesla jazn"</CodeToken>
      </CodeLine>
    </CodeBlock>
  ),
});

/**
 * A command inside a chat answer, card or dialog: the compact block with a 30px caption, tighter
 * text and an extra-small Copy button.
 * @summary Compact block for a command in a chat answer, card or dialog.
 */
export const Compact = meta.story({
  tags: ['canonical'],
  args: { caption: 'shell', compact: true, children: 'npm run build' },
});

/**
 * Output to read, not to copy: the caption holds the source on the left and a measured meta (exit
 * code, duration) on the right, with no button.
 * @summary Command output: source and exit code in the caption, no copy button.
 */
export const Output = meta.story({
  tags: ['canonical'],
  args: { caption: 'stdout · sójka-2', meta: 'exit 0 · 1.4 s', copy: false, compact: true, children: '59 tables copied, 0 skipped' },
});

// Test harness only: a parent that re-renders and can change the label.
function CopyHarness() {
  const [renders, setRenders] = useState(0);
  const [label, setLabel] = useState('Copy');
  return (
    <>
      <CodeBlock caption="shell" copyLabel={label} codeId=":r0:">
        <CodeLine>npm ci</CodeLine>
        <CodeLine>npm run build</CodeLine>
      </CodeBlock>
      <p>render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setLabel('Copy code')}>
        Rename
      </button>
    </>
  );
}

/**
 * Proves the React/script contract of the copy button: js/magik.js copies the text of the
 * `<code>` (lines joined with line breaks) through the generated (or given) id, escaped as a selector, swaps the label for "Copied"
 * and back, and parent re-renders neither break the swap nor throw.
 * @summary Contract test: Copy copies every line, reads Copied, survives re-renders.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <CopyHarness />,
  play: async ({ canvas, userEvent, step }) => {
    const write = spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    try {
      const copy = canvas.getByRole('button', { name: 'Copy' });

      await step('Copy copies the code element, line breaks included', async () => {
        // an id as React 18's useId writes it: the selector must be escaped
        await expect(copy).toHaveAttribute('data-mg-copy', '#\\:r0\\:');
        await expect(document.querySelector(copy.getAttribute('data-mg-copy')!)).toBe(canvas.getByText(/npm ci/).closest('code'));
        await userEvent.click(copy);
        await expect(write).toHaveBeenCalledWith('npm ci\nnpm run build');
        await waitFor(() => expect(copy).toHaveTextContent('Copied'));
      });

      await step('a parent re-render while it reads Copied leaves it alone', async () => {
        await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
        await expect(canvas.getByText('render 1')).toBeInTheDocument();
        await expect(copy).toHaveTextContent('Copied');
      });

      await step('the label comes back after 1.6 s and a later rename still shows', async () => {
        await waitFor(() => expect(copy).toHaveTextContent(/^Copy$/), { timeout: 2500 });
        await userEvent.click(canvas.getByRole('button', { name: 'Rename' }));
        await expect(copy).toHaveTextContent('Copy code');
        await userEvent.click(copy);
        await waitFor(() => expect(copy).toHaveTextContent('Copied'));
        await waitFor(() => expect(copy).toHaveTextContent('Copy code'), { timeout: 2500 });
      });
    } finally {
      write.mockRestore();
    }
  },
});
