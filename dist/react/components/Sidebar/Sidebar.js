'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';
/**
 * The app sidebar: the workspace switch at the top, the section links, the signed-in person at
 * the bottom. It sits on the frame layer (`Layer level={0}`), `--mg-rail` wide (216px, adjustable
 * 200–280px). Only `Window` reads that token: an app with its own shell gives its sidebar
 * column `var(--mg-rail)` itself.
 *
 * @summary App sidebar (workspace switch, section links, user) on the frame layer, `--mg-rail` wide.
 * @useWhen An app with several sections a person moves between all the time: inbox, tasks, runs, settings.
 * @avoidWhen A site with a few pages: use Nav.
 * @alternative Nav: the top navigation of a site.
 * @alternative TabNav: the sections of one object, as link tabs.
 * @should Place the sidebar on the frame layer (`Layer level={0}`), as `Window` does.
 * @should Give the sidebar's column `var(--mg-rail)` in an app shell of your own; only `Window` reads it.
 * @should Put the sidebar in a drawer on narrow screens.
 * @see docs/components.md#sidebar
 * @import import { Sidebar } from 'magik-design-system/react';
 */
export const Sidebar = forwardRef(function Sidebar(props, ref) {
    const { label, className, children, ...rest } = props;
    return (_jsx("aside", { ...rest, ref: ref, className: cx('mg-sidebar', className), "aria-label": label, children: children }));
});
/**
 * The workspace button at the top of a `Sidebar`: an avatar with initials, the workspace's name
 * and a chevron. It is an ordinary button: open your workspace switch from `onClick`.
 *
 * @summary Workspace button at the top of a Sidebar: avatar, name, chevron.
 * @useWhen The app has workspaces to switch between: the button at the top of the Sidebar.
 * @see docs/components.md#sidebar
 * @import import { SidebarWorkspace } from 'magik-design-system/react';
 */
export const SidebarWorkspace = forwardRef(function SidebarWorkspace(props, ref) {
    const { avatar, chevron = true, className, children, type = 'button', ...rest } = props;
    return (_jsxs("button", { ...rest, ref: ref, type: type, className: cx('mg-sidebar__workspace', className), children: [avatar !== undefined && (_jsx("span", { className: "mg-avatar", "aria-hidden": "true", children: avatar })), _jsx("span", { className: "mg-sidebar__name", children: children }), chevron && _jsx("span", { className: "mg-chevron", "aria-hidden": "true" })] }));
});
/**
 * The section links of a `Sidebar` (a `nav` with a list). With js/magik.js one shared box follows
 * the pointer and the focus and returns to the current item (`aria-current`); without the script
 * the current item simply gets the panel tone. The box re-measures by itself when `aria-current`
 * moves, so a router or app state can own the current item.
 *
 * @summary The section links of a Sidebar; the script's box follows hover and focus, then returns to the current item.
 * @useWhen The sections of an app, listed in its Sidebar.
 * @see docs/components.md#sidebar
 * @import import { SidebarNav } from 'magik-design-system/react';
 */
export const SidebarNav = forwardRef(function SidebarNav(props, ref) {
    const { label, className, children, ...rest } = props;
    const initRef = useMagikInit();
    const mergedRef = useMergedRefs(ref, initRef);
    return (_jsx("nav", { ...rest, ref: mergedRef, className: cx('mg-sidebar__nav', className), "aria-label": label, children: _jsx("ul", { className: "mg-sidebar__list", children: children }) }));
});
/**
 * One item of a `SidebarNav`, in its own list item. With `href` it is a link; without, a button
 * (a view switch in a single-page app) that looks the same. Mark the current one with
 * `aria-current` (`"page"` for a link, `"true"` for a view switch): it gets the accent `^`, and
 * the script's box returns to it.
 *
 * @summary One section link (or view-switch button) of a SidebarNav; the current one has `aria-current`.
 * @useWhen Each section of a SidebarNav: a link, or a button that switches the view in a single-page app.
 * @see docs/components.md#sidebar
 * @import import { SidebarLink } from 'magik-design-system/react';
 */
export const SidebarLink = forwardRef(function SidebarLink(props, ref) {
    const { className, children, ...rest } = props;
    const classes = cx('mg-sidebar__link', className);
    if (rest.href !== undefined) {
        return (_jsx("li", { children: _jsx("a", { ...rest, ref: ref, className: classes, children: children }) }));
    }
    const { type = 'button', ...button } = rest;
    return (_jsx("li", { children: _jsx("button", { ...button, ref: ref, type: type, className: classes, children: children }) }));
});
/**
 * The signed-in person at the bottom of a `Sidebar`, under a line: an avatar with initials and
 * the name.
 *
 * @summary The signed-in person at the bottom of a Sidebar: avatar and name.
 * @useWhen Showing the signed-in person at the bottom of the Sidebar.
 * @see docs/components.md#sidebar
 * @import import { SidebarUser } from 'magik-design-system/react';
 */
export const SidebarUser = forwardRef(function SidebarUser(props, ref) {
    const { avatar, className, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-sidebar__user', className), children: [avatar !== undefined && (_jsx("span", { className: "mg-avatar", "aria-hidden": "true", children: avatar })), _jsx("span", { children: children })] }));
});
