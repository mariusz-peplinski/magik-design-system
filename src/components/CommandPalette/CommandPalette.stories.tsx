import { useEffect, useId, useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { CommandPalette, CommandPaletteOption } from './CommandPalette.js';

const meta = preview.meta({
  component: CommandPalette,
  subcomponents: { CommandPaletteOption },
  tags: ['autodocs'],
  parameters: {
    magik: {
      demo: 'palette',
      demoOnly: { 'class:mg-keys': "The opener's shortcut: Button renders its key caps without the mg-keys group" },
    },
  },
});

/**
 * The app's commands behind Ctrl K (⌘ K on a Mac) and an opener button with `data-mg-open`.
 * Typing filters without case or diacritics, arrows move, Enter runs; `onCommand` gets the
 * command, and options with a `data-mg-toast` or `data-mg-set-theme` run that action too.
 * @summary Commands behind Ctrl K and an opener; `onCommand` receives the command that ran.
 */
export const Commands = meta.story({
  tags: ['canonical'],
  args: { label: 'Command palette', hotkey: 'mod+k' },
  render: function Render(args) {
    const id = useId();
    const [last, setLast] = useState('none');
    return (
      <>
        <Button data-mg-open={id} shortcut={['Ctrl', 'K']}>
          Open palette
        </Button>
        <p>Last command: {last}</p>
        <CommandPalette {...args} id={id} onCommand={setLast}>
          <CommandPaletteOption command="new" shortcut={['N']} data-mg-toast="Draft GŻ-413 is waiting for a description.">
            New task
          </CommandPaletteOption>
          <CommandPaletteOption command="goto-runs" shortcut={['G', 'P']} data-mg-toast="This would open Runs.">
            Go to runs
          </CommandPaletteOption>
          <CommandPaletteOption command="workspace" data-mg-toast="Switched to Pracownia Łąka.">
            Switch to Pracownia Łąka
          </CommandPaletteOption>
          <CommandPaletteOption command="theme" shortcut={['Ctrl', 'J']} data-mg-set-theme="toggle">
            Toggle theme
          </CommandPaletteOption>
          <CommandPaletteOption command="export" data-mg-toast="Exported the log as a numbered text file." data-mg-toast-tone="ok">
            Export log…
          </CommandPaletteOption>
        </CommandPalette>
      </>
    );
  },
});

/**
 * A palette whose open state lives in React, for an app that opens it from its own code (a menu
 * item, a toolbar). The hotkey, Escape and running a command still close it and report it.
 * @summary Open state in React: `open` opens it, `onOpenChange` follows the hotkey, Escape and runs.
 */
export const Controlled = meta.story({
  args: { label: 'Command palette', hotkey: 'mod+k' },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Commands…</Button>
        <CommandPalette {...args} open={open} onOpenChange={setOpen}>
          <CommandPaletteOption command="new" shortcut={['N']}>
            New task
          </CommandPaletteOption>
          <CommandPaletteOption command="goto-runs" shortcut={['G', 'P']}>
            Go to runs
          </CommandPaletteOption>
          <CommandPaletteOption command="export">Export log…</CommandPaletteOption>
        </CommandPalette>
      </>
    );
  },
});

/**
 * The palette drawn in place, for documentation: the placeholder is plain text, nothing filters.
 * @summary Static preview (`static`) for documentation pages; never for a real palette.
 */
export const Static = meta.story({
  tags: ['!manifest'],
  args: { label: 'Command palette', static: true, placeholder: 'Static preview' },
  render: (args) => (
    <CommandPalette {...args}>
      <CommandPaletteOption shortcut={['N']}>New task</CommandPaletteOption>
      <CommandPaletteOption shortcut={['G', 'P']}>Go to runs</CommandPaletteOption>
      <CommandPaletteOption>Export log…</CommandPaletteOption>
    </CommandPalette>
  ),
});

// ---------------------------------------------------------------- contract tests (not in the docs)

const visible = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>('.mg-palette__option')].filter((o) => !o.hidden).map((o) => o.textContent);
const selected = (root: HTMLElement) => root.querySelector('.mg-palette__option[aria-selected="true"]')?.textContent;

function Harness({ onOpenChange, onCommand }: { onOpenChange: (o: boolean, v: string) => void; onCommand: (c: string, o: HTMLElement) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      <CommandPalette
        label="Command palette"
        open={open}
        onOpenChange={(next, value) => {
          onOpenChange(next, value);
          setOpen(next);
        }}
        onCommand={onCommand}
      >
        <CommandPaletteOption command="new">New task</CommandPaletteOption>
        <CommandPaletteOption command="goto-runs">Go to runs</CommandPaletteOption>
        <CommandPaletteOption command="workspace">Switch to Pracownia Łąka</CommandPaletteOption>
      </CommandPalette>
    </>
  );
}

/**
 * Proves the keyboard contract: open by prop with focus in the field; typing filters without case
 * or diacritics; arrows move the selection; Enter runs it, closes the palette and reports the
 * command; the next open starts empty.
 * @summary Contract test: type to filter ("laka" finds "Łąka"), arrows move, Enter runs and closes.
 */
export const KeyboardContract = meta.story({
  tags: ['!manifest', '!autodocs'],
  args: { label: 'Command palette', onOpenChange: fn(), onCommand: fn() },
  render: (args) => <Harness onOpenChange={args.onOpenChange!} onCommand={args.onCommand!} />,
  play: async ({ canvas, canvasElement, args, userEvent, step }) => {
    const palette = canvasElement.querySelector('dialog')!;
    const input = canvas.getByRole('combobox', { hidden: true });
    await step('opens with focus in the search field and the first option selected', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
      await waitFor(() => expect(palette).toHaveAttribute('open'));
      await expect(input).toHaveFocus();
      await expect(canvas.getByRole('dialog', { name: 'Command palette' })).toBe(palette);
      await expect(selected(palette)).toBe('New task');
    });
    await step('arrows move the selection; the field points at it', async () => {
      await userEvent.keyboard('{ArrowDown}');
      await expect(selected(palette)).toBe('Go to runs');
      const option = palette.querySelector('[aria-selected="true"]')!;
      await expect(input).toHaveAttribute('aria-activedescendant', option.id);
      await userEvent.keyboard('{ArrowUp}{ArrowUp}');
      await expect(selected(palette)).toBe('Switch to Pracownia Łąka');
    });
    await step('typing filters, ignoring case and diacritics', async () => {
      await userEvent.type(input, 'LAKA');
      await expect(visible(palette)).toEqual(['Switch to Pracownia Łąka']);
      await userEvent.clear(input);
      await userEvent.type(input, 'nothing like it');
      await expect(visible(palette)).toEqual([]);
      await expect(canvas.getByText('No commands match.')).toBeVisible();
      await userEvent.clear(input);
      await userEvent.type(input, 'runs');
    });
    await step('Enter runs the option, closes the palette and reports the command', async () => {
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(args.onCommand).toHaveBeenCalledWith('goto-runs', expect.anything()));
      await waitFor(() => expect(args.onOpenChange).toHaveBeenLastCalledWith(false, 'goto-runs'));
      await expect(palette).not.toHaveAttribute('open');
    });
    await step('the next open starts with an empty field and every option', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
      await waitFor(() => expect(palette).toHaveAttribute('open'));
      await expect(input).toHaveValue('');
      await expect(visible(palette)).toHaveLength(3);
    });
  },
});

/** @summary The Commands palette, open, for the accessibility check. */
export const CommandsOpen = meta.story({
  ...Commands.input,
  tags: ['!manifest', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Open palette/ }));
    await waitFor(() => expect(canvasElement.querySelector('dialog')).toHaveAttribute('open'));
  },
});

function ChangingHarness() {
  const [open, setOpen] = useState(false);
  const [extra, setExtra] = useState(false);
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (!open) return;
    const add = setTimeout(() => setExtra(true), 900);
    const tick = setInterval(() => setTicks((n) => n + 1), 100);
    return () => {
      clearTimeout(add);
      clearInterval(tick);
    };
  }, [open]);
  return (
    <>
      <button type="button" className="mg-btn mg-btn--secondary" onClick={() => setOpen(true)}>
        Open
      </button>
      <CommandPalette label="Command palette" placeholder={`Search (${ticks})`} open={open} onOpenChange={setOpen}>
        <CommandPaletteOption command="new">New task</CommandPaletteOption>
        <CommandPaletteOption command="goto-runs">Go to runs</CommandPaletteOption>
        <CommandPaletteOption command="goto-agents">Go to agents</CommandPaletteOption>
        {extra && <CommandPaletteOption command="goto-log">Go to log</CommandPaletteOption>}
      </CommandPalette>
    </>
  );
}

/**
 * Proves the React/script contract while open: re-renders of the palette (a changing placeholder
 * every 100ms) keep the script's filter and selection; an option React adds is filtered against
 * the current query at once.
 * @summary Contract test: re-renders keep filter and selection; options added while open are filtered.
 */
export const SurvivesRerender = meta.story({
  tags: ['!manifest', '!autodocs'],
  render: () => <ChangingHarness />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const palette = canvasElement.querySelector('dialog')!;
    const input = canvas.getByRole('combobox', { hidden: true });
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }));
    await waitFor(() => expect(palette).toHaveAttribute('open'));
    await step('re-renders keep the filter and the selection', async () => {
      await userEvent.type(input, 'go to');
      await userEvent.keyboard('{ArrowDown}');
      await expect(selected(palette)).toBe('Go to agents');
      await new Promise((r) => setTimeout(r, 400));
      await expect(input.getAttribute('placeholder')).not.toBe('Search (0)');
      await expect(visible(palette)).toEqual(['Go to runs', 'Go to agents']);
      await expect(selected(palette)).toBe('Go to agents');
      await expect(input).toHaveValue('go to');
    });
    await step('an option added while open is filtered against the query', async () => {
      await waitFor(() => expect(visible(palette)).toEqual(['Go to runs', 'Go to agents', 'Go to log']));
      await userEvent.type(input, ' l');
      await expect(visible(palette)).toEqual(['Go to log']);
    });
  },
});
