'use client';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/**
 * A step of the type scale (`mg-text-<variant>`): `hero` (1.5× display, once per page on a site),
 * `display`, `title`, `quote`, `heading`, `subhead`, `lead`, `body` (16/27, long text), `ui` (14/20,
 * controls and tables), `small` (12.5/17, mute), `label` (caps), `mono` (IDs, numbers, times).
 */
export type TextVariant =
  | 'hero'
  | 'display'
  | 'title'
  | 'quote'
  | 'heading'
  | 'subhead'
  | 'lead'
  | 'body'
  | 'ui'
  | 'small'
  | 'label'
  | 'mono';

/** The elements a Text can render. */
export type TextElement =
  | 'span'
  | 'p'
  | 'div'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'blockquote'
  | 'figcaption'
  | 'label'
  | 'time'
  | 'strong'
  | 'em';

/** Paragraph-sized steps render a `<p>` unless `as` says otherwise; the rest a `<span>`. */
const BLOCK: ReadonlySet<TextVariant> = new Set<TextVariant>(['lead', 'body', 'quote']);

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /**
   * The step of the type scale. `hero` 66–132px, light, for one statement on a site's first
   * screen; `display`, `title`, `quote`, `heading`, `subhead` for headings and pull quotes; `lead`
   * for an intro; `body` 16/27 for articles and changelogs; `ui` 14/20 for interface text; `small`
   * 12.5/17 in the mute tone for meta and hints; `label` caps; `mono` Source Code Pro for IDs,
   * numbers and times.
   */
  variant: TextVariant;
  /**
   * The element. The variant only sets the look: pick the element for the meaning (`h1`–`h6` for a
   * heading, `p` for a paragraph).
   * @default 'p' for `lead`, `body` and `quote`; 'span' for the rest
   */
  as?: TextElement;
  /** For `as="label"`: the id of the control it names. */
  htmlFor?: string;
  /** For `as="time"`: the machine-readable date or time. */
  dateTime?: string;
  /** The text. */
  children?: ReactNode;
}

/**
 * Text set in one step of Magik's type scale (`mg-text-*`). IBM Plex Sans speaks: words, labels,
 * headings and prose. Source Code Pro (`mono`) measures: IDs, numbers, times, shortcuts and code.
 * Under `.mg` running text already gets 14/20 on `body` (16/27 under `Reading`), so plain
 * paragraphs need no Text.
 *
 * @summary Text in one step of the type scale (hero, display, title … small, label, mono); `as` picks the element.
 * @useWhen Text outside a component needs a step of the type scale: a page heading, an intro, a caps label, a measured value.
 * @alternative Ornament: the one blackletter heading of a site or document.
 * @alternative Prose: rendered Markdown, where the elements carry the sizes.
 * @must Use `hero` at most once per page, for a name or a masthead line of a few short words on a site's first screen.
 * @mustNot Use `mono` for prose, labels or buttons: Mono is for IDs, numbers, times, shortcuts, code and ASCII.
 * @should Take emphasis from size and space, not bold: headings are light or regular weight.
 * @see docs/components.md#type-scale
 * @see docs/guidelines.md#type
 * @import import { Text } from 'magik-design-system/react';
 */
export const Text = forwardRef<HTMLElement, TextProps>(function Text(props, ref) {
  const { variant, as, className, children, ...rest } = props;
  const Element = as ?? (BLOCK.has(variant) ? 'p' : 'span');
  return (
    // the union of elements shares HTMLAttributes; the ref type is the common HTMLElement
    <Element {...rest} ref={ref as never} className={cx(`mg-text-${variant}`, className)}>
      {children}
    </Element>
  );
});
