'use client';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

/**
 * Steps on one rule, each marked with a registration `+` (`ol.mg-timeline`); it runs across and
 * stacks vertically below 860px. Its items are `TimelineItem`s, in order.
 *
 * @summary Ordered steps on one rule, each marked with a registration +; stacks below 860px.
 * @useWhen A few steps or dated moments are told in order: how a process works, what happened when.
 * @alternative RunLog: many timestamped entries of one run.
 * @alternative Table: many dated rows to scan, sort or compare.
 * @see docs/components.md#timeline
 * @import import { Timeline } from 'magik-design-system/react';
 */
export const Timeline = forwardRef<HTMLOListElement, ComponentPropsWithoutRef<'ol'>>(function Timeline(props, ref) {
  const { className, ...rest } = props;
  return <ol {...rest} ref={ref} className={cx('mg-timeline', className)} />;
});

export interface TimelineItemProps extends Omit<ComponentPropsWithoutRef<'li'>, 'title'> {
  /** When it happens, in Mono above the title (`mg-timeline__when`): a date, a time, a range. */
  when: ReactNode;
  /** The step's name (`mg-timeline__title`), short: "Assign.", "Follow.". */
  title: ReactNode;
  /**
   * The heading level of the title, from the page's outline.
   * @default 'h3'
   */
  titleAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'p';
  /** One or two sentences about the step (`mg-timeline__text`). */
  children?: ReactNode;
}

/**
 * One step of a `Timeline`: when, a short title, a sentence or two.
 *
 * @summary One step of a Timeline: when, title, text.
 * @useWhen Each step of a Timeline.
 * @see docs/components.md#timeline
 * @import import { TimelineItem } from 'magik-design-system/react';
 */
export const TimelineItem = forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(props, ref) {
  const { when, title, titleAs: Title = 'h3', className, children, ...rest } = props;
  return (
    <li {...rest} ref={ref} className={cx('mg-timeline__item', className)}>
      <p className="mg-timeline__when">{when}</p>
      <Title className="mg-timeline__title">{title}</Title>
      {children !== undefined && <p className="mg-timeline__text">{children}</p>}
    </li>
  );
});
