import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { Count } from '../Count/Count.js';
import { Tab, TabLink, TabList, TabNav, TabPanel, Tabs } from './Tabs.js';

const meta = preview.meta({
  component: Tabs,
  subcomponents: { TabList, Tab, TabPanel, TabNav, TabLink },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'tabs',
      reactOnly: {
        'class:mg-indicator': 'the sliding accent line js/magik.js inserts at init',
        'attr:aria-hidden': 'on the sliding accent line js/magik.js inserts at init',
      },
    },
  },
});

/**
 * Filters of a list, each with its own panel: the selected tab has the accent line, the counts say
 * how many items each holds, and a tab with nothing to show yet is disabled.
 * @summary Tabs over panels (filters of a list), with counts and a disabled tab.
 */
export const Default = meta.story({
  tags: ['canonical'],
  args: { defaultValue: 'all' },
  render: (args) => (
    <Tabs {...args}>
      <TabList label="Run filter" rule>
        <Tab value="all">
          All <Count>6</Count>
        </Tab>
        <Tab value="run">
          Running <Count>1</Count>
        </Tab>
        <Tab value="human">
          Need a human <Count>2</Count>
        </Tab>
        <Tab value="archived" disabled>
          Archived
        </Tab>
      </TabList>
      <TabPanel value="all">Six runs in Pracownia Źdźbło, newest first.</TabPanel>
      <TabPanel value="run">GŻ-412 · Migrate database to Postgres 17 · 64%.</TabPanel>
      <TabPanel value="human">GŻ-411 waits for review; GŻ-409 failed at 03:12.</TabPanel>
    </Tabs>
  ),
});

/**
 * Sections of one object that are pages of their own (Overview, Log, Files): links styled as
 * tabs, the current page marked with `aria-current="page"`.
 * @summary Link tabs (TabNav): each tab a page; the current one has `aria-current="page"`.
 */
export const LinkTabs = meta.story({
  tags: ['canonical'],
  render: () => (
    <TabNav label="Run sections" size="sm">
      <TabLink href="#tabs" aria-current="page">
        Overview
      </TabLink>
      <TabLink href="#tabs">Log</TabLink>
      <TabLink href="#tabs">Files</TabLink>
    </TabNav>
  ),
});

/**
 * The selected tab kept in the app's state (`value` and `onValueChange`), for example in the
 * address or a store, so other parts of the app can switch it.
 * @summary Controlled tabs: `value` + `onValueChange`, switchable from elsewhere in the app.
 */
export const Controlled = meta.story({
  tags: ['canonical'],
  render: function Render() {
    const [tab, setTab] = useState('run');
    return (
      <Tabs value={tab} onValueChange={setTab}>
        <TabList label="Run filter" rule>
          <Tab value="all">All</Tab>
          <Tab value="run">Running</Tab>
        </TabList>
        <TabPanel value="all">Six runs, newest first.</TabPanel>
        <TabPanel value="run">GŻ-412 · 64%.</TabPanel>
      </Tabs>
    );
  },
});

/** The accent line lies under `tab` (centred within a pixel), once its slide has ended. */
async function expectLineUnder(list: HTMLElement, tab: HTMLElement) {
  await waitFor(() => {
    const line = list.querySelector<HTMLElement>(':scope > .mg-indicator');
    expect(line).not.toBeNull();
    expect(line!.style.opacity).toBe('1');
    const a = line!.getBoundingClientRect();
    const b = tab.getBoundingClientRect();
    expect(Math.abs(a.left + a.width / 2 - (b.left + b.width / 2))).toBeLessThan(1.5);
  });
}

/**
 * The keyboard: arrows select and focus the next enabled tab (wrapping, skipping disabled ones),
 * Home and End jump to the ends, and the panel and the sliding line follow. Each key moves one
 * step: the component handles it and js/magik.js stands aside.
 * @summary Keyboard contract: arrows, Home, End move one step, skip disabled tabs; panel and line follow.
 */
export const KeyboardNavigation = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { defaultValue: 'all', onValueChange: fn() },
  render: Default.input.render,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const list = canvas.getByRole('tablist', { name: 'Run filter' });
    const tab = (name: RegExp) => canvas.getByRole('tab', { name });
    const shown = () => canvasElement.querySelectorAll('[role="tabpanel"]:not([hidden])');

    await step('one tab selected and focusable, its panel shown, the line under it', async () => {
      await expect(tab(/^All/)).toHaveAttribute('aria-selected', 'true');
      await expect(tab(/^All/)).toHaveAttribute('tabindex', '0');
      await expect(tab(/^Running/)).toHaveAttribute('tabindex', '-1');
      await expect(shown()).toHaveLength(1);
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: /^All/ })).toBeVisible());
      await expect(canvasElement.querySelectorAll('.mg-indicator')).toHaveLength(1);
      await expectLineUnder(list, tab(/^All/));
    });

    await step('ArrowRight selects and focuses the next tab, one step only', async () => {
      tab(/^All/).focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(tab(/^Running/)).toHaveFocus();
      await expect(tab(/^Running/)).toHaveAttribute('aria-selected', 'true');
      await expect(tab(/^All/)).toHaveAttribute('aria-selected', 'false');
      await expect(args.onValueChange).toHaveBeenCalledTimes(1);
      await expect(args.onValueChange).toHaveBeenLastCalledWith('run');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: /^Running/ })).toBeVisible());
      await expect(shown()).toHaveLength(1);
      await expectLineUnder(list, tab(/^Running/));
    });

    await step('End jumps to the last enabled tab; ArrowRight wraps past the disabled one', async () => {
      await userEvent.keyboard('{End}');
      await expect(tab(/^Need a human/)).toHaveFocus();
      await expect(tab(/^Need a human/)).toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{ArrowRight}');
      await expect(tab(/^All/)).toHaveFocus();
      await expect(tab(/^Archived/)).toHaveAttribute('aria-selected', 'false');
      await expectLineUnder(list, tab(/^All/));
    });

    await step('ArrowLeft wraps to the last enabled tab, Home returns to the first', async () => {
      await userEvent.keyboard('{ArrowLeft}');
      await expect(tab(/^Need a human/)).toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{Home}');
      await expect(tab(/^All/)).toHaveAttribute('aria-selected', 'true');
      await expect(tab(/^All/)).toHaveFocus();
    });

    await step('a click selects a tab and shows its panel', async () => {
      await userEvent.click(tab(/^Running/));
      await expect(tab(/^Running/)).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: /^Running/ })).toBeVisible());
      await expect(shown()).toHaveLength(1);
      await expectLineUnder(list, tab(/^Running/));
    });
  },
});

// Test harness only: the parent owns the value, re-renders on every request, and can refuse.
function ControlledHarness({ accept }: { accept: boolean }) {
  const [tab, setTab] = useState('all');
  const [asked, setAsked] = useState<string[]>([]);
  const [renders, setRenders] = useState(0);
  const [extra, setExtra] = useState(false);
  return (
    <>
      <Tabs
        value={tab}
        onValueChange={(v) => {
          setAsked((a) => [...a, v]);
          if (accept) setTab(v);
        }}
      >
        <TabList label="Run filter" rule>
          {extra && <Tab value="new">New runs</Tab>}
          <Tab value="all">All</Tab>
          <Tab value="run">Running</Tab>
          <Tab value="human">Need a human</Tab>
        </TabList>
        {extra && <TabPanel value="new">New runs.</TabPanel>}
        <TabPanel value="all">All runs.</TabPanel>
        <TabPanel value="run">Running runs.</TabPanel>
        <TabPanel value="human">Runs that need a human.</TabPanel>
      </Tabs>
      <p>
        Selected {tab}; asked {asked.join(' ') || 'nothing'}; render {renders}
      </p>
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setTab('human')}>
        Show the human queue
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setRenders((n) => n + 1)}>
        Re-render
      </button>{' '}
      <button type="button" className="mg-btn mg-btn--secondary mg-btn--sm" onClick={() => setExtra(true)}>
        Add a tab
      </button>
    </>
  );
}

/**
 * Proves the React/script contract under StrictMode with a controlled parent: a click selects
 * through React (the script's own write is reconciled), a value set from outside moves the tab,
 * panel and line (the attribute change alone re-measures the line), and re-renders or a tab added
 * in front keep the selection and the one line.
 * @summary Contract test: controlled tabs survive clicks, outside changes, re-renders and new tabs.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <ControlledHarness accept />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const list = canvas.getByRole('tablist', { name: 'Run filter' });
    const tab = (name: string) => canvas.getByRole('tab', { name });
    const lines = () => canvasElement.querySelectorAll('.mg-indicator');

    await step('StrictMode mounts leave one line, under the selected tab', async () => {
      await expect(lines()).toHaveLength(1);
      await expect(tab('All')).toHaveAttribute('aria-selected', 'true');
      await expectLineUnder(list, tab('All'));
    });
    const line = lines()[0];

    await step('a click selects through React', async () => {
      await userEvent.click(tab('Running'));
      await expect(canvas.getByText(/Selected run; asked run;/)).toBeInTheDocument();
      await expect(tab('Running')).toHaveAttribute('aria-selected', 'true');
      await expect(tab('All')).toHaveAttribute('aria-selected', 'false');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: 'Running' })).toBeVisible());
      await expectLineUnder(list, tab('Running'));
    });

    await step('a value set from outside moves the tab, the panel and the line', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show the human queue' }));
      await expect(tab('Need a human')).toHaveAttribute('aria-selected', 'true');
      await expect(tab('Running')).toHaveAttribute('aria-selected', 'false');
      await expect(tab('Need a human')).toHaveAttribute('tabindex', '0');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: 'Need a human' })).toBeVisible());
      await expect(canvas.queryByRole('tabpanel', { name: 'Running' })).not.toBeInTheDocument();
      await expectLineUnder(list, tab('Need a human'));
    });

    await step('re-renders keep the selection and the same line', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Re-render' }));
      await expect(canvas.getByText(/render 2/)).toBeInTheDocument();
      await expect(tab('Need a human')).toHaveAttribute('aria-selected', 'true');
      await expect(lines()).toHaveLength(1);
      await expect(lines()[0]).toBe(line);
    });

    await step('a tab added in front keeps the selection; the line re-measures', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Add a tab' }));
      await expect(tab('New runs')).toHaveAttribute('aria-selected', 'false');
      await expect(tab('Need a human')).toHaveAttribute('aria-selected', 'true');
      await expect(lines()).toHaveLength(1);
      await expect(lines()[0]).toBe(line);
      await expectLineUnder(list, tab('Need a human'));
      await expect(tab('New runs')).toHaveAttribute('aria-controls');
    });
  },
});

/**
 * A controlled parent that refuses a change keeps its tab: js/magik.js selects the clicked tab on
 * its own, and the component writes back the tab, panel and focus order React holds, even though
 * the parent re-renders with the same value.
 * @summary Contract test: a refused change leaves the old tab, panel and line in place.
 */
export const RefusedChange = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <ControlledHarness accept={false} />,
  play: async ({ canvas, userEvent, step }) => {
    const list = canvas.getByRole('tablist', { name: 'Run filter' });
    const tab = (name: string) => canvas.getByRole('tab', { name });

    await step('a click on another tab is asked for, refused, and undone', async () => {
      await userEvent.click(tab('Running'));
      await expect(canvas.getByText(/Selected all; asked run;/)).toBeInTheDocument();
      await expect(tab('All')).toHaveAttribute('aria-selected', 'true');
      await expect(tab('Running')).toHaveAttribute('aria-selected', 'false');
      await expect(tab('All')).toHaveAttribute('tabindex', '0');
      await expect(tab('Running')).toHaveAttribute('tabindex', '-1');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: 'All' })).toBeVisible());
      await expect(canvas.queryByRole('tabpanel', { name: 'Running' })).not.toBeInTheDocument();
      await expectLineUnder(list, tab('All'));
    });

    await step('a refused arrow key leaves the selection too', async () => {
      tab('All').focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(canvas.getByText(/asked run run;/)).toBeInTheDocument();
      await expect(tab('All')).toHaveAttribute('aria-selected', 'true');
      await expect(tab('Running')).toHaveAttribute('aria-selected', 'false');
      await waitFor(() => expect(canvas.getByRole('tabpanel', { name: 'All' })).toBeVisible());
    });
  },
});
