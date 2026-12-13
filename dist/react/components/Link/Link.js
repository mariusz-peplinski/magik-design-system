'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A text link: ink with an accent underline that thickens on hover. The quiet variant is for
 * footers and meta. It renders a plain `<a>`, so routers can pass their own props through
 * (`href`, `target`, `rel`, `onClick`).
 *
 * Inside `.mg`, unclassed links in running text get the same look from the base, so links in
 * prose and rendered Markdown need no component.
 *
 * @summary Text link in ink with an accent underline; `quiet` for footers and meta.
 * @useWhen Navigation that reads as text: a link in a toolbar, a list, a footer or a meta line.
 * @avoidWhen The link sits inside running text: a plain `<a>` gets the same look from the base.
 * @alternative Button: an action, or navigation that should look like an action (`Button` with `href`).
 * @alternative plain `<a>` in running text: inside `.mg` it already looks like this link.
 * @should Use `quiet` for footers and meta.
 * @see docs/components.md#links
 * @import import { Link } from 'magik-design-system/react';
 */
export const Link = forwardRef(function Link(props, ref) {
    const { quiet = false, className, children, ...rest } = props;
    return (_jsx("a", { ...rest, ref: ref, className: cx('mg-link', quiet && 'mg-link--quiet', className), children: children }));
});
