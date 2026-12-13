'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';
/**
 * The site navigation: the wordmark, the links, and actions at the end. A muted `^` rises on
 * hover; the current page's link (`aria-current` with any value but `false`) gets it in accent.
 *
 * Below 760px js/magik.js collapses the links behind a "Menu" toggle, which the component renders
 * and the script owns: the script gives it `aria-expanded` when the nav mounts and flips it on
 * click, and React never writes it. Without the script the toggle stays hidden and the links stay
 * visible and scroll. `inline` is the short form for small sites, with no toggle.
 *
 * @summary Site navigation: wordmark, page links (current one marked with `aria-current`), end actions; collapses below 760px.
 * @useWhen The top navigation of a site or a documentation page: a wordmark, a few pages, one or two actions.
 * @useWhen A small site with a few links, a language switch and a theme toggle: add `inline`.
 * @avoidWhen Navigating the sections of an app: use Sidebar.
 * @alternative Sidebar: the sections of an app, in a column.
 * @alternative TabNav: the sections of one object, as link tabs.
 * @must Mark the current page's link with `aria-current` (`"page"`, or `"true"`).
 * @should Keep a site's own logo in place of the wordmark.
 * @see docs/components.md#site-nav
 * @import import { Nav } from 'magik-design-system/react';
 */
export const Nav = forwardRef(function Nav(props, ref) {
    const { label, inline = false, wordmark, end, toggleLabel = 'Menu', className, children, ...rest } = props;
    const linksId = useId();
    // Magik.init gives the toggle its aria-expanded (the CSS shows the toggle only then)
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    return (_jsxs("nav", { ...rest, ref: mergedRef, className: cx('mg-nav', inline && 'mg-nav--inline', className), "aria-label": label, children: [wordmark, _jsx("ul", { className: "mg-nav__links", id: inline ? undefined : linksId, children: children }), (end !== undefined || !inline) && (_jsxs("div", { className: "mg-nav__end", children: [!inline && (_jsx(Button, { variant: "ghost", size: "sm", className: "mg-nav__toggle", "aria-controls": linksId, children: toggleLabel })), end] }))] }, inline ? 'inline' : 'full'));
});
/**
 * One page link of a `Nav` or a `NavLangs`, in its own list item. Mark the current page with
 * `aria-current="page"` (or `"true"`): it gets the accent `^`. In a `NavLangs`, give each link
 * `hrefLang` and `lang`, and mark the current language the same way.
 *
 * @summary One link of a Nav or NavLangs; the current page or language has `aria-current`.
 * @useWhen Each page link of a Nav, or each language of a NavLangs.
 * @see docs/components.md#site-nav
 * @import import { NavLink } from 'magik-design-system/react';
 */
export const NavLink = forwardRef(function NavLink(props, ref) {
    const { className, children, ...rest } = props;
    return (_jsx("li", { children: _jsx("a", { ...rest, ref: ref, className: cx('mg-nav__link', className), children: children }) }));
});
/**
 * A language switch for the end of a `Nav`: links to the same page in other languages, with the
 * language names in the same Sans as the other links and the current language marked like the
 * current page. It never collapses behind the toggle.
 *
 * @summary Language switch for the end of a Nav: one NavLink per language, the current one marked.
 * @useWhen A site is in more than one language: the switch at the end of its Nav.
 * @see docs/components.md#site-nav
 * @import import { NavLangs } from 'magik-design-system/react';
 */
export const NavLangs = forwardRef(function NavLangs(props, ref) {
    const { label, className, children, ...rest } = props;
    return (_jsx("ul", { ...rest, ref: ref, className: cx('mg-nav__langs', className), "aria-label": label, children: children }));
});
