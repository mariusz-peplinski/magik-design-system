'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A heading in the ornament face (`mg-text-ornament`): Old English Gothic Pixel PL, a pixel
 * blackletter with Polish letters, the one very decorative voice in the system. For a masthead, a
 * chapter opening, a 404 or the name on a poster. One font pixel is 1/20 em, so it is sharp only
 * at its three fixed sizes; operating-system scaling of 125% or 150% softens the edges.
 *
 * The font has printable ASCII, the Polish letters, the en and em dash, the ellipsis, curly and
 * Polish quotes and guillemets; any other character (`€ § © ×`, other accents) falls back to Plex
 * Sans inside the word. The font file is fetched only on pages that use it.
 *
 * @summary Pixel-blackletter heading (40/60/80px) for one masthead or chapter heading per page, on sites and documents only.
 * @useWhen A site or document wants one decorative heading: a masthead, a chapter opening, a 404, a poster name.
 * @avoidWhen The page is an app screen: the ornament face never appears in an app.
 * @alternative Text: every other heading, with `variant="display"` or `"hero"` for a large one.
 * @must Use it for one heading per page, a few short words.
 * @must Use it on sites and documents only.
 * @mustNot Use it in an app, for interface, labels, buttons or running text.
 * @mustNot Set it in capitals only: blackletter in capitals is unreadable.
 * @mustNot Add tracking, weight or italic, or a size other than the three fixed ones.
 * @should Keep to ASCII, Polish letters, dashes, the ellipsis and Polish quotes: other characters fall back to Plex Sans.
 * @see docs/components.md#ornament-face
 * @see docs/guidelines.md#adjustable
 * @see AGENTS.md (the rules that matter most)
 * @import import { Ornament } from 'magik-design-system/react';
 */
export const Ornament = forwardRef(function Ornament(props, ref) {
    const { as: Element, size = 'md', className, children, ...rest } = props;
    return (_jsx(Element, { ...rest, ref: ref, className: cx('mg-text-ornament', size !== 'md' && `mg-text-ornament--${size}`, className), children: children }));
});
