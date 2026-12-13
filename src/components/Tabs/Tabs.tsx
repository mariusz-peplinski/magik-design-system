'use client';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx.js';
import { useMagikInit, useMergedRefs } from '../../internal/magik.js';

// useLayoutEffect warns during server rendering on React 18; effects do not run there anyway.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Height of the tabs: `md` (default) or `sm`, the height of a medium control. */
export type TabsSize = 'md' | 'sm';

interface TabsContextValue {
  baseId: string;
  value: string | undefined;
  select: (value: string) => void;
  /** tab elements by value, kept by the Tab refs (for the keyboard and for repairs) */
  tabs: Map<string, HTMLElement>;
  /** panel elements by value, kept by the TabPanel refs */
  panelEls: Map<string, HTMLElement>;
  /** values that have a TabPanel: only those tabs get `aria-controls` */
  panels: ReadonlySet<string>;
  setPanels: (update: (prev: ReadonlySet<string>) => ReadonlySet<string>) => void;
  /** put the DOM back to what React rendered last (after js/magik.js wrote a change React refused) */
  repair: () => void;
}
const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(part: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`${part} must be inside Tabs.`);
  return ctx;
}

/** An id fragment for a value: ids may not contain whitespace (they are listed in aria-controls). */
const idPart = (value: string) => encodeURIComponent(value);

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
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(props, ref) {
  const { value, defaultValue, onValueChange, children, ...rest } = props;
  const baseId = useId();
  const controlled = value !== undefined;
  const [own, setOwn] = useState(defaultValue);
  const current = controlled ? value : own;

  const tabs = useRef(new Map<string, HTMLElement>()).current;
  const panelEls = useRef(new Map<string, HTMLElement>()).current;
  const [panels, setPanels] = useState<ReadonlySet<string>>(() => new Set());

  // the value of the last commit, read by repair() after the script wrote a change
  const committed = useRef(current);
  useIsoLayoutEffect(() => {
    committed.current = current;
  });

  // no value at all: select the first tab, as js/magik.js does at init
  useIsoLayoutEffect(() => {
    if (current !== undefined || tabs.size === 0) return;
    const first = [...tabs.entries()].sort(([, a], [, b]) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    )[0];
    if (first) setOwn(first[0]);
  }, [current, tabs]);

  const select = (next: string) => {
    if (next === current) return;
    if (!controlled) setOwn(next);
    onValueChange?.(next);
  };

  const repair = useCallback(() => {
    const v = committed.current;
    for (const [tv, el] of tabs) {
      el.setAttribute('aria-selected', String(tv === v));
      el.tabIndex = tv === v ? 0 : -1;
    }
    for (const [pv, el] of panelEls) el.hidden = pv !== v;
  }, [tabs, panelEls]);

  return (
    <TabsContext.Provider value={{ baseId, value: current, select, tabs, panelEls, panels, setPanels, repair }}>
      <div {...rest} ref={ref}>
        {children}
      </div>
    </TabsContext.Provider>
  );
});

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
export const TabList = forwardRef<HTMLDivElement, TabListProps>(function TabList(props, ref) {
  const { label, size = 'md', rule = false, className, children, ...rest } = props;
  const ctx = useTabsContext('TabList');
  const listRef = useRef<HTMLDivElement>(null);
  const initRef = useMagikInit<HTMLDivElement>();
  const mergedRef = useMergedRefs(ref, listRef, initRef);
  const { repair } = ctx;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    // Magik.init selects the first tab when none is selected: keep React's view instead
    repair();
    // js/magik.js selects a clicked tab itself and reports it with magik:tabchange. React selects it
    // too (onClick); the event comes only when the DOM still disagreed with the script, that is
    // before React's update or when a controlled parent refused the change. Either way, write back
    // what React rendered last: React's own update (if any) follows and wins.
    list.addEventListener('magik:tabchange', repair);
    return () => list.removeEventListener('magik:tabchange', repair);
  }, [repair]);

  return (
    <div
      {...rest}
      ref={mergedRef}
      className={cx('mg-tabs', rule && 'mg-tabs--rule', size === 'sm' && 'mg-tabs--sm', className)}
      role="tablist"
      aria-label={label}
    >
      {children}
    </div>
  );
});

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
export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab(props, ref) {
  const { value, className, children, type = 'button', onClick, onKeyDown, ...rest } = props;
  const ctx = useTabsContext('Tab');
  const { tabs } = ctx;
  const selected = ctx.value === value;

  const registerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      if (node) tabs.set(value, node);
      else tabs.delete(value);
    },
    [tabs, value],
  );
  const mergedRef = useMergedRefs(ref, registerRef);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) ctx.select(value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const list = e.currentTarget.closest('[role="tablist"]');
    if (!list) return;
    const enabled = [...tabs.entries()]
      .filter(([, el]) => el.closest('[role="tablist"]') === list && !isDisabled(el))
      .sort(([, a], [, b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const i = enabled.findIndex(([v]) => v === value);
    let j = -1;
    if (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')) j = (i + 1) % enabled.length;
    else if (e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) j = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = enabled.length - 1;
    const next = enabled[j];
    if (!next) return;
    // handled here: js/magik.js skips a key event whose default was prevented
    e.preventDefault();
    next[1].focus();
    ctx.select(next[0]);
  };

  return (
    <button
      {...rest}
      ref={mergedRef}
      type={type}
      className={cx('mg-tabs__tab', className)}
      role="tab"
      id={`${ctx.baseId}-tab-${idPart(value)}`}
      aria-selected={selected}
      aria-controls={ctx.panels.has(value) ? `${ctx.baseId}-panel-${idPart(value)}` : undefined}
      tabIndex={selected ? 0 : -1}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
});

function isDisabled(el: HTMLElement) {
  return (el as HTMLButtonElement).disabled === true || el.getAttribute('aria-disabled') === 'true';
}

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
export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel(props, ref) {
  const { value, className, children, ...rest } = props;
  const ctx = useTabsContext('TabPanel');
  const { panelEls, setPanels } = ctx;

  useIsoLayoutEffect(() => {
    setPanels((prev) => (prev.has(value) ? prev : new Set(prev).add(value)));
    return () =>
      setPanels((prev) => {
        if (!prev.has(value)) return prev;
        const next = new Set(prev);
        next.delete(value);
        return next;
      });
  }, [value, setPanels]);

  const registerRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) panelEls.set(value, node);
      else panelEls.delete(value);
    },
    [panelEls, value],
  );
  const mergedRef = useMergedRefs(ref, registerRef);

  return (
    <div
      {...rest}
      ref={mergedRef}
      className={cx('mg-tabpanel', className)}
      role="tabpanel"
      id={`${ctx.baseId}-panel-${idPart(value)}`}
      aria-labelledby={`${ctx.baseId}-tab-${idPart(value)}`}
      tabIndex={0}
      hidden={ctx.value !== value}
    >
      {children}
    </div>
  );
});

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
export const TabNav = forwardRef<HTMLElement, TabNavProps>(function TabNav(props, ref) {
  const { label, size = 'md', rule = false, className, children, ...rest } = props;
  const initRef = useMagikInit<HTMLElement>();
  const mergedRef = useMergedRefs(ref, initRef);
  return (
    <nav
      {...rest}
      ref={mergedRef}
      className={cx('mg-tabs', rule && 'mg-tabs--rule', size === 'sm' && 'mg-tabs--sm', className)}
      aria-label={label}
    >
      {children}
    </nav>
  );
});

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
export const TabLink = forwardRef<HTMLAnchorElement, TabLinkProps>(function TabLink(props, ref) {
  const { className, children, ...rest } = props;
  return (
    <a {...rest} ref={ref} className={cx('mg-tabs__tab', className)}>
      {children}
    </a>
  );
});
