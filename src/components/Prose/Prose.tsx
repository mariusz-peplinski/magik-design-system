'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface ProseProps extends Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML'> {
  /**
   * The element: `article` for a piece that stands on its own (a post, release notes), `div` for
   * text inside something else (a chat answer, a panel), `section` for a part of a page.
   * @default 'div'
   */
  as?: 'div' | 'article' | 'section';
  /**
   * Dense prose (`mg-prose--dense`) for chat answers and tool output: 14/22 text, headings in
   * small steps, tight gaps, compact code and tables, grey carets. It fills its container; give the
   * container the width.
   * @default false
   */
  dense?: boolean;
  /**
   * Reading mode on this block only (`mg-reading` on the prose element): running text 16/27 and
   * the wider reading measure (760px instead of 680px). Use it when this one article is the long
   * text; to put a whole section in reading mode (the prose with its figures, tables and other
   * text), wrap the section in `Reading` instead. Leave it off when the page root already has
   * `mg-reading` (a site or document).
   * @default false
   */
  reading?: boolean;
  /**
   * Rendered Markdown as an HTML string, from your Markdown renderer; it is set with
   * `dangerouslySetInnerHTML`, so sanitize anything a person or a model wrote before passing it.
   * Leave `children` out when you use it.
   */
  html?: string;
  /** The text as React elements: plain `p`, `h1`–`h4`, `ul`, `ol`, `pre`, `table`, `blockquote`, `hr`, `a`. */
  children?: ReactNode;
}

/**
 * Long text: articles, changelogs and rendered Markdown. `.mg-prose` styles the plain elements
 * inside it (anything without an `mg-` class), so Markdown works as it comes: h1–h4, `^` bullets on
 * the first list level and a quiet dash below it, inline and fenced code, tables that scroll
 * sideways, `hr`, a light quote, links with the accent underline. Components inside it (a
 * `CodeBlock`, a `Callout`) keep their own styles. Pass rendered Markdown as children, or as an
 * HTML string with `html`.
 *
 * The article title is `ProseTitle`, the line over it `ProseMeta`, the small print `ProseFine`.
 * `dense` is the chat-answer size.
 *
 * @summary Container for long text and rendered Markdown (plain HTML styled inside); `dense` for chat answers and tool output.
 * @useWhen Showing rendered Markdown: a chat answer, a README, a tool's output, release notes.
 * @useWhen Writing an article or a document page.
 * @alternative Message: a chat message already wraps its Markdown body in dense prose.
 * @alternative Reading: reading mode for a whole section around the text, not only this block (Prose's `reading` covers one block).
 * @should Use `dense` for chat answers and tool output.
 * @see docs/components.md#prose
 * @see docs/components.md#dense-prose
 * @import import { Prose } from 'magik-design-system/react';
 */
export const Prose = forwardRef<HTMLElement, ProseProps>(function Prose(props, ref) {
  const { as: Element = 'div', dense = false, reading = false, html, className, children, ...rest } = props;
  const classes = cx('mg-prose', dense && 'mg-prose--dense', reading && 'mg-reading', className);
  if (html !== undefined) {
    return <Element {...rest} ref={ref as never} className={classes} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <Element {...rest} ref={ref as never} className={classes}>
      {children}
    </Element>
  );
});

export interface ProseTitleProps extends ComponentPropsWithoutRef<'h2'> {
  /**
   * The heading level: 1 when the article is the page's main content, 2 when the page has its own
   * `h1` above it.
   * @default 2
   */
  level?: 1 | 2 | 3;
  /** The title. */
  children?: ReactNode;
}

/**
 * The title of an article in `Prose` (`mg-prose__title`, 36px; 20px in dense prose). The plain
 * `h1`–`h4` inside the text are the headings below it.
 *
 * @summary Article title inside Prose.
 * @useWhen An article in Prose has a title above its plain h1–h4 headings.
 * @see docs/components.md#prose
 * @import import { ProseTitle } from 'magik-design-system/react';
 */
export const ProseTitle = forwardRef<HTMLHeadingElement, ProseTitleProps>(function ProseTitle(props, ref) {
  const { level = 2, className, ...rest } = props;
  const Heading = `h${level}` as const;
  return <Heading {...rest} ref={ref} className={cx('mg-prose__title', className)} />;
});

export interface ProseMetaProps extends ComponentPropsWithoutRef<'p'> {
  /**
   * Set it in Mono (`mg-prose__meta--mono`): for times, IDs, counts and paths.
   * @default false
   */
  mono?: boolean;
  /** The line: date, release, reading time, joined with `·`. */
  children?: ReactNode;
}

/**
 * The muted line over an article's title: date, release, reading time (`mg-prose__meta`).
 *
 * @summary Muted meta line (date · release · reading time) over a Prose title.
 * @useWhen Date, release or reading time over an article's title.
 * @see docs/components.md#prose
 * @import import { ProseMeta } from 'magik-design-system/react';
 */
export const ProseMeta = forwardRef<HTMLParagraphElement, ProseMetaProps>(function ProseMeta(props, ref) {
  const { mono = false, className, ...rest } = props;
  return <p {...rest} ref={ref} className={cx('mg-prose__meta', mono && 'mg-prose__meta--mono', className)} />;
});

/**
 * The small print at the end of a text, over a line (`mg-fine`).
 *
 * @summary Small print at the end of a text.
 * @useWhen Small print at the end of a text: a source, a licence, a legal note.
 * @see docs/components.md#prose
 * @import import { ProseFine } from 'magik-design-system/react';
 */
export const ProseFine = forwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<'p'>>(function ProseFine(props, ref) {
  const { className, ...rest } = props;
  return <p {...rest} ref={ref} className={cx('mg-fine', className)} />;
});
