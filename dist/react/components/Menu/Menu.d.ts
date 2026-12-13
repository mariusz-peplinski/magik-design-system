import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { type ButtonSize } from '../Button/Button.js';
export interface MenuProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
    /**
     * The trigger's visible label. With `iconOnly` it becomes the trigger's accessible name
     * (`aria-label`) instead. Ignored on a `static` menu, which has no trigger.
     */
    label: string;
    /**
     * The menu's accessible name (`aria-label` on the `role="menu"` list): what the actions act on,
     * such as "Task actions". Defaults to `label`.
     */
    listLabel?: string;
    /**
     * The trigger's weight: `secondary` (outlined) for a labelled menu, `ghost` for a quiet `…`
     * menu in a row or toolbar.
     * @default 'secondary'
     */
    variant?: 'secondary' | 'ghost';
    /**
     * The trigger's height.
     * @default 'sm'
     */
    size?: ButtonSize;
    /** A glyph on the trigger (`…` for "More actions"). Required with `iconOnly`. */
    glyph?: string;
    /**
     * A square trigger that shows only `glyph`; `label` becomes its `aria-label`. Has no chevron.
     * @default false
     */
    iconOnly?: boolean;
    /**
     * The trailing chevron of a labelled trigger. Set `false` for a trigger whose glyph already says
     * what it opens, such as the composer's `+ Attach`. An `iconOnly` trigger never has one.
     * @default true
     */
    chevron?: boolean;
    /**
     * Edge of the trigger the list lines up with. Use `end` for a menu at the right edge of a row or
     * window.
     * @default 'start'
     */
    align?: 'start' | 'end';
    /**
     * Preferred side to open on. Use `up` for a menu in a dialog footer or a composer at the bottom
     * of the screen. The script still flips the list when the other side has more room.
     * @default 'down'
     */
    side?: 'down' | 'up';
    /**
     * Keep the menu open after an item is chosen (`data-mg-keep-open`): for pickers where you switch
     * a group, then choose.
     * @default false
     */
    keepOpen?: boolean;
    /**
     * `off` leaves the list where the CSS puts it (`data-mg-place="off"`); by default js/magik.js
     * keeps the open list inside the window and any clipping ancestor.
     * @default 'auto'
     */
    placement?: 'auto' | 'off';
    /**
     * Show the list in place, always open, with no trigger (`mg-menu--static`): for documenting
     * states or a list inside a panel.
     * @default false
     */
    static?: boolean;
    /**
     * Called when js/magik.js opens or closes the list. Read only: the script owns the open state,
     * so there is no `open` prop.
     */
    onOpenChange?: (open: boolean) => void;
    /** `MenuItem` and `MenuSeparator` elements. */
    children?: ReactNode;
}
/**
 * A button that opens a list of actions. js/magik.js opens and closes it and adds the keyboard:
 * ArrowDown or ArrowUp on the trigger opens it on the first or last item, arrows, Home and End
 * move between items, Escape closes it and returns focus to the trigger. One menu is open at a
 * time, an outside click closes it, choosing an item closes it, and the open list is kept inside
 * the window.
 *
 * The open state belongs to the script: the list renders once with `hidden` and the trigger with
 * `aria-expanded="false"`, and React never writes them again. Use `onOpenChange` to follow it.
 * Without js/magik.js the trigger does nothing.
 *
 * @summary Button that opens a list of actions (role="menu"); the script supplies open/close, outside click and arrow keys.
 * @useWhen Several actions on one object sit behind one trigger: a labelled "Actions" button, or a quiet `…` in a row or toolbar.
 * @avoidWhen Choosing a value (a provider, then a model): the docs give that a listbox popup (`role="listbox"`, the chosen value `aria-selected`), which this `role="menu"` of actions does not render.
 * @alternative Button: one or two actions that fit in place.
 * @alternative Listbox and split menus (`role="listbox"`, `mg-menu--split`, not yet React components): choosing a value, such as provider → model.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it opens the menu and supplies the keyboard; without it the trigger does nothing.
 * @must Give a destructive item `danger` (red, with `×`).
 * @mustNot Control the open state from React: the script owns `hidden` and `aria-expanded`; follow `onOpenChange`.
 * @see docs/components.md#menu
 * @see docs/install.md#menus-rendered-by-a-framework
 * @import import { Menu } from 'magik-design-system/react';
 */
export declare const Menu: import("react").ForwardRefExoticComponent<MenuProps & import("react").RefAttributes<HTMLDivElement>>;
export interface MenuItemProps extends ComponentPropsWithoutRef<'button'> {
    /**
     * A destructive action: red, with `×` before the label. Put it last, after a `MenuSeparator`.
     * @default false
     */
    danger?: boolean;
    /** A one-key shortcut shown as a key cap at the end of the row (`D`). It does not bind the key. */
    shortcut?: string;
    /** The action, as a verb ("Duplicate", "Delete task"). */
    children?: ReactNode;
}
/**
 * One action in a `Menu` (`role="menuitem"`). Choosing it runs `onClick` and closes the menu
 * (unless the menu has `keepOpen`). Disabled items are skipped by the arrow keys.
 *
 * @summary One action row of a Menu; `danger` for a destructive action (red, with ×).
 * @useWhen Each action a Menu offers; `danger` for the destructive one.
 * @see docs/components.md#menu
 * @import import { MenuItem } from 'magik-design-system/react';
 */
export declare const MenuItem: import("react").ForwardRefExoticComponent<MenuItemProps & import("react").RefAttributes<HTMLButtonElement>>;
/**
 * A line between groups of items in a `Menu`.
 *
 * @summary Divider between groups of Menu items, as before a destructive item.
 * @useWhen Setting a group of Menu items apart, such as the destructive action at the end.
 * @see docs/components.md#menu
 * @import import { MenuSeparator } from 'magik-design-system/react';
 */
export declare const MenuSeparator: import("react").ForwardRefExoticComponent<Omit<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref">, "children"> & import("react").RefAttributes<HTMLSpanElement>>;
