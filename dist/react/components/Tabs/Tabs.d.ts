import { type ComponentPropsWithoutRef, type ReactNode } from 'react';
/** Height of the tabs: `md` (default) or `sm`, the height of a medium control. */
export type TabsSize = 'md' | 'sm';
export interface TabsProps extends Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange'> {
    /** The selected tab's `value`, for controlled tabs. Use with `onValueChange`. */
    value?: string;
    /** The tab selected at first, for uncontrolled tabs. Without it (and without `value`) the first tab is selected. */
    defaultValue?: string;
    /** Called with the new value when a person selects a tab (click, arrow keys, Home, End). */
    onValueChange?: (value: string) => void;
    /** A `TabList` with `Tab` elements, and one `TabPanel` per tab. */
    children?: ReactNode;
}
/**
 * Tabs: a row of tabs that switch between panels of content, with a 2px accent line under the
 * selected tab. `Tabs` holds the selection and wraps a `TabList` of `Tab`s and their `TabPanel`s.
 *
 * The selection belongs to React: `value` and `onValueChange` (controlled), or `defaultValue`.
 * The component gives the keyboard itself (arrow keys, Home and End select and focus the next
 * enabled tab), so it works without js/magik.js. With the script, one shared accent line slides
 * between the tabs. The script also selects tabs on click; when a controlled parent refuses a
 * change, the component puts the tabs and panels back to the value React holds.
 *
 * For tabs that are links to pages, use `TabNav` and `TabLink` instead.
 *
 * @summary Tabs that switch panels of content (role="tablist"); React owns the selection, the script slides the accent line.
 * @useWhen Switching between panels of related content in one place: filters of a list, sections of a run.
 * @avoidWhen Each tab is its own page with its own address: use TabNav with TabLink.
 * @avoidWhen Choosing a value or a mode (a range, a view) rather than showing a panel: use SegmentedControl.
 * @alternative TabNav: link tabs, each a page, marked with `aria-current`.
 * @alternative SegmentedControl: a few short options, one chosen, without panels.
 * @should Show how many items a tab holds with a `Count` after its label.
 * @see docs/components.md#tabs
 * @see docs/install.md#react-and-the-sliding-indicators
 * @import import { Tabs } from 'magik-design-system/react';
 */
export declare const Tabs: import("react").ForwardRefExoticComponent<TabsProps & import("react").RefAttributes<HTMLDivElement>>;
export interface TabListProps extends ComponentPropsWithoutRef<'div'> {
    /** The accessible name of the tab list (`aria-label`): what the tabs switch, such as "Run filter". */
    label: string;
    /**
     * Height of the tabs: `md`, or `sm` at the height of a medium control.
     * @default 'md'
     */
    size?: TabsSize;
    /**
     * A 1px line under the whole row of tabs, for tabs that sit above a panel without a frame.
     * @default false
     */
    rule?: boolean;
    /** `Tab` elements. */
    children?: ReactNode;
}
/**
 * The row of tabs (`role="tablist"`) inside `Tabs`. js/magik.js inserts the sliding accent line
 * into it when it mounts; without the script the selected tab draws its own line.
 *
 * @summary The row of Tab elements (role="tablist"), inside Tabs; needs a `label`.
 * @useWhen Holding the Tab elements of Tabs, above their panels.
 * @see docs/components.md#tabs
 * @import import { TabList } from 'magik-design-system/react';
 */
export declare const TabList: import("react").ForwardRefExoticComponent<TabListProps & import("react").RefAttributes<HTMLDivElement>>;
export interface TabProps extends Omit<ComponentPropsWithoutRef<'button'>, 'value'> {
    /** The value this tab stands for; matches the `value` of its `TabPanel`. */
    value: string;
    /** The label, in Sans, optionally followed by a `Count` ("Running 1"). */
    children?: ReactNode;
}
/**
 * One tab (`role="tab"`) in a `TabList`. Clicking it, or reaching it with the arrow keys, Home or
 * End, selects it and shows its `TabPanel`. A disabled tab is skipped by the keys.
 *
 * @summary One tab of a TabList; `disabled` tabs are skipped by the arrow keys.
 * @useWhen Each view that Tabs switch between.
 * @see docs/components.md#tabs
 * @import import { Tab } from 'magik-design-system/react';
 */
export declare const Tab: import("react").ForwardRefExoticComponent<TabProps & import("react").RefAttributes<HTMLButtonElement>>;
export interface TabPanelProps extends Omit<ComponentPropsWithoutRef<'div'>, 'value'> {
    /** The value of the `Tab` that shows this panel. */
    value: string;
    /** The panel's content. */
    children?: ReactNode;
}
/**
 * The panel of one `Tab` (`role="tabpanel"`), shown while its tab is selected and `hidden`
 * otherwise. It stays mounted while hidden, so its state survives a switch.
 *
 * @summary The content shown while its Tab is selected (role="tabpanel").
 * @useWhen The content of each Tab.
 * @see docs/components.md#tabs
 * @import import { TabPanel } from 'magik-design-system/react';
 */
export declare const TabPanel: import("react").ForwardRefExoticComponent<TabPanelProps & import("react").RefAttributes<HTMLDivElement>>;
export interface TabNavProps extends ComponentPropsWithoutRef<'nav'> {
    /** The accessible name of the navigation (`aria-label`), such as "Run sections". */
    label: string;
    /**
     * Height of the tabs: `md`, or `sm` at the height of a medium control.
     * @default 'md'
     */
    size?: TabsSize;
    /**
     * A 1px line under the whole row of tabs.
     * @default false
     */
    rule?: boolean;
    /** `TabLink` elements. */
    children?: ReactNode;
}
/**
 * Link tabs: a row of links to the sections of one object (Overview, Log, Files), styled as tabs.
 * The current page's link carries `aria-current="page"`, which draws the accent line; there are
 * no panels and no keyboard of their own (links are tabbed through). With js/magik.js the line
 * slides when `aria-current` moves.
 *
 * @summary Link tabs (a `nav` of links styled as tabs); the current page has `aria-current="page"`.
 * @useWhen Each tab is a page with its own address: the sections of a run, a project or a settings area.
 * @avoidWhen The tabs switch panels in place: use Tabs.
 * @alternative Tabs: panels switched in place, with arrow keys.
 * @must Mark the current page's link with `aria-current="page"`.
 * @see docs/components.md#tabs
 * @import import { TabNav } from 'magik-design-system/react';
 */
export declare const TabNav: import("react").ForwardRefExoticComponent<TabNavProps & import("react").RefAttributes<HTMLElement>>;
export interface TabLinkProps extends ComponentPropsWithoutRef<'a'> {
    /** The section's name, in Sans. */
    children?: ReactNode;
}
/**
 * One link of a `TabNav`. Put `aria-current="page"` on the link to the current page.
 *
 * @summary One link tab of a TabNav; the current one takes `aria-current="page"`.
 * @useWhen Each page of a TabNav, where the tabs are links to pages.
 * @see docs/components.md#tabs
 * @import import { TabLink } from 'magik-design-system/react';
 */
export declare const TabLink: import("react").ForwardRefExoticComponent<TabLinkProps & import("react").RefAttributes<HTMLAnchorElement>>;
