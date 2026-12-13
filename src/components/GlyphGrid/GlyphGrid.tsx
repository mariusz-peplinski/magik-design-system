'use client';
import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/** A bundled face by name, or any CSS `font-family` value. */
export type GlyphGridFont = 'mono' | 'sans' | 'ornament' | (string & {});

const FACES: Record<string, string> = {
  mono: 'var(--mg-font-mono)',
  sans: 'var(--mg-font-sans)',
  ornament: 'var(--mg-font-ornament)',
};
const length = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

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
export const GlyphGrid = forwardRef<HTMLUListElement, GlyphGridProps>(function GlyphGrid(props, ref) {
  const { font, size, cellWidth, className, style, children, ...rest } = props;
  const vars: Record<string, string | undefined> = {
    '--mg-glyphs-font': font === undefined ? undefined : (FACES[font] ?? font),
    '--mg-glyphs-size': length(size),
    '--mg-glyphs-cell': length(cellWidth),
  };
  for (const k of Object.keys(vars)) if (vars[k] === undefined) delete vars[k];
  return (
    <ul {...rest} ref={ref} className={cx('mg-glyphs', className)} style={{ ...(vars as CSSProperties), ...style }}>
      {children}
    </ul>
  );
});

/** `U+0105` for `ą`; several code points are joined with spaces. */
function codePoints(glyph: string): string {
  return Array.from(glyph, (c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`).join(' ');
}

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
export const GlyphGridItem = forwardRef<HTMLLIElement, GlyphGridItemProps>(function GlyphGridItem(props, ref) {
  const { glyph, code, ...rest } = props;
  return (
    <li {...rest} ref={ref}>
      <span className="mg-glyphs__glyph">{glyph}</span>
      <span className="mg-glyphs__code">{code ?? codePoints(glyph)}</span>
    </li>
  );
});
