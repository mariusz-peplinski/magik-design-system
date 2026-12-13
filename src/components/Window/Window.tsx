'use client';
import { forwardRef, useId, type ComponentPropsWithoutRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface WindowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The rail on the frame: the app's `Sidebar`, `--mg-rail` wide (216px by default). */
  sidebar?: ReactNode;
  /** The top row of the list panel (`mg-window__top`): breadcrumbs, a search trigger, the view's one primary button. */
  top?: ReactNode;
  /** A row above the list (`mg-window__bar`): view tabs, a filter select. */
  bar?: ReactNode;
  /** The row under the list (`mg-window__foot`), in the small mute tone: a count, the keys that move through the list. */
  foot?: ReactNode;
  /** The raised detail panel beside the list: a `Detail`. Below 1150px of window width it moves under the list. */
  detail?: ReactNode;
  /** The list (`mg-window__list`): usually a table of runs, tasks or files. */
  children?: ReactNode;
}

/**
 * The layered app window (`mg-window`): a frame with the sidebar, an inset panel with the list and
 * an inset raised detail panel, set apart by tone and 1px lines. It answers to its own width
 * through container queries, not the viewport: the detail goes under the list below 1150px, the
 * sidebar becomes a row on top below 980px, and the list turns into cards below 680px.
 *
 * Each slot takes the component for it: `sidebar` a Sidebar, `top` breadcrumbs and the primary
 * button, the children a table, `detail` a `Detail`. The full screen is `demo/app.html`.
 *
 * @summary App shell: frame with sidebar, inset list panel (top row, list, foot), inset raised Detail; responds to its own width.
 * @useWhen An app screen shows a list of items and the selected item's detail, with navigation on the side.
 * @alternative Layer: the three planes for a layout of your own.
 * @alternative Drawer: the sidebar of a narrow layout, off canvas.
 * @must Keep one primary button in the window, in `top`: primary is one per view.
 * @mustNot Add shadows between the planes: depth is tone and a 1px line.
 * @should Copy the structure of `demo/app.html` for a full screen.
 * @see docs/components.md#layered-window
 * @see docs/guidelines.md#depth
 * @import import { Window } from 'magik-design-system/react';
 */
export const Window = forwardRef<HTMLDivElement, WindowProps>(function Window(props, ref) {
  const { sidebar, top, bar, foot, detail, className, children, ...rest } = props;
  return (
    <div {...rest} ref={ref} className={cx('mg-window', className)}>
      {sidebar}
      <div className="mg-window__main">
        {top !== undefined && <header className="mg-window__top">{top}</header>}
        <div className="mg-window__body">
          <div className="mg-window__list">
            {bar !== undefined && <div className="mg-window__bar">{bar}</div>}
            {children}
            {foot !== undefined && <div className="mg-window__foot">{foot}</div>}
          </div>
          {detail}
        </div>
      </div>
    </div>
  );
});

export interface DetailProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The item's title (`mg-detail__title`); the panel's accessible name unless `aria-label` is given. */
  title: ReactNode;
  /**
   * The heading level of the title, from the page's outline.
   * @default 'h2'
   */
  titleAs?: 'h2' | 'h3' | 'h4';
  /** The item's ID in Mono at the top (`mg-detail__id`): `"GŻ-412"`. */
  itemId?: ReactNode;
  /** Small icon buttons at the top right (`mg-detail__tools`): copy link, close. */
  tools?: ReactNode;
  /** Status labels and tags under the title (`mg-detail__badges`). */
  badges?: ReactNode;
  /** The item's actions at the foot of the panel (`mg-detail__actions`): small buttons, a danger one last. */
  actions?: ReactNode;
  /** `DetailGroup`s, `DetailRow`s and a `DetailNote`, between the badges and the actions. */
  children?: ReactNode;
}

/**
 * The raised detail panel of a `Window` (`aside.mg-detail`): the selected item's ID, title,
 * badges, groups of fields and actions, on the raised plane and inset from its parent's edge.
 *
 * @summary Raised detail panel of the selected item: ID, title, badges, field groups, actions at the foot.
 * @useWhen The item selected in a list needs its fields and actions beside the list, in a `Window` or a layout of your own.
 * @alternative Card: an item shown in a stream or grid, not as the selection's detail.
 * @alternative Drawer: the detail off canvas on a narrow screen.
 * @see docs/components.md#layered-window
 * @import import { Detail } from 'magik-design-system/react';
 */
export const Detail = forwardRef<HTMLElement, DetailProps>(function Detail(props, ref) {
  const { title, titleAs: Title = 'h2', itemId, tools, badges, actions, className, children, ...rest } = props;
  const titleId = useId();
  const named = rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined;
  return (
    <aside {...rest} ref={ref} className={cx('mg-detail', className)} aria-labelledby={named ? rest['aria-labelledby'] : titleId}>
      <div className="mg-detail__inner">
        {(itemId !== undefined || tools !== undefined) && (
          <div className="mg-detail__head">
            {itemId !== undefined && <span className="mg-detail__id">{itemId}</span>}
            {tools !== undefined && <div className="mg-detail__tools">{tools}</div>}
          </div>
        )}
        <Title className="mg-detail__title" id={named ? undefined : titleId}>
          {title}
        </Title>
        {badges !== undefined && <div className="mg-detail__badges">{badges}</div>}
        {children}
        {actions !== undefined && <div className="mg-detail__actions">{actions}</div>}
      </div>
    </aside>
  );
});

/**
 * A group of fields in a `Detail` (`mg-detail__group`): a sub-rule heading and a key–value list,
 * a run log, a sparkline row.
 *
 * @summary Group of fields in a Detail, under a sub-rule heading.
 * @useWhen Grouping the fields of a Detail under a sub-rule heading.
 * @see docs/components.md#layered-window
 * @import import { DetailGroup } from 'magik-design-system/react';
 */
export const DetailGroup = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DetailGroup(props, ref) {
  const { className, ...rest } = props;
  return <div {...rest} ref={ref} className={cx('mg-detail__group', className)} />;
});

/**
 * A row of small mute text in a `Detail` (`mg-detail__row`), with a sparkline or a value at its end.
 *
 * @summary Small mute row in a Detail, with a sparkline or value at its end.
 * @useWhen A line of small text with a sparkline or a value at its end, in a Detail.
 * @see docs/components.md#layered-window
 * @import import { DetailRow } from 'magik-design-system/react';
 */
export const DetailRow = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function DetailRow(props, ref) {
  const { className, ...rest } = props;
  return <div {...rest} ref={ref} className={cx('mg-detail__row', className)} />;
});

/**
 * A short note in a `Detail` (`mg-detail__note`), in the small mute tone: why something is missing.
 *
 * @summary Small mute note in a Detail.
 * @useWhen Saying in a Detail why something is missing.
 * @see docs/components.md#layered-window
 * @import import { DetailNote } from 'magik-design-system/react';
 */
export const DetailNote = forwardRef<HTMLParagraphElement, ComponentPropsWithoutRef<'p'>>(function DetailNote(props, ref) {
  const { className, ...rest } = props;
  return <p {...rest} ref={ref} className={cx('mg-detail__note', className)} />;
});
