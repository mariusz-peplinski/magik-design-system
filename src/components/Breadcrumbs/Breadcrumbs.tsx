'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';

export interface BreadcrumbsProps extends ComponentPropsWithoutRef<'nav'> {
  /** The accessible name of the navigation (`aria-label` on the `nav`), such as "Breadcrumbs". */
  label: string;
  /** `BreadcrumbItem` elements, from the top level down to the current page. */
  children?: ReactNode;
}

/**
 * Breadcrumbs: the path from the top level to the current page, as an ordered list in a labelled
 * `nav`, with `/` between the steps. The last item is the current page.
 *
 * @summary Path to the current page: an ordered list of links in a labelled nav; the last item is the current page.
 * @useWhen A page deep in a hierarchy (workspace → runs → one run) needs a way back up.
 * @alternative TabNav: switching between sections at the same level.
 * @must End with the current page, as a `BreadcrumbItem` without `href` (it carries `aria-current="page"`).
 * @see docs/components.md#breadcrumbs
 * @import import { Breadcrumbs } from 'magik-design-system/react';
 */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(props, ref) {
  const { label, className, children, ...rest } = props;
  return (
    <nav {...rest} ref={ref} className={cx('mg-crumbs', className)} aria-label={label}>
      <ol>{children}</ol>
    </nav>
  );
});

interface BreadcrumbItemOwnProps {
  /** The step's name. */
  children?: ReactNode;
}

/** Props of a step above the current page: a link. */
export type BreadcrumbItemAsLinkProps = BreadcrumbItemOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof BreadcrumbItemOwnProps> & {
    /** The step's address. Leave it out on the last item, the current page. */
    href: string;
  };

/** Props of the current page: plain text with `aria-current="page"`. */
export type BreadcrumbItemAsCurrentProps = BreadcrumbItemOwnProps &
  Omit<ComponentPropsWithoutRef<'span'>, keyof BreadcrumbItemOwnProps> & {
    /** The step's address. Leave it out on the last item, the current page. */
    href?: undefined;
  };

export type BreadcrumbItemProps = BreadcrumbItemAsLinkProps | BreadcrumbItemAsCurrentProps;

/**
 * One step of `Breadcrumbs`, in its own list item. With `href` it is a link to a level above;
 * without, it is the current page: plain text with `aria-current="page"`.
 *
 * @summary One step of Breadcrumbs: a link, or (without `href`) the current page.
 * @useWhen Each level of the path in Breadcrumbs: links to the levels above, the current page last.
 * @see docs/components.md#breadcrumbs
 * @import import { BreadcrumbItem } from 'magik-design-system/react';
 */
export const BreadcrumbItem = forwardRef<HTMLAnchorElement | HTMLSpanElement, BreadcrumbItemProps>(function BreadcrumbItem(props, ref) {
  const { children, ...rest } = props;
  if (rest.href !== undefined) {
    return (
      <li>
        <a {...(rest as Omit<BreadcrumbItemAsLinkProps, keyof BreadcrumbItemOwnProps>)} ref={ref as Ref<HTMLAnchorElement>}>
          {children}
        </a>
      </li>
    );
  }
  const span = rest as Omit<BreadcrumbItemAsCurrentProps, keyof BreadcrumbItemOwnProps>;
  return (
    <li>
      <span {...span} ref={ref as Ref<HTMLSpanElement>} aria-current="page">
        {children}
      </span>
    </li>
  );
});
