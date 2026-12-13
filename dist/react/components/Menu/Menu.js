'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useId, useRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Button } from '../Button/Button.js';
import { Kbd } from '../Kbd/Kbd.js';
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
export const Menu = forwardRef(function Menu(props, ref) {
    const { label, listLabel, variant = 'secondary', size = 'sm', glyph, iconOnly = false, chevron = true, align = 'start', side = 'down', keepOpen = false, placement = 'auto', static: isStatic = false, onOpenChange, className, children, ...rest } = props;
    const listId = useId();
    const triggerRef = useRef(null);
    // The script flips aria-expanded on the trigger; follow it without owning it.
    useEffect(() => {
        const trigger = triggerRef.current;
        if (!trigger || !onOpenChange)
            return;
        const observer = new MutationObserver(() => {
            onOpenChange(trigger.getAttribute('aria-expanded') === 'true');
        });
        observer.observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
        return () => observer.disconnect();
    }, [onOpenChange]);
    const listClass = cx('mg-menu__list', align === 'end' && 'mg-menu__list--end', side === 'up' && 'mg-menu__list--up');
    return (_jsx("div", { ...rest, ref: ref, className: cx('mg-menu', isStatic && 'mg-menu--static', className), "data-mg-keep-open": keepOpen ? '' : undefined, "data-mg-place": placement === 'off' ? 'off' : undefined, children: isStatic ? (_jsx("div", { className: listClass, role: "menu", "aria-label": listLabel ?? label, children: children })) : (_jsxs(_Fragment, { children: [_jsx(Button, { ref: triggerRef, variant: variant, size: size, glyph: glyph, iconOnly: iconOnly, chevron: chevron && !iconOnly, "aria-label": iconOnly ? label : undefined, "aria-haspopup": "menu", "aria-expanded": "false", "aria-controls": listId, children: label }), _jsx("div", { className: listClass, role: "menu", id: listId, "aria-label": listLabel ?? label, 
                    // owned by js/magik.js after the first render: a constant, never from state
                    hidden: true, children: children })] })) }));
});
/**
 * One action in a `Menu` (`role="menuitem"`). Choosing it runs `onClick` and closes the menu
 * (unless the menu has `keepOpen`). Disabled items are skipped by the arrow keys.
 *
 * @summary One action row of a Menu; `danger` for a destructive action (red, with ×).
 * @useWhen Each action a Menu offers; `danger` for the destructive one.
 * @see docs/components.md#menu
 * @import import { MenuItem } from 'magik-design-system/react';
 */
export const MenuItem = forwardRef(function MenuItem(props, ref) {
    const { danger = false, shortcut, className, children, type = 'button', role = 'menuitem', ...rest } = props;
    return (_jsxs("button", { ...rest, ref: ref, type: type, role: role, className: cx('mg-menu__item', danger && 'mg-menu__item--danger', className), children: [danger ? (_jsxs("span", { children: [_jsx("span", { "aria-hidden": "true", children: "\u00D7" }), " ", children] })) : (children), shortcut !== undefined && (_jsxs(_Fragment, { children: [' ', _jsx(Kbd, { children: shortcut })] }))] }));
});
/**
 * A line between groups of items in a `Menu`.
 *
 * @summary Divider between groups of Menu items, as before a destructive item.
 * @useWhen Setting a group of Menu items apart, such as the destructive action at the end.
 * @see docs/components.md#menu
 * @import import { MenuSeparator } from 'magik-design-system/react';
 */
export const MenuSeparator = forwardRef(function MenuSeparator(props, ref) {
    const { className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-menu__sep', className), role: "separator" });
});
