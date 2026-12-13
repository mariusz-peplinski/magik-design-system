'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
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
export const Breadcrumbs = forwardRef(function Breadcrumbs(props, ref) {
    const { label, className, children, ...rest } = props;
    return (_jsx("nav", { ...rest, ref: ref, className: cx('mg-crumbs', className), "aria-label": label, children: _jsx("ol", { children: children }) }));
});
/**
 * One step of `Breadcrumbs`, in its own list item. With `href` it is a link to a level above;
 * without, it is the current page: plain text with `aria-current="page"`.
 *
 * @summary One step of Breadcrumbs: a link, or (without `href`) the current page.
 * @useWhen Each level of the path in Breadcrumbs: links to the levels above, the current page last.
 * @see docs/components.md#breadcrumbs
 * @import import { BreadcrumbItem } from 'magik-design-system/react';
 */
export const BreadcrumbItem = forwardRef(function BreadcrumbItem(props, ref) {
    const { children, ...rest } = props;
    if (rest.href !== undefined) {
        return (_jsx("li", { children: _jsx("a", { ...rest, ref: ref, children: children }) }));
    }
    const span = rest;
    return (_jsx("li", { children: _jsx("span", { ...span, ref: ref, "aria-current": "page", children: children }) }));
});
