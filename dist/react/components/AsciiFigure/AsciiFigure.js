'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A figure of ASCII art with a caption: a `figure` holding the art (`AsciiArt`, `AsciiPiece`,
 * `BlockChart`), an optional axis, and the caption under it, or notched into the top edge of a
 * frame with `plate`. Art that carries data gets its text alternative in `description`.
 *
 * @summary Captioned ASCII figure; `plate` frames it with the caption notched in the top edge.
 * @useWhen One idea per page deserves a picture: an article figure, a dialog, a 404, a chart of the product's own data.
 * @alternative EmptyState: the dashed plate with a quiet figure for a view with nothing in it.
 * @alternative Plate: a framed, labelled box for text and values rather than art.
 * @must Give a figure that carries data a `description`: the art and the axis are hidden from screen readers.
 * @should Keep to one plate per app screen (the empty state); a site may have one large plate per page.
 * @see docs/components.md#figure
 * @see docs/ascii.md#when-to-use-it
 * @see docs/guidelines.md#ascii
 * @import import { AsciiFigure } from 'magik-design-system/react';
 */
export const AsciiFigure = forwardRef(function AsciiFigure(props, ref) {
    const { caption, captionMeta, plate = false, size = 'md', axis, description, className, children, ...rest } = props;
    const figcaption = caption === undefined ? null : (_jsxs("figcaption", { className: "mg-ascii__cap", children: [caption, captionMeta !== undefined && _jsxs("span", { className: "mg-plate__meta", children: [' ', captionMeta] })] }));
    return (_jsxs("figure", { ...rest, ref: ref, className: cx('mg-ascii', plate && 'mg-ascii--plate', size !== 'md' && `mg-ascii--${size}`, className), children: [plate && figcaption, children, axis && (_jsx("p", { className: "mg-ascii__axis", "aria-hidden": "true", children: axis.map((label, i) => (_jsx("span", { children: label }, i))) })), description !== undefined && _jsx("p", { className: "mg-sr", children: description }), !plate && figcaption] }));
});
