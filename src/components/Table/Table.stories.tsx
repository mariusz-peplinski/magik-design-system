import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { CharacterBar } from '../CharacterBar/CharacterBar.js';
import { Status } from '../Status/Status.js';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableMono, TableRow, TableRowButton } from './Table.js';

const meta = preview.meta({
  component: Table,
  subcomponents: { TableHead, TableBody, TableRow, TableHeaderCell, TableCell, TableRowButton, TableMono },
  tags: ['autodocs'],
  parameters: { magik: { demo: 'table' } },
});

/**
 * A list of records to scan and open: rows react to the pointer, the current row sits on the
 * raised plane, and js/magik.js moves it with a click or ↑ ↓ j k. Below 640px the rows turn into
 * cards. Mark the row that starts as current with `defaultCurrent`.
 * @summary Runs to scan and open: current row moved by click and ↑ ↓ j k; cards when narrow.
 */
export const Interactive = meta.story({
  tags: ['canonical'],
  args: {
    caption: 'Runs in Pracownia Źdźbło. Choose a row to see its details.',
    interactive: true,
    fixed: true,
    cards: true,
    select: true,
    columnWidths: [96, undefined, 150, 112],
  },
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>ID</TableHeaderCell>
          <TableHeaderCell>Task</TableHeaderCell>
          <TableHeaderCell>Executor</TableHeaderCell>
          <TableHeaderCell>When</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow defaultCurrent data-id="GŻ-412">
          <TableCell variant="id">GŻ-412</TableCell>
          <TableCell card="title"><TableRowButton>Migrate database to Postgres 17</TableRowButton></TableCell>
          <TableCell card="meta">agent · sójka-2</TableCell>
          <TableCell variant="meta" card="meta">12 min ago</TableCell>
        </TableRow>
        <TableRow data-id="GŻ-411">
          <TableCell variant="id">GŻ-411</TableCell>
          <TableCell card="title"><TableRowButton>Review PR: “diacritics in search”</TableRowButton></TableCell>
          <TableCell card="meta">Zofia Żak</TableCell>
          <TableCell variant="meta" card="meta">1 h ago</TableCell>
        </TableRow>
        <TableRow data-id="GŻ-409">
          <TableCell variant="id">GŻ-409</TableCell>
          <TableCell card="title"><TableRowButton>Night invoice export</TableRowButton></TableCell>
          <TableCell card="meta">agent · puchacz</TableCell>
          <TableCell variant="meta" card="meta">today, 03:12</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
});

/**
 * Figures to read, not records to open: no hover, no current row. Number columns, header
 * included, are right-aligned in tabular figures.
 * @summary Read-only table of figures: right-aligned numbers, no selection.
 */
export const Figures = meta.story({
  args: { caption: 'Invoices exported per month' },
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Month</TableHeaderCell>
          <TableHeaderCell variant="num">Invoices</TableHeaderCell>
          <TableHeaderCell variant="num">Failed</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>October</TableCell>
          <TableCell variant="num">1 204</TableCell>
          <TableCell variant="num">3</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>November</TableCell>
          <TableCell variant="num">1 377</TableCell>
          <TableCell variant="num">0</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
});

/**
 * Showing the details of the current row: follow `onRowSelect` and keep the chosen record in your
 * own state. There is no need to write `aria-current` back from that state: js/magik.js has moved it.
 * @summary Follow the current row with `onRowSelect` (master–detail) without owning `aria-current`.
 */
export const FollowSelection = meta.story({
  args: { caption: 'Runs. Choose a row to see its details.', interactive: true, select: true },
  render: function FollowSelection(args) {
    const [current, setCurrent] = useState('GŻ-412');
    return (
      <>
        <Table {...args} onRowSelect={({ row }) => setCurrent(row.dataset.id ?? '')}>
          <TableHead>
            <TableRow>
              <TableHeaderCell>ID</TableHeaderCell>
              <TableHeaderCell>Task</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow defaultCurrent data-id="GŻ-412">
              <TableCell variant="id">GŻ-412</TableCell>
              <TableCell card="title"><TableRowButton>Migrate database to Postgres 17</TableRowButton></TableCell>
            </TableRow>
            <TableRow data-id="GŻ-409">
              <TableCell variant="id">GŻ-409</TableCell>
              <TableCell card="title"><TableRowButton>Night invoice export</TableRowButton></TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p>Details of {current}</p>
      </>
    );
  },
});

/**
 * The run list of the demo: a `Status` label and a `CharacterBar` with its percentage in the
 * cells, as in the demo.
 * @summary The documented run list with status labels, bars and percentages.
 */
export const RunsWithStatus = meta.story({
  tags: ['canonical', '!manifest'],
  args: { ...Interactive.input.args, columnWidths: [96, undefined, 150, 144, 132, 112] },
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <TableRow>
          <TableHeaderCell>ID</TableHeaderCell>
          <TableHeaderCell>Task</TableHeaderCell>
          <TableHeaderCell>Executor</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Progress</TableHeaderCell>
          <TableHeaderCell>When</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow defaultCurrent>
          <TableCell variant="id">GŻ-412</TableCell>
          <TableCell card="title"><TableRowButton>Migrate database to Postgres 17</TableRowButton></TableCell>
          <TableCell card="meta">agent · sójka-2</TableCell>
          <TableCell card="end">
            <Status tone="run">Running</Status>
          </TableCell>
          <TableCell card="meta">
            <CharacterBar value={64} cells={6} />{' '}
            <TableMono>64%</TableMono>
          </TableCell>
          <TableCell variant="meta" card="meta">12 min ago</TableCell>
        </TableRow>
        <TableRow>
          <TableCell variant="id">GŻ-411</TableCell>
          <TableCell card="title"><TableRowButton>Review PR: “diacritics in search”</TableRowButton></TableCell>
          <TableCell card="meta">Zofia Żak</TableCell>
          <TableCell card="end">
            <Status tone="review">In review</Status>
          </TableCell>
          <TableCell card="meta">—</TableCell>
          <TableCell variant="meta" card="meta">1 h ago</TableCell>
        </TableRow>
        <TableRow>
          <TableCell variant="id">GŻ-409</TableCell>
          <TableCell card="title"><TableRowButton>Night invoice export</TableRowButton></TableCell>
          <TableCell card="meta">agent · puchacz</TableCell>
          <TableCell card="end">
            <Status tone="error">Error</Status>
          </TableCell>
          <TableCell card="meta">—</TableCell>
          <TableCell variant="meta" card="meta">today, 03:12</TableCell>
        </TableRow>
        <TableRow>
          <TableCell variant="id">GŻ-408</TableCell>
          <TableCell card="title"><TableRowButton>Update dependencies (week 49)</TableRowButton></TableCell>
          <TableCell card="meta">agent · sójka-1</TableCell>
          <TableCell card="end">
            <Status tone="done">Done</Status>
          </TableCell>
          <TableCell card="meta">
            <CharacterBar value={100} cells={6} />{' '}
            <TableMono>100%</TableMono>
          </TableCell>
          <TableCell variant="meta" card="meta">yesterday</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
});

/**
 * The same runs in a container narrower than 640px: each row is a card, the title first and full
 * width, the meta cells small under it.
 * @summary Rows as cards in a container narrower than 640px.
 */
export const Cards = meta.story({
  tags: ['!manifest'],
  args: Interactive.input.args,
  decorators: [(Story) => <div style={{ maxWidth: 420 }}><Story /></div>],
  render: Interactive.input.render,
});

const currentRows = (root: HTMLElement) => [...root.querySelectorAll('tbody > tr[aria-current="true"]')];

/**
 * Keyboard contract: from a row, ↓ and j move the current row down, ↑ and k up; a click on any
 * cell makes its row current. The script focuses the row's button and `onRowSelect` reports
 * each move.
 * @summary Keyboard contract: ↓ j / ↑ k move the current row, a click selects, onRowSelect reports.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { ...Interactive.input.args, onRowSelect: fn() },
  render: Interactive.input.render,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const rows = [...canvasElement.querySelectorAll<HTMLTableRowElement>('tbody > tr')];
    const buttons = canvas.getAllByRole('button');
    const [r0, r1, r2] = rows as [HTMLTableRowElement, HTMLTableRowElement, HTMLTableRowElement];

    await step('the first row starts as current', async () => {
      await expect(currentRows(canvasElement)).toEqual([r0]);
    });

    await step('ArrowDown moves the current row down and focuses its button', async () => {
      buttons[0]!.focus();
      await userEvent.keyboard('{ArrowDown}');
      await expect(currentRows(canvasElement)).toEqual([r1]);
      await expect(buttons[1]).toHaveFocus();
      await expect(args.onRowSelect).toHaveBeenLastCalledWith({ row: r1, previous: r0 }, expect.anything());
    });

    await step('j moves down, k moves up', async () => {
      await userEvent.keyboard('j');
      await expect(currentRows(canvasElement)).toEqual([r2]);
      await userEvent.keyboard('k');
      await expect(currentRows(canvasElement)).toEqual([r1]);
      await expect(args.onRowSelect).toHaveBeenLastCalledWith({ row: r1, previous: r2 }, expect.anything());
    });

    await step('a click on any cell makes its row current', async () => {
      await userEvent.click(r2.cells[0]!);
      await expect(currentRows(canvasElement)).toEqual([r2]);
      await expect(args.onRowSelect).toHaveBeenCalledTimes(4);
    });
  },
});

// Test harness only: the parent re-renders on every selection, as a master–detail view does.
function RerenderHarness({ controlled }: { controlled: boolean }) {
  const [selected, setSelected] = useState('GŻ-412');
  const [renders, setRenders] = useState(0);
  const ids = ['GŻ-412', 'GŻ-411', 'GŻ-409'];
  return (
    <>
      <Table caption="Runs" interactive select onRowSelect={({ row }) => setSelected(row.dataset.id ?? '')}>
        <TableBody>
          {ids.map((id) => (
            <TableRow
              key={id}
              data-id={id}
              {...(controlled ? { 'aria-current': selected === id ? 'true' : undefined } : { defaultCurrent: id === 'GŻ-412' })}
            >
              <TableCell variant="id">{id}</TableCell>
              <TableCell card="title"><TableRowButton>Open {id}</TableRowButton></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p>Selected {selected}, render {renders}</p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>
    </>
  );
}

/**
 * Proves the React/script contract: with `defaultCurrent`, a parent that re-renders on
 * `onRowSelect` (and for any other reason) leaves the current row where the script put it.
 * @summary Contract test: parent re-renders keep the row the script made current.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness controlled={false} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const row = (id: string) => canvasElement.querySelector(`tbody > tr[data-id="${id}"]`);
    await userEvent.click(canvas.getByRole('button', { name: 'Open GŻ-409' }));
    await expect(canvas.getByText(/Selected GŻ-409/)).toBeInTheDocument();
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-409')]);
    await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-409')]);
    canvas.getByRole('button', { name: 'Open GŻ-409' }).focus();
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(canvas.getByText(/Selected GŻ-411/)).toBeInTheDocument());
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-411')]);
  },
});

/**
 * Checks the other model: `aria-current` written from parent state that follows `onRowSelect`
 * agrees with the script, so the two never leave two current rows. `defaultCurrent` stays the
 * documented way, because state that does not follow every move would disagree with the DOM.
 * @summary Contract test: aria-current from state that follows onRowSelect does not fight the script.
 */
export const ControlledFollowsScript = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <RerenderHarness controlled />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const row = (id: string) => canvasElement.querySelector(`tbody > tr[data-id="${id}"]`);
    await userEvent.click(canvas.getByRole('button', { name: 'Open GŻ-411' }));
    await expect(canvas.getByText(/Selected GŻ-411/)).toBeInTheDocument();
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-411')]);
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(canvas.getByText(/Selected GŻ-409/)).toBeInTheDocument());
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-409')]);
    await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
    await expect(currentRows(canvasElement)).toEqual([row('GŻ-409')]);
  },
});
