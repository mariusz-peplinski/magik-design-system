'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * One key cap, in Mono. A chord of several keys goes in `Keys`. It only shows the key; it does
 * not bind it.
 *
 * @summary One keyboard key as a key cap (`Esc`); group a chord in Keys.
 * @useWhen Naming a key in a hint, a help text, a menu row or a tooltip.
 * @alternative Keys: a chord (`Ctrl` `K`) or a pair of keys with a word after them.
 * @alternative Button `shortcut`: the shortcut of the button's own action, inside the button.
 * @alternative InlineCode: code, a parameter or a path in running text, not a key.
 * @see docs/components.md#keys-and-inline-code
 * @import import { Kbd } from 'magik-design-system/react';
 */
export const Kbd = forwardRef(function Kbd(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("kbd", { ...rest, ref: ref, className: cx('mg-kbd', className), children: children }));
});
/**
 * Groups the key caps of a chord, or of keys that belong together (`↑` `↓` select), with a
 * small gap between them.
 *
 * @summary Groups the Kbd caps of a chord (`Ctrl` `K`) or of a key pair with its word.
 * @useWhen A chord (`Ctrl` `K`) or keys that belong together (`↑` `↓` select) read as one hint.
 * @see docs/components.md#keys-and-inline-code
 * @import import { Keys } from 'magik-design-system/react';
 */
export const Keys = forwardRef(function Keys(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("span", { ...rest, ref: ref, className: cx('mg-keys', className), children: children }));
});
