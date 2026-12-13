<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/CommandPalette/CommandPalette.tsx or its stories. -->
# CommandPalette

Searchable list of commands in a modal (Ctrl K); the script filters ignoring diacritics, arrows move, Enter runs.

`import { CommandPalette } from 'magik-design-system/react';` · group: Overlays · Storybook id: `components-commandpalette`

A command palette: a modal dialog with a search field and a listbox of commands (`<dialog class="mg-palette">`).

## Use when

- An app has many commands or places to go, and people who know them want to reach them from the keyboard.

## Alternatives

- **Menu**: a few actions on one object, behind a button.
- **Search**: searching content, not running commands.

## Rules

- MUST: Load js/magik.js once in the app (`import 'magik-design-system'`): it filters, moves, runs and supplies the hotkey; without it the palette cannot even open.
- MUST NOT: Control the search text or the selected option from React: the script owns them.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label (required) | `string` |  | The palette's accessible name (`aria-label` on the dialog): "Command palette". |
| open | `boolean` |  | Whether the palette is open. |
| onOpenChange | `OpenChangeHandler` |  | Called when the palette opens or closes by anything other than the `open` prop: the `hotkey`, an opener, Escape, the backdrop, or a command run (its `returnValue` is the command). |
| onCommand | `(command: string, option: HTMLElement) => void` |  | Called when a person runs an option (Enter or a click), after the palette starts closing, with the option's `command` (`magik:command`). |
| hotkey | `string` |  | A shortcut that toggles the palette (`data-mg-hotkey`); `"mod+k"` is Ctrl K, or ⌘ K on a Mac. |
| placeholder | `string` | `'Type a command or search…'` | The search field's placeholder. |
| inputLabel | `string` | `'Command'` | The search field's accessible name. |
| listLabel | `string` | `'Commands'` | The list's accessible name. |
| emptyText | `ReactNode` | `'No commands match.'` | What the palette says when no option matches (`mg-palette__empty`). |
| footer | `ReactNode` | `(   <>     <span>       <Kbd>↑</Kbd>       <Kbd>↓</Kbd> select     </span>     <span>       <Kbd>Enter</Kbd> run     </span>   </> )` | The hints at the foot (`mg-palette__foot`, hidden from screen readers), as `<span>`s. |
| static | `boolean` | `false` | Draw it in place (`mg-palette--static`, `role="presentation"`) with `placeholder` as plain text instead of a field, for documentation. |
| children | `ReactNode` |  | `CommandPaletteOption` elements. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Commands

Commands behind Ctrl K and an opener; `onCommand` receives the command that ran.

```tsx
const Commands = () => {
  const id = useId();
  const [last, setLast] = useState('none');
  return (
    <>
      <Button data-mg-open={id} shortcut={['Ctrl', 'K']}>
        Open palette
      </Button>
      <p>Last command: {last}</p>
      <CommandPalette
        label="Command palette"
        hotkey="mod+k"
        id={id}
        onCommand={setLast}
      >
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
};
```

### Controlled

Open state in React: `open` opens it, `onOpenChange` follows the hotkey, Escape and runs.

```tsx
const Controlled = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Commands…</Button>
      <CommandPalette
        label="Command palette"
        hotkey="mod+k"
        open={open}
        onOpenChange={setOpen}
      >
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
};
```

## More stories

- Static: Static preview (`static`) for documentation pages; never for a real palette. (variant, no snippet)
- Keyboard Contract: Contract test: type to filter ("laka" finds "Łąka"), arrows move, Enter runs and closes. (variant, no snippet)
- Commands Open: The Commands palette, open, for the accessibility check. (variant, no snippet)
- Survives Rerender: Contract test: re-renders keep filter and selection; options added while open are filtered. (variant, no snippet)

## CommandPaletteOption

One command row of a CommandPalette: a label, an optional shortcut, a `command` name.

`import { CommandPaletteOption } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| command | `string` |  | The command name (`data-mg-command`) that `onCommand` and the `magik:command` event receive, and the palette's `returnValue`. |
| shortcut | `readonly string[]` |  | Its keyboard shortcut, shown as key caps at the end of the row, one entry per key: `['G', 'P']`. |
| children | `ReactNode` |  | The label the search matches, a verb or a place: "New task", "Go to runs". |

## Classes

Renders `mg-btn`, `mg-btn--secondary`, `mg-caret`, `mg-kbd`, `mg-palette`, `mg-palette__empty`, `mg-palette__foot`, `mg-palette__input`, `mg-palette__keys`, `mg-palette__label`, `mg-palette__list`, `mg-palette__option`, `mg-palette__search`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#command-palette
