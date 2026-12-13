'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * The `^` mark: Magik's brand mark and its "current" marker. It sits in the wordmark, before a
 * kicker, and before the current nav item, table row or palette option. It is the one accent glyph
 * of a view, in Mono, and decorative (`aria-hidden`): the current state itself is told by
 * `aria-current` or `aria-selected` on the element it marks.
 *
 * @summary Decorative `^` mark (accent): the brand mark and the marker of what is current.
 * @useWhen Marking what is current: the current nav item, table row or palette option, a kicker.
 * @useWhen Building a wordmark: use `Wordmark`, which renders the caret for you.
 * @avoidWhen Anything but the wordmark, the current item, a kicker, row hover or a list bullet: the `^` is used nowhere else.
 * @alternative Wordmark: the caret and a product name as the home link.
 * @alternative Kicker: the caret before a small uppercase line above a title.
 * @mustNot Add a second brand mark: a site with its own logo keeps its logo, and the `^` then only marks what is current.
 * @must Tell the current state with `aria-current` or `aria-selected` as well: the caret is `aria-hidden`.
 * @should Use `mute` for the hover form of the marker.
 * @see docs/components.md#caret-
 * @see docs/guidelines.md#marks
 * @see docs/ascii.md#colour
 * @import import { Caret } from 'magik-design-system/react';
 */
export const Caret = forwardRef(function Caret(props, ref) {
    const { mute = false, className, ...rest } = props;
    return (_jsx("span", { ...rest, ref: ref, className: cx('mg-caret', mute && 'mg-caret--mute', className), "aria-hidden": "true", children: "^" }));
});
/**
 * The wordmark: the caret and the product's name, as the link home in a site nav or a header.
 *
 * @summary Caret + product name as the home link of a site or app header.
 * @useWhen The product has no logo of its own: the caret and the name are its mark.
 * @avoidWhen The product has its own logo: keep the logo; the caret then only marks what is current.
 * @see docs/components.md#caret-
 * @see docs/ascii.md#when-to-use-it
 * @import import { Wordmark } from 'magik-design-system/react';
 */
export const Wordmark = forwardRef(function Wordmark(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsxs("a", { ...rest, ref: ref, className: cx('mg-wordmark', className), children: [_jsx(Caret, {}), children] }));
});
/**
 * A kicker: a small uppercase line above a title, led by the caret ("^ Logbook · version 0.9").
 *
 * @summary Small uppercase line above a title, led by the caret.
 * @useWhen A title needs its context above it: the section, the series, a version.
 * @see docs/components.md#caret-
 * @import import { Kicker } from 'magik-design-system/react';
 */
export const Kicker = forwardRef(function Kicker(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsxs("p", { ...rest, ref: ref, className: cx('mg-kicker', className), children: [_jsx(Caret, {}), children] }));
});
