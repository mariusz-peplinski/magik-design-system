'use client';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../internal/cx.js';

export interface FigureProps extends ComponentPropsWithoutRef<'figure'> {
  /** The caption under the frame (`mg-figure__cap`), in the small mute tone. */
  caption?: ReactNode;
  /** The figure's number before the caption, in Mono (`mg-figure__num`): `"Fig. 2"`. */
  number?: ReactNode;
  /** One `Frame`. */
  children?: ReactNode;
}

/**
 * A framed image, screenshot or text sample with a caption (`figure.mg-figure`): a 1px line and the
 * panel radius, never a shadow. The frame inside is a `Frame`. Inside `Prose` a figure gets room
 * above and below.
 *
 * @summary Captioned figure: a Frame (image, screenshot, text sample or terminal output) with an optional number and caption.
 * @useWhen An image, a screenshot, a type specimen or terminal output is shown with a caption.
 * @alternative Frame: the frame alone, without a caption.
 * @alternative Card: one item of content with a title, meta and actions.
 * @mustNot Give a figure a shadow: depth is a 1px line and the panel radius.
 * @see docs/components.md#figure-and-frame
 * @import import { Figure } from 'magik-design-system/react';
 */
export const Figure = forwardRef<HTMLElement, FigureProps>(function Figure(props, ref) {
  const { caption, number, className, children, ...rest } = props;
  return (
    <figure {...rest} ref={ref} className={cx('mg-figure', className)}>
      {children}
      {(caption !== undefined || number !== undefined) && (
        <figcaption className="mg-figure__cap">
          {number !== undefined && <span className="mg-figure__num">{number}</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
});

/** What a frame holds: `media` (image, video, iframe, canvas), `sample` (a text sample), `mono` (terminal output, a log). */
export type FrameVariant = 'media' | 'sample' | 'mono';

export interface FrameProps
  extends HTMLAttributes<HTMLElement>,
    Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel' | 'download' | 'hrefLang' | 'type'> {
  /**
   * What it frames. `media` (`mg-frame`) holds an image, video, iframe, canvas or svg. `sample`
   * (`mg-frame--sample`) a text sample (a type specimen, a quoted message, UI copy) in the reading
   * size on the panel plane. `mono` (`mg-frame--mono`, a `<pre>`) terminal output or a log: it keeps
   * its line breaks and scrolls sideways.
   * @default 'media'
   */
  variant?: FrameVariant;
  /**
   * Cut it to `--mg-frame-ratio` (16 / 10) from `--mg-frame-position` (top left), so portrait and
   * landscape shots line up in a row (`mg-frame--crop`). On `mono`, lines past the box are cut like
   * a picture; on paper the frame grows to show all of it.
   * @default false
   */
  crop?: boolean;
  /**
   * Make the frame a link to the full picture or output (`a.mg-frame--link`), with a hover edge and
   * a focus ring.
   */
  href?: string;
  /** The image, video, text sample or output. */
  children?: ReactNode;
}

/**
 * A 1px frame with the panel radius around an image, video, iframe or canvas, a text sample or
 * terminal output (`mg-frame`). Used on its own or inside a `Figure`.
 *
 * @summary Frame around a picture, a text sample (`sample`) or terminal output (`mono`); `crop` lines shots up, `href` links it.
 * @useWhen A screenshot, picture, type specimen or excerpt of output needs an edge, with or without a caption.
 * @alternative Figure: the same frame with a number and caption.
 * @alternative CodeBlock: code with a caption and a copy button.
 * @should Keep a cropped `mono` excerpt short, or link it to the full output with `href`.
 * @see docs/components.md#figure-and-frame
 * @import import { Frame } from 'magik-design-system/react';
 */
export const Frame = forwardRef<HTMLElement, FrameProps>(function Frame(props, ref) {
  const { variant = 'media', crop = false, href, className, children, ...rest } = props;
  const classes = cx(
    'mg-frame',
    variant !== 'media' && `mg-frame--${variant}`,
    crop && 'mg-frame--crop',
    href !== undefined && 'mg-frame--link',
    className,
  );
  if (href !== undefined) {
    return (
      <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} ref={ref as Ref<HTMLAnchorElement>} href={href} className={classes}>
        {children}
      </a>
    );
  }
  const Element = variant === 'mono' ? 'pre' : 'div';
  return (
    <Element {...(rest as HTMLAttributes<HTMLElement>)} ref={ref as Ref<HTMLDivElement & HTMLPreElement>} className={classes}>
      {children}
    </Element>
  );
});
