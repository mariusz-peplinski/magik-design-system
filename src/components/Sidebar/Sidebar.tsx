'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

export interface SidebarProps extends ComponentPropsWithoutRef<'aside'> {
  /** The accessible name of the sidebar (`aria-label` on the `aside`), such as "Workspace". */
  label: string;
  /** `SidebarWorkspace`, `SidebarNav` and `SidebarUser`, in that order. */
  children?: ReactNode;
}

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
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(props, ref) {
  const { label, className, children, ...rest } = props;
  return (
    <aside {...rest} ref={ref} className={cx('mg-sidebar', className)} aria-label={label}>
      {children}
    </aside>
  );
});

export interface SidebarWorkspaceProps extends ComponentPropsWithoutRef<'button'> {
  /** One or two initials in the square avatar ("PŹ"). Decorative: the name says it. */
  avatar?: string;
  /**
   * The trailing chevron of a button that opens a list of workspaces.
   * @default true
   */
  chevron?: boolean;
  /** The workspace's name; cut with an ellipsis when it is too long. */
  children?: ReactNode;
}

/**
 * The workspace button at the top of a `Sidebar`: an avatar with initials, the workspace's name
 * and a chevron. It is an ordinary button: open your workspace switch from `onClick`.
 *
 * @summary Workspace button at the top of a Sidebar: avatar, name, chevron.
 * @useWhen The app has workspaces to switch between: the button at the top of the Sidebar.
 * @see docs/components.md#sidebar
 * @import import { SidebarWorkspace } from 'magik-design-system/react';
 */
export const SidebarWorkspace = forwardRef<HTMLButtonElement, SidebarWorkspaceProps>(function SidebarWorkspace(props, ref) {
  const { avatar, chevron = true, className, children, type = 'button', ...rest } = props;
  return (
    <button {...rest} ref={ref} type={type} className={cx('mg-sidebar__workspace', className)}>
      {avatar !== undefined && (
        <span className="mg-avatar" aria-hidden="true">
          {avatar}
        </span>
      )}
      <span className="mg-sidebar__name">{children}</span>
      {chevron && <span className="mg-chevron" aria-hidden="true" />}
    </button>
  );
});

export interface SidebarNavProps extends ComponentPropsWithoutRef<'nav'> {
  /** The accessible name of the section links (`aria-label` on the `nav`), such as "Workspace sections". */
  label: string;
  /** `SidebarLink` elements. */
  children?: ReactNode;
}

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
export const SidebarNav = forwardRef<HTMLElement, SidebarNavProps>(function SidebarNav(props, ref) {
  const { label, className, children, ...rest } = props;
  const initRef = useMagikInit<HTMLElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  return (
    <nav {...rest} ref={mergedRef} className={cx('mg-sidebar__nav', className)} aria-label={label}>
      <ul className="mg-sidebar__list">{children}</ul>
    </nav>
  );
});

interface SidebarLinkOwnProps {
  /** The section's name, optionally followed by a `Count` ("Inbox 3"). */
  children?: ReactNode;
}

/** Props of a link-rendered SidebarLink (`href` given). */
export type SidebarLinkAsLinkProps = SidebarLinkOwnProps &
  Omit<ComponentPropsWithoutRef<'a'>, keyof SidebarLinkOwnProps> & {
    /** The section's address. Without it the item is a `<button>`, a view switch in a single-page app. */
    href: string;
  };

/** Props of a button-rendered SidebarLink (no `href`): a view switch in a single-page app. */
export type SidebarLinkAsButtonProps = SidebarLinkOwnProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof SidebarLinkOwnProps> & {
    /** The section's address. Without it the item is a `<button>`, a view switch in a single-page app. */
    href?: undefined;
  };

export type SidebarLinkProps = SidebarLinkAsLinkProps | SidebarLinkAsButtonProps;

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
export const SidebarLink = forwardRef<HTMLAnchorElement | HTMLButtonElement, SidebarLinkProps>(function SidebarLink(props, ref) {
  const { className, children, ...rest } = props;
  const classes = cx('mg-sidebar__link', className);
  if (rest.href !== undefined) {
    return (
      <li>
        <a {...(rest as Omit<SidebarLinkAsLinkProps, keyof SidebarLinkOwnProps | 'className'>)} ref={ref as Ref<HTMLAnchorElement>} className={classes}>
          {children}
        </a>
      </li>
    );
  }
  const { type = 'button', ...button } = rest as Omit<SidebarLinkAsButtonProps, keyof SidebarLinkOwnProps | 'className'>;
  return (
    <li>
      <button {...button} ref={ref as Ref<HTMLButtonElement>} type={type} className={classes}>
        {children}
      </button>
    </li>
  );
});

export interface SidebarUserProps extends ComponentPropsWithoutRef<'div'> {
  /** One or two initials in the square avatar ("ZŻ"). Decorative: the name says it. */
  avatar?: string;
  /** The person's name. */
  children?: ReactNode;
}

/**
 * The signed-in person at the bottom of a `Sidebar`, under a line: an avatar with initials and
 * the name.
 *
 * @summary The signed-in person at the bottom of a Sidebar: avatar and name.
 * @useWhen Showing the signed-in person at the bottom of the Sidebar.
 * @see docs/components.md#sidebar
 * @import import { SidebarUser } from 'magik-design-system/react';
 */
export const SidebarUser = forwardRef<HTMLDivElement, SidebarUserProps>(function SidebarUser(props, ref) {
  const { avatar, className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-sidebar__user', className)}>
      {avatar !== undefined && (
        <span className="mg-avatar" aria-hidden="true">
          {avatar}
        </span>
      )}
      <span>{children}</span>
    </div>
  );
});
