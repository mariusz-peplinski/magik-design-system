'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/**
 * The tones of ASCII art: three greys (`far` line-strong, `mid` mute, `near` ink-2), plus `ink`
 * and `accent` for the one mark that names the subject.
 */
export type AsciiToneName = 'far' | 'mid' | 'near' | 'ink' | 'accent';

export interface AsciiArtProps extends ComponentPropsWithoutRef<'pre'> {
  /**
   * Hide the art from screen readers (`aria-hidden`). Art is decorative by default; when it
   * carries data, keep it hidden and give the figure a text alternative (`AsciiFigure`'s
   * `description`). Set `false` only when the characters themselves are the content, as in a
   * reference of the glyphs.
   * @default true
   */
  decorative?: boolean;
  /**
   * The art: text and `AsciiTone` spans. Write lines as string literals (`{'line one\n'}`), since
   * JSX collapses line breaks in plain text.
   */
  children?: ReactNode;
}

/**
 * Static ASCII art: a `pre` in Mono at the ASCII size (12/14, or 10/12 inside a small figure),
 * with no wrapping, ligatures or letter spacing, cut off by its box rather than reflowed. Colour
 * parts of it with `AsciiTone`; frame it with `AsciiFigure`.
 *
 * @summary Static ASCII art (`pre`), aria-hidden by default; colour it with AsciiTone, frame it with AsciiFigure.
 * @useWhen A figure of the product's own subject, where another system would use an illustration.
 * @alternative AsciiPiece: art that moves (a pure `frame(t)` animated by js/magik.js).
 * @alternative AsciiTrace or AsciiField: the ready-made ridge and living field.
 * @must Use only glyphs Source Code Pro or Magik Glyphs contain (the ramp ` .:-=+*#%@`, blocks `▁▂▃▄▅▆▇█`, squares `▪▫`, braille, box drawing, `← ↑ → ↓ ✓ × » · …`).
 * @mustNot Use the shades `░▒▓`, `✕`, `⋯`, `◇` or emoji.
 * @must Give art that carries data a text alternative: AsciiFigure's `description`.
 * @should Keep one ramp per piece; do not mix the character ramp with block glyphs in one field.
 * @see docs/components.md#ramp-and-glyphs
 * @see docs/ascii.md#glyphs
 * @see docs/guidelines.md#ascii
 * @import import { AsciiArt } from 'magik-design-system/react';
 */
export const AsciiArt = forwardRef<HTMLPreElement, AsciiArtProps>(function AsciiArt(props, ref) {
  const { decorative = true, className, children, ...rest } = props;
  return (
    <pre {...rest} ref={ref} className={cx('mg-ascii__art', className)} aria-hidden={decorative ? 'true' : undefined}>
      {children}
    </pre>
  );
});

export interface AsciiToneProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * The tone: `far` for the bulk of a texture, `mid` for structure and trails, `near` for the few
   * brightest cells, `ink` for a value in full ink, `accent` for at most one glyph or short run
   * that marks the subject.
   */
  tone: AsciiToneName;
  /** The characters in this tone. */
  children?: ReactNode;
}

/**
 * A run of characters in one tone of an `AsciiArt` (`mg-ascii__far`, `__mid`, `__near`, `__ink`,
 * `__accent`). The tones follow the theme, so the art recolours in dark and light, cool and warm
 * without a redraw.
 *
 * @summary A run of ASCII art in one of the three greys, ink or the single accent.
 * @useWhen Static ASCII art needs depth: far, mid and near greys, ink for the subject, the accent for at most one glyph.
 * @must Use `accent` for at most one glyph or one short run per piece, on the subject.
 * @mustNot Colour by position, as a rainbow or a gradient across the piece.
 * @see docs/ascii.md#colour
 * @import import { AsciiTone } from 'magik-design-system/react';
 */
export const AsciiTone = forwardRef<HTMLSpanElement, AsciiToneProps>(function AsciiTone(props, ref) {
  const { tone, className, children, ...rest } = props;
  return (
    <span {...rest} ref={ref} className={cx(`mg-ascii__${tone}`, className)}>
      {children}
    </span>
  );
});
