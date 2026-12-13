'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, forwardRef, useContext, useEffect, useId, useRef, } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { useModal } from '../../internal/useModal.js';
import { Caret } from '../Caret/Caret.js';
import { Kbd } from '../Kbd/Kbd.js';
const StaticContext = createContext(false);
/** The default hints at the foot: the keys that move and run. */
const HINTS = (_jsxs(_Fragment, { children: [_jsxs("span", { children: [_jsx(Kbd, { children: "\u2191" }), _jsx(Kbd, { children: "\u2193" }), " select"] }), _jsxs("span", { children: [_jsx(Kbd, { children: "Enter" }), " run"] })] }));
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
export const CommandPalette = forwardRef(function CommandPalette(props, ref) {
    const { label, open, onOpenChange, onCommand, hotkey, placeholder = 'Type a command or search…', inputLabel = 'Command', listLabel = 'Commands', emptyText = 'No commands match.', footer = HINTS, static: isStatic = false, className, children, ...rest } = props;
    const listId = useId();
    const paletteRef = useRef(null);
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const mergedRef = useMergedRefs(ref, paletteRef);
    useModal(paletteRef, open, onOpenChange, !isStatic);
    const commandRef = useRef(onCommand);
    commandRef.current = onCommand;
    useEffect(() => {
        const p = paletteRef.current;
        if (!p)
            return;
        const run = (e) => {
            const { command, option } = e.detail;
            commandRef.current?.(command, option);
        };
        p.addEventListener('magik:command', run);
        return () => p.removeEventListener('magik:command', run);
    }, []);
    // options React adds or removes are not filtered by the script until the next keystroke: let
    // its own input listener run the filter again (it reads the field, so the query is kept)
    useEffect(() => {
        const list = listRef.current;
        const input = inputRef.current;
        if (!list || !input)
            return;
        const observer = new MutationObserver(() => {
            if (paletteRef.current?.open)
                input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        observer.observe(list, { childList: true });
        return () => observer.disconnect();
    }, []);
    const foot = footer !== null && footer !== undefined && footer !== false && (_jsx("div", { className: "mg-palette__foot", "aria-hidden": isStatic ? undefined : 'true', children: footer }));
    if (isStatic) {
        return (_jsx(StaticContext.Provider, { value: true, children: _jsxs("div", { ...rest, className: cx('mg-palette', 'mg-palette--static', className), role: "presentation", children: [_jsxs("div", { className: "mg-palette__search", children: [_jsx(Caret, {}), _jsx("span", { className: "mg-palette__placeholder", children: placeholder }), _jsx(Kbd, { children: "Esc" })] }), _jsx("ul", { className: "mg-palette__list", children: children }), foot] }) }));
    }
    return (_jsxs("dialog", { ...rest, ref: mergedRef, className: cx('mg-palette', className), "aria-label": label, "data-mg-hotkey": hotkey, children: [_jsxs("div", { className: "mg-palette__search", children: [_jsx(Caret, {}), _jsx("input", { ref: inputRef, className: "mg-palette__input", type: "text", role: "combobox", "aria-expanded": "true", "aria-controls": listId, "aria-autocomplete": "list", "aria-label": inputLabel, placeholder: placeholder, autoComplete: "off", spellCheck: false }), _jsx(Kbd, { "aria-hidden": "true", children: "Esc" })] }), _jsx("ul", { ref: listRef, className: "mg-palette__list", id: listId, role: "listbox", "aria-label": listLabel, children: children }), _jsx("p", { className: "mg-palette__empty", hidden: true, children: emptyText }), foot] }));
});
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
export const CommandPaletteOption = forwardRef(function CommandPaletteOption(props, ref) {
    const { command, shortcut, className, children, ...rest } = props;
    const isStatic = useContext(StaticContext);
    return (_jsxs("li", { ...rest, ref: ref, className: cx('mg-palette__option', className), role: isStatic ? undefined : 'option', "data-mg-command": command, children: [_jsx("span", { className: "mg-palette__label", children: children }), shortcut !== undefined && shortcut.length > 0 && (_jsx("span", { className: "mg-palette__keys", "aria-hidden": isStatic ? undefined : 'true', children: shortcut.map((key, i) => (_jsx(Kbd, { children: key }, `${key}-${i}`))) }))] }));
});
