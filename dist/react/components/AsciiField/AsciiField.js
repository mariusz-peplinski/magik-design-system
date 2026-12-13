'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
const TONES = ['far', 'mid', 'near'];
/**
 * A field: a large living texture whose density rises toward the element named by `target` (or
 * the centre), with ripples running outward. Give it a size; js/magik.js fills it with one `pre`
 * per tone, at most about 6000 cells and 8 fps, and pauses it off screen, in hidden tabs and under
 * reduced motion, where it keeps its first frame. It is decoration (`aria-hidden`, no pointer
 * events).
 *
 * The script owns what it draws. React renders the box (and the `firstFrame` layers, once) and
 * never writes into it again; the script reads every setting once, so changing any prop mounts a
 * fresh field.
 *
 * @summary Living ASCII texture for a site hero or boot screen, density rising toward a target; drawn by js/magik.js.
 * @useWhen The first screen of a site, a login or boot screen, a section break: one per page.
 * @avoidWhen The screen is a working app view: fields compete with the data; apps get marks and micro-texture.
 * @alternative AsciiTrace: a quiet ridge for a footer.
 * @alternative AsciiPiece: a piece of the product's own subject.
 * @must Give the field a size (height and width, or `inset` in a positioned box): it fills its box and has no height of its own.
 * @must Load js/magik.js (`import 'magik-design-system'`): it draws the field; without it the box stays empty unless it has a `firstFrame`.
 * @mustNot Put a field behind working UI (an app's lists, tables or forms).
 * @should Keep to one field (or one large plate) per page, usually in the hero.
 * @see docs/components.md#field
 * @see docs/ascii.md#when-to-use-it
 * @see docs/ascii.md#frame-0-in-the-markup
 * @import import { AsciiField } from 'magik-design-system/react';
 */
export const AsciiField = forwardRef(function AsciiField(props, ref) {
    const { target, fps, cells, speed, seed, size = 'md', firstFrame, className, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    return (_jsx("div", { ...rest, ref: mergedRef, className: cx('mg-ascii', 'mg-ascii--field', size !== 'md' && `mg-ascii--${size}`, className), "data-mg-ascii": "field", "data-mg-target": target, "data-mg-fps": fps, "data-mg-cells": cells, "data-mg-speed": speed, "data-mg-seed": seed, "aria-hidden": "true", children: firstFrame?.map((text, i) => (_jsx("pre", { className: `mg-ascii__art mg-ascii__${TONES[i]}`, suppressHydrationWarning: true, children: text }, TONES[i]))) }, [target, fps, cells, speed, seed, size, firstFrame?.join('\u0000')].join('|')));
});
