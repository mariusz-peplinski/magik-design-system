import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
export interface NavProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
    /** The accessible name of the navigation (`aria-label` on the `nav`), such as "Main" or "Site". */
    label: string;
    /**
     * The short form for small sites: the links stay beside the wordmark at every width (scrolling
     * sideways if they must) and the end wraps below them when it does not fit. No toggle.
     * @default false
     */
    inline?: boolean;
    /**
     * The wordmark at the start, linked to the home page (a `Wordmark`), or the site's own logo in
     * its place.
     */
    wordmark?: ReactNode;
    /**
     * The end of the row: actions such as one primary `Button` ("Start a log"), a `NavLangs`
     * language switch, a `ThemeToggle`.
     */
    end?: ReactNode;
    /**
     * The label of the toggle that shows and hides the links below 760px. Not rendered when `inline`.
     * @default 'Menu'
     */
    toggleLabel?: string;
    /** `NavLink` elements: the site's pages. */
    children?: ReactNode;
}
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
export declare const Nav: import("react").ForwardRefExoticComponent<NavProps & import("react").RefAttributes<HTMLElement>>;
export interface NavLinkProps extends ComponentPropsWithoutRef<'a'> {
    /** The page's name, in Sans. */
    children?: ReactNode;
}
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
export declare const NavLink: import("react").ForwardRefExoticComponent<NavLinkProps & import("react").RefAttributes<HTMLAnchorElement>>;
export interface NavLangsProps extends ComponentPropsWithoutRef<'ul'> {
    /** The accessible name of the switch (`aria-label`), such as "Language". */
    label: string;
    /** `NavLink` elements, one per language, with `hrefLang` and `lang`. */
    children?: ReactNode;
}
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
export declare const NavLangs: import("react").ForwardRefExoticComponent<NavLangsProps & import("react").RefAttributes<HTMLUListElement>>;
