'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/** Size of ASCII inside a figure: `md` 12/14 (default), `sm` 10/12 for small plates and dense pieces. */
export type AsciiFigureSize = 'md' | 'sm';

export interface AsciiFigureProps extends ComponentPropsWithoutRef<'figure'> {
  /**
   * The caption (`figcaption`): "Fig. 1 — density toward the source". On a `plate` it is the
   * label notched into the top edge, so keep it to a few words.
   */
  caption?: ReactNode;
  /** A Mono note after the caption, such as the range of a chart ("0–59"). */
  captionMeta?: ReactNode;
  /**
   * Frame the figure and notch the caption into its top edge (`mg-ascii--plate`). The notch
   * masks the border with the surface colour of the layer it sits on.
   * @default false
   */
  plate?: boolean;
  /**
   * `md` 12/14 by default; `sm` 10/12 for small plates and dense pieces (`mg-ascii--sm`).
   * @default 'md'
   */
  size?: AsciiFigureSize;
  /**
   * Labels along a rule under the art (`mg-ascii__axis`), spread from start to end: `['0', 't']`
   * or the first and last time. Hidden from screen readers: put what they say in `description`.
   */
  axis?: readonly ReactNode[];
  /**
   * The text alternative of art that carries data, read by screen readers only (`mg-sr`):
   * "47 of 59 tables migrated; the 2.1 GB backup is complete." Leave it out for decoration.
   */
  description?: ReactNode;
  /** The art: an `AsciiArt`, an `AsciiPiece`, a `BlockChart`. */
  children?: ReactNode;
}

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
export const AsciiFigure = forwardRef<HTMLElement, AsciiFigureProps>(function AsciiFigure(props, ref) {
  const { caption, captionMeta, plate = false, size = 'md', axis, description, className, children, ...rest } = props;
  const figcaption =
    caption === undefined ? null : (
      <figcaption className="mg-ascii__cap">
        {caption}
        {captionMeta !== undefined && <span className="mg-plate__meta">{' '}{captionMeta}</span>}
      </figcaption>
    );
  return (
    <figure
      {...rest}
      ref={ref}
      className={cx('mg-ascii', plate && 'mg-ascii--plate', size !== 'md' && `mg-ascii--${size}`, className)}
    >
      {plate && figcaption}
      {children}
      {axis && (
        <p className="mg-ascii__axis" aria-hidden="true">
          {axis.map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </p>
      )}
      {description !== undefined && <p className="mg-sr">{description}</p>}
      {!plate && figcaption}
    </figure>
  );
});
