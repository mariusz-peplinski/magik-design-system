'use client';
import { forwardRef, useEffect, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';
import { Button, type ButtonSize } from '../Button/Button.js';
import { Kbd } from '../Kbd/Kbd.js';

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
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(props, ref) {
  const {
    label,
    listLabel,
    variant = 'secondary',
    size = 'sm',
    glyph,
    iconOnly = false,
    chevron = true,
    align = 'start',
    side = 'down',
    keepOpen = false,
    placement = 'auto',
    static: isStatic = false,
    onOpenChange,
    className,
    children,
    ...rest
  } = props;
  const listId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  // The script flips aria-expanded on the trigger; follow it without owning it.
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger || !onOpenChange) return;
    const observer = new MutationObserver(() => {
      onOpenChange(trigger.getAttribute('aria-expanded') === 'true');
    });
    observer.observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
    return () => observer.disconnect();
  }, [onOpenChange]);

  const listClass = cx(
    'mg-menu__list',
    align === 'end' && 'mg-menu__list--end',
    side === 'up' && 'mg-menu__list--up',
  );

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('mg-menu', isStatic && 'mg-menu--static', className)}
      data-mg-keep-open={keepOpen ? '' : undefined}
      data-mg-place={placement === 'off' ? 'off' : undefined}
    >
      {isStatic ? (
        <div className={listClass} role="menu" aria-label={listLabel ?? label}>
          {children}
        </div>
      ) : (
        <>
          <Button
            ref={triggerRef}
            variant={variant}
            size={size}
            glyph={glyph}
            iconOnly={iconOnly}
            chevron={chevron && !iconOnly}
            aria-label={iconOnly ? label : undefined}
            aria-haspopup="menu"
            // owned by js/magik.js after the first render: a constant, never from state
            aria-expanded="false"
            aria-controls={listId}
          >
            {label}
          </Button>
          <div
            className={listClass}
            role="menu"
            id={listId}
            aria-label={listLabel ?? label}
            // owned by js/magik.js after the first render: a constant, never from state
            hidden
          >
            {children}
          </div>
        </>
      )}
    </div>
  );
});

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
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(props, ref) {
  const { danger = false, shortcut, className, children, type = 'button', role = 'menuitem', ...rest } = props;
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      role={role}
      className={cx('mg-menu__item', danger && 'mg-menu__item--danger', className)}
    >
      {danger ? (
        <span>
          <span aria-hidden="true">×</span> {children}
        </span>
      ) : (
        children
      )}
      {shortcut !== undefined && (
        <>
          {' '}
          <Kbd>{shortcut}</Kbd>
        </>
      )}
    </button>
  );
});

/**
 * A line between groups of items in a `Menu`.
 *
 * @summary Divider between groups of Menu items, as before a destructive item.
 * @useWhen Setting a group of Menu items apart, such as the destructive action at the end.
 * @see docs/components.md#menu
 * @import import { MenuSeparator } from 'magik-design-system/react';
 */
export const MenuSeparator = forwardRef<HTMLSpanElement, Omit<ComponentPropsWithoutRef<'span'>, 'children'>>(function MenuSeparator(props, ref) {
  const { className, ...rest } = props;
  return <span {...rest} ref={ref} className={cx('mg-menu__sep', className)} role="separator" />;
});
