'use client';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface ReadingProps extends HTMLAttributes<HTMLElement> {
  /**
   * The element.
   * @default 'div'
   */
  as?: 'div' | 'section' | 'article' | 'main';
  /** The running text: paragraphs, a `Prose` article, a document. */
  children?: ReactNode;
}

/**
 * Reading mode for one section (`mg-reading`): running text becomes body 16/27 and `Prose`
 * gets the wider reading measure (`--mg-measure-reading`, 760px instead of 680px). Components
 * inside keep their own sizes. For a whole site or document, put `mg-reading` on the root
 * instead: `<html class="mg mg-reading">`, outside React. For a single `Prose` block, its
 * `reading` prop does the same without a wrapper.
 *
 * @summary Reading mode for a section: running text at 16/27 and a 760px prose measure; for sites and documents.
 * @useWhen A site page or a document shows long running text: an article, a changelog, documentation.
 * @avoidWhen An app screen: interface text stays 14/20.
 * @alternative Text: one paragraph in the body size (`variant="body"`) without changing the section.
 * @alternative Prose: its `reading` prop puts one Prose block in reading mode, without a wrapper around the section.
 * @should Put it on the root (`<html class="mg mg-reading">`) for a site or document, and on a section only when the rest of the page is an app.
 * @see docs/components.md#reading-mode
 * @see docs/guidelines.md#adjustable
 * @import import { Reading } from 'magik-design-system/react';
 */
export const Reading = forwardRef<HTMLElement, ReadingProps>(function Reading(props, ref) {
  const { as: Element = 'div', className, children, ...rest } = props;
  return (
    <Element {...rest} ref={ref as never} className={cx('mg-reading', className)}>
      {children}
    </Element>
  );
});
