import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
/** A bundled face by name, or any CSS `font-family` value. */
export type GlyphGridFont = 'mono' | 'sans' | 'ornament' | (string & {});
export interface GlyphGridProps extends ComponentPropsWithoutRef<'ul'> {
    /**
     * The face the glyphs are shown in (`--mg-glyphs-font`): `mono`, `sans`, `ornament`, or any
     * CSS `font-family` value. Unset, the grid shows Mono.
     */
    font?: GlyphGridFont;
    /** Glyph size (`--mg-glyphs-size`); a number is in pixels. Unset, 40px. */
    size?: number | string;
    /** The least width of a cell (`--mg-glyphs-cell`); a number is in pixels. Unset, 96px. */
    cellWidth?: number | string;
    /** `GlyphGridItem` elements, one per character. */
    children?: ReactNode;
}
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
export declare const GlyphGrid: import("react").ForwardRefExoticComponent<GlyphGridProps & import("react").RefAttributes<HTMLUListElement>>;
export interface GlyphGridItemProps extends Omit<ComponentPropsWithoutRef<'li'>, 'children'> {
    /** The character shown large. */
    glyph: string;
    /**
     * The caption under it, in Mono: the code point, a name or a key. Defaults to the glyph's code
     * point (`U+0105`).
     */
    code?: ReactNode;
}
/**
 * One cell of a `GlyphGrid`: the glyph, and its code point (or the `code` you give) under it.
 *
 * @summary One character of a GlyphGrid, with its code point (or a name) under it.
 * @useWhen Each character a GlyphGrid shows, with its code point or a name.
 * @see docs/components.md#glyph-grid
 * @import import { GlyphGridItem } from 'magik-design-system/react';
 */
export declare const GlyphGridItem: import("react").ForwardRefExoticComponent<GlyphGridItemProps & import("react").RefAttributes<HTMLLIElement>>;
