import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Pager } from './Pager.js';

const meta = preview.meta({
  component: Pager,
  tags: ['autodocs'],
  parameters: { magik: { demo: 'pager' } },
});

/**
 * The first page of a list: the ← is disabled, → goes on.
 * @summary First page of a list: "1–6 of 48", ← disabled.
 */
export const FirstPage = meta.story({
  tags: ['canonical'],
  args: { page: 1, pageSize: 6, total: 48 },
});

/**
 * A pager kept in the app's state: `page` and `onPageChange`.
 * @summary Controlled pager: `page` + `onPageChange` step through the list.
 */
export const Controlled = meta.story({
  tags: ['canonical'],
  render: function Render() {
    const [page, setPage] = useState(2);
    return <Pager page={page} pageSize={6} total={48} onPageChange={setPage} />;
  },
});

/**
 * The range in the product's language, given as children.
 * @summary Own range text in another language: "7–12 z 48".
 */
export const OwnLabel = meta.story({
  tags: ['!manifest'],
  args: { page: 2, pageSize: 6, total: 48, previousLabel: 'Poprzednia strona', nextLabel: 'Następna strona', children: '7–12 z 48' },
});

/**
 * Keyboard and pointer: the arrows step through the pages and disable at the ends.
 * @summary Interaction test: arrows step pages and disable at the first and the last page.
 */
export const Stepping = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { page: 7, pageSize: 6, total: 48, onPageChange: fn() },
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return (
      <Pager
        {...args}
        page={page}
        onPageChange={(p) => {
          args.onPageChange?.(p);
          setPage(p);
        }}
      />
    );
  },
  play: async ({ canvas, args, userEvent }) => {
    const next = canvas.getByRole('button', { name: 'Next page' });
    const previous = canvas.getByRole('button', { name: 'Previous page' });
    await expect(canvas.getByText('37–42 of 48')).toBeInTheDocument();
    await userEvent.click(next);
    await expect(args.onPageChange).toHaveBeenLastCalledWith(8);
    await expect(canvas.getByText('43–48 of 48')).toBeInTheDocument();
    await expect(next).toBeDisabled();
    previous.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('37–42 of 48')).toBeInTheDocument();
    await expect(next).toBeEnabled();
  },
});
