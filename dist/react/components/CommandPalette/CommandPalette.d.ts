import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { type OpenChangeHandler } from '../../internal/useModal.js';
export interface CommandPaletteProps extends Omit<ComponentPropsWithoutRef<'dialog'>, 'open' | 'children'> {
    /** The palette's accessible name (`aria-label` on the dialog): "Command palette". */
    label: string;
    /**
     * Whether the palette is open. Changing it opens it as a modal with an empty search
     * (`Magik.dialog.open`) or closes it (`Magik.dialog.close`). Leave it undefined for a palette
     * opened only by its `hotkey` or by `data-mg-open` openers.
     */
    open?: boolean;
    /**
     * Called when the palette opens or closes by anything other than the `open` prop: the `hotkey`,
     * an opener, Escape, the backdrop, or a command run (its `returnValue` is the command). Set your
     * `open` state here.
     */
    onOpenChange?: OpenChangeHandler;
    /**
     * Called when a person runs an option (Enter or a click), after the palette starts closing, with
     * the option's `command` (`magik:command`). Options that carry a `data-mg-*` action (a toast, a
     * theme switch, `data-mg-open`) run it as well.
     */
    onCommand?: (command: string, option: HTMLElement) => void;
    /**
     * A shortcut that toggles the palette (`data-mg-hotkey`); `"mod+k"` is Ctrl K, or ⌘ K on a Mac.
     * It works anywhere on the page while no other modal is open.
     */
    hotkey?: string;
    /**
     * The search field's placeholder.
     * @default 'Type a command or search…'
     */
    placeholder?: string;
    /**
     * The search field's accessible name.
     * @default 'Command'
     */
    inputLabel?: string;
    /**
     * The list's accessible name.
     * @default 'Commands'
     */
    listLabel?: string;
    /**
     * What the palette says when no option matches (`mg-palette__empty`).
     * @default 'No commands match.'
     */
    emptyText?: ReactNode;
    /**
     * The hints at the foot (`mg-palette__foot`, hidden from screen readers), as `<span>`s. By default
     * "↑ ↓ select" and "Enter run"; `null` leaves the foot out.
     */
    footer?: ReactNode;
    /**
     * Draw it in place (`mg-palette--static`, `role="presentation"`) with `placeholder` as plain text
     * instead of a field, for documentation. No filtering, no keys.
     * @default false
     */
    static?: boolean;
    /** `CommandPaletteOption` elements. */
    children?: ReactNode;
}
/**
 * A command palette: a modal dialog with a search field and a listbox of commands
 * (`<dialog class="mg-palette">`). js/magik.js filters the options as you type, ignoring case and
 * diacritics ("laka" finds "Łąka"); ArrowUp and ArrowDown move, Enter runs the option, Escape
 * closes it. Running an option closes the palette and fires `onCommand`.
 *
 * The filtering state belongs to the script: the field is uncontrolled and emptied on every open,
 * options get `hidden` and `aria-selected` from the script, and React never writes them. Options
 * added or removed while it is open are filtered again.
 *
 * @summary Searchable list of commands in a modal (Ctrl K); the script filters ignoring diacritics, arrows move, Enter runs.
 * @useWhen An app has many commands or places to go, and people who know them want to reach them from the keyboard.
 * @alternative Menu: a few actions on one object, behind a button.
 * @alternative Search: searching content, not running commands.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it filters, moves, runs and supplies the hotkey; without it the palette cannot even open.
 * @mustNot Control the search text or the selected option from React: the script owns them.
 * @see docs/components.md#command-palette
 * @import import { CommandPalette } from 'magik-design-system/react';
 */
export declare const CommandPalette: import("react").ForwardRefExoticComponent<CommandPaletteProps & import("react").RefAttributes<HTMLDialogElement>>;
export interface CommandPaletteOptionProps extends Omit<ComponentPropsWithoutRef<'li'>, 'children'> {
    /**
     * The command name (`data-mg-command`) that `onCommand` and the `magik:command` event receive,
     * and the palette's `returnValue`.
     */
    command?: string;
    /** Its keyboard shortcut, shown as key caps at the end of the row, one entry per key: `['G', 'P']`. It does not bind the keys. */
    shortcut?: readonly string[];
    /** The label the search matches, a verb or a place: "New task", "Go to runs". */
    children?: ReactNode;
}
/**
 * One command in a `CommandPalette` (`role="option"`). The search matches its label; Enter or a
 * click runs it. A `data-mg-*` action on it (`data-mg-toast`, `data-mg-set-theme`, `data-mg-open`)
 * runs too.
 *
 * @summary One command row of a CommandPalette: a label, an optional shortcut, a `command` name.
 * @useWhen Each command a CommandPalette offers: a label, an optional shortcut, a command name.
 * @see docs/components.md#command-palette
 * @import import { CommandPaletteOption } from 'magik-design-system/react';
 */
export declare const CommandPaletteOption: import("react").ForwardRefExoticComponent<CommandPaletteOptionProps & import("react").RefAttributes<HTMLLIElement>>;
