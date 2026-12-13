import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, waitFor } from 'storybook/test';
import { Dialog } from '../Dialog/Dialog.js';
import { Search, SearchTrigger } from './Search.js';

const meta = preview.meta({
  component: Search,
  subcomponents: { SearchTrigger },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'search' } },
});

/**
 * Filtering a list, a table or a log in place. The label is the field's name for screen readers
 * and its placeholder; the `/` is only a hint of the key that focuses it.
 * @summary Search field with a key hint, named by its label.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { label: 'Search runs', shortcut: '/', style: { width: 280 } },
});

/**
 * The entry to the command palette in an app header or sidebar: a button that looks like a search
 * field, with the palette's shortcut. The script opens the palette named in `opens` (a bare id).
 * @summary Button styled as a search field that opens the command palette.
 */
export const Trigger = meta.story({
  tags: ['canonical'],
  render: () => <SearchTrigger opens="palette" shortcut={['Ctrl', 'K']} />,
});

const RUNS = ['migrate-db', 'backup-nightly', 'export-csv', 'migrate-logs'];

// Test harness only: a parent that owns the query and filters a list with it.
function FilterHarness() {
  const [query, setQuery] = useState('');
  const shown = RUNS.filter((r) => r.includes(query));
  return (
    <>
      <Search label="Search runs" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: 280 }} />
      <ul aria-label="Runs">
        {shown.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </>
  );
}

/**
 * A controlled search that filters a list as you type.
 * @summary Controlled search (`value` + `onChange`) filtering a list in place.
 */
export const Filtering = meta.story({
  tags: ['!manifest'],
  render: () => <FilterHarness />,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('searchbox', { name: 'Search runs' });
    await expect(field).toHaveAttribute('placeholder', 'Search runs');
    await userEvent.type(field, 'migrate');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await userEvent.clear(field);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  },
});

/**
 * Proves the delegated opener: js/magik.js opens the dialog named in `opens` on a click or on
 * Enter, and returns focus to the trigger when it closes. A `Dialog` stands in for the command
 * palette here, as it has a Close button a test can click (the palette closes on Escape, which
 * a test's untrusted events cannot fire).
 * @summary Contract test: the trigger opens its dialog through the script; focus returns on close.
 */
export const OpensPalette = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => (
    <>
      <SearchTrigger opens="search-story-palette" shortcut={['Ctrl', 'K']} />
      <Dialog
        id="search-story-palette"
        title="Command palette"
        footer={
          <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" data-mg-close="">
            Close
          </button>
        }
      />
    </>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Search, Ctrl K' });
    const dialog = canvasElement.querySelector<HTMLDialogElement>('#search-story-palette')!;

    await step('its accessible name is the visible text with the keys', async () => {
      await expect(trigger).toHaveTextContent('Search… Ctrl K');
      // the spaces between the key caps are not rendered by the flex layout
      await expect(trigger.innerText.split('\n')).toEqual(['Search…', 'Ctrl', 'K']);
      await expect(trigger).toHaveAttribute('data-mg-open', 'search-story-palette');
    });

    await step('a click opens the dialog as a modal', async () => {
      await userEvent.click(trigger);
      await expect(dialog.open).toBe(true);
      await expect(dialog.matches(':modal')).toBe(true);
    });

    await step('closing it returns focus to the trigger', async () => {
      // the script animates the close, then calls dialog.close()
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(dialog.open).toBe(false));
      await expect(trigger).toHaveFocus();
    });

    await step('Enter on the focused trigger opens it too', async () => {
      await userEvent.keyboard('{Enter}');
      await expect(dialog.open).toBe(true);
      await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(dialog.open).toBe(false));
    });
  },
});
