'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
const FACES = {
    mono: 'var(--mg-font-mono)',
    sans: 'var(--mg-font-sans)',
    ornament: 'var(--mg-font-ornament)',
};
const length = (v) => (typeof v === 'number' ? `${v}px` : v);
/**
 * Shows the characters of a font, one per cell, each with a mono caption under it: the code point,
 * a name or a key. Cells share 1px lines and an unfinished last row leaves no filler. Renders
 * `ul.mg-glyphs`; the face, glyph size and least cell width are its custom properties.
 *
 * @summary Specimen grid of a font's characters, one per cell with a mono code point or name under it.
 * @useWhen Documenting which characters a face has: a font specimen, a glyph set, a key map.
 * @alternative KeyValueList: named facts, not characters to look at.
 * @see docs/components.md#glyph-grid
 * @import import { GlyphGrid } from 'magik-design-system/react';
 */
export const GlyphGrid = forwardRef(function GlyphGrid(props, ref) {
    const { font, size, cellWidth, className, style, children, ...rest } = props;
    const vars = {
        '--mg-glyphs-font': font === undefined ? undefined : (FACES[font] ?? font),
        '--mg-glyphs-size': length(size),
        '--mg-glyphs-cell': length(cellWidth),
    };
    for (const k of Object.keys(vars))
        if (vars[k] === undefined)
            delete vars[k];
    return (_jsx("ul", { ...rest, ref: ref, className: cx('mg-glyphs', className), style: { ...vars, ...style }, children: children }));
});
/** `U+0105` for `ą`; several code points are joined with spaces. */
function codePoints(glyph) {
    return Array.from(glyph, (c) => `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ');
}
/**
 * One cell of a `GlyphGrid`: the glyph, and its code point (or the `code` you give) under it.
 *
 * @summary One character of a GlyphGrid, with its code point (or a name) under it.
 * @useWhen Each character a GlyphGrid shows, with its code point or a name.
 * @see docs/components.md#glyph-grid
 * @import import { GlyphGridItem } from 'magik-design-system/react';
 */
export const GlyphGridItem = forwardRef(function GlyphGridItem(props, ref) {
    const { glyph, code, ...rest } = props;
    return (_jsxs("li", { ...rest, ref: ref, children: [_jsx("span", { className: "mg-glyphs__glyph", children: glyph }), _jsx("span", { className: "mg-glyphs__code", children: code ?? codePoints(glyph) })] }));
});
