'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Kbd } from '../Kbd/Kbd.js';
/**
 * A search field with an optional key hint. It is a native `<input type="search">`: `value` and
 * `onChange` (controlled) or `defaultValue` (uncontrolled) work as usual; the browser's own clear
 * button is hidden.
 *
 * @summary Search field (native type="search") with an optional key hint such as `/`.
 * @useWhen People filter or search a list, a table or a log in place.
 * @alternative SearchTrigger: a button that looks like a search field and opens the command palette.
 * @alternative Input: a filter that is not a search, inside a Field with a visible label.
 * @see docs/components.md#search
 * @import import { Search } from 'magik-design-system/react';
 */
export const Search = forwardRef(function Search(props, ref) {
    const { label, shortcut, placeholder, className, style, ...rest } = props;
    return (_jsxs("div", { className: cx('mg-search', className), style: style, children: [_jsx("input", { ...rest, ref: ref, type: "search", className: "mg-input", placeholder: placeholder ?? label, "aria-label": label }), shortcut !== undefined && (_jsx(Kbd, { "aria-hidden": "true", children: shortcut }))] }));
});
/**
 * A button that looks like a search field and opens the command palette. Clicking it opens the
 * palette named in `opens` through js/magik.js; without the script it does nothing.
 *
 * Its accessible name is the label and the keys ("Search, Ctrl K"), not "Search, shortcut
 * Ctrl K" as in the HTML docs: the name must contain the visible text, key caps included, which
 * the documented name does not (axe `label-content-name-mismatch`).
 *
 * @summary Button styled as a search field that opens the command palette (`opens="palette"`, a bare id).
 * @useWhen An app has a command palette: put this trigger in the header or sidebar.
 * @alternative Search: a real search field that filters in place.
 * @must Load js/magik.js once in the app (`import 'magik-design-system'`): it opens the palette; without it the trigger does nothing.
 * @see docs/components.md#search
 * @see docs/components.md#command-palette
 * @import import { SearchTrigger } from 'magik-design-system/react';
 */
export const SearchTrigger = forwardRef(function SearchTrigger(props, ref) {
    const { opens, label = 'Search', shortcut, type = 'button', className, ...rest } = props;
    const keys = shortcut ?? [];
    return (_jsxs("button", { ...rest, ref: ref, type: type, className: cx('mg-search-trigger', className), "data-mg-open": opens, "aria-label": rest['aria-label'] ?? (keys.length ? `${label}, ${keys.join(' ')}` : undefined), children: [_jsxs("span", { className: "mg-search-trigger__text", children: [label, "\u2026"] }), keys.map((key, i) => (_jsxs(Fragment, { children: [' ', _jsx(Kbd, { children: key })] }, `${key}-${i}`)))] }));
});
