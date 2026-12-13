'use client';
import { forwardRef, type ComponentPropsWithoutRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../internal/cx.js';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * Lift it one layer, onto the raised plane (`mg-card--raised`), for a card that sits on a panel.
   * @default false
   */
  raised?: boolean;
  /**
   * The element: `article` for a self-contained item (an answer, a record), `li` for one card in a list.
   * @default 'article'
   */
  as?: 'article' | 'section' | 'div' | 'li';
  /** `CardHead`, `CardBody` and `CardActions`, in that order. */
  children?: ReactNode;
}

/**
 * A frame for one item of content: an answer, a record, a file (`mg-card`). `CardHead` holds the
 * `CardTitle` and a quiet `CardMeta`, `CardBody` the content, `CardActions` a row of small buttons
 * on a rule. It sits on the panel plane; `raised` lifts it one layer.
 *
 * @summary Frame for one item of content (answer, record, file): head with title and meta, body, actions on a rule.
 * @useWhen One item of content needs its own frame with a title, meta and a few actions: an agent's answer, a record, a file.
 * @avoidWhen A grid of feature tiles (icon, title, blurb): a card is a container for one item of content, not a marketing tile.
 * @alternative Figure: a framed picture or sample with a caption.
 * @alternative Message: what a person wrote in a chat thread.
 * @alternative Layer: a plain plane for a layout of your own.
 * @mustNot Build icon-and-blurb feature grids or marketing tiles from cards: a card is a container for one item.
 * @should Keep the actions small (`size="sm"`, ghost) and few.
 * @see docs/components.md#card
 * @see docs/guidelines.md#forbidden
 * @import import { Card } from 'magik-design-system/react';
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(props, ref) {
  const { raised = false, as: Element = 'article', className, children, ...rest } = props;
  return (
    <Element {...rest} ref={ref as never} className={cx('mg-card', raised && 'mg-card--raised', className)}>
      {children}
    </Element>
  );
});

/**
 * The head row of a `Card` (`mg-card__head`): the `CardTitle`, then a `CardMeta` or a status label on the right.
 *
 * @summary Head row of a Card: title on the left, meta or a status on the right.
 * @useWhen A Card has a title, with meta or a status beside it.
 * @see docs/components.md#card
 * @import import { CardHead } from 'magik-design-system/react';
 */
export const CardHead = forwardRef<HTMLElement, ComponentPropsWithoutRef<'header'>>(function CardHead(props, ref) {
  const { className, ...rest } = props;
  return <header {...rest} ref={ref} className={cx('mg-card__head', className)} />;
});

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * The heading level, from the page's outline.
   * @default 'h3'
   */
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** The title: what the item is ("Answer · migration plan", "GŻ-412"). May hold an inline tag for a person or category. */
  children?: ReactNode;
}

/**
 * The title of a `Card` (`mg-card__title`).
 *
 * @summary Title of a Card, a heading at the level the page needs.
 * @useWhen Naming the item a Card holds, at the heading level the page outline needs.
 * @see docs/components.md#card
 * @import import { CardTitle } from 'magik-design-system/react';
 */
export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(props, ref) {
  const { as: Element = 'h3', className, ...rest } = props;
  return <Element {...rest} ref={ref} className={cx('mg-card__title', className)} />;
});

export interface CardMetaProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Set it in Mono (`mg-card__meta--mono`), for times and IDs.
   * @default false
   */
  mono?: boolean;
}

/**
 * The quiet meta of a `Card` (`mg-card__meta`), on the right of the head: who and when.
 *
 * @summary Quiet meta (author, time, ID) on the right of a Card's head; `mono` for times and IDs.
 * @useWhen Who and when (author, time, ID) beside a Card's title.
 * @see docs/components.md#card
 * @import import { CardMeta } from 'magik-design-system/react';
 */
export const CardMeta = forwardRef<HTMLSpanElement, CardMetaProps>(function CardMeta(props, ref) {
  const { mono = false, className, ...rest } = props;
  return <span {...rest} ref={ref} className={cx('mg-card__meta', mono && 'mg-card__meta--mono', className)} />;
});

/**
 * The content of a `Card` (`mg-card__body`): text, a key–value list, rendered Markdown.
 *
 * @summary Content of a Card.
 * @useWhen The content of a Card: text, a key–value list, rendered Markdown.
 * @see docs/components.md#card
 * @import import { CardBody } from 'magik-design-system/react';
 */
export const CardBody = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(function CardBody(props, ref) {
  const { className, ...rest } = props;
  return <div {...rest} ref={ref} className={cx('mg-card__body', className)} />;
});

/**
 * A row of small buttons at the foot of a `Card`, on a rule (`mg-card__actions`).
 *
 * @summary Row of small actions at the foot of a Card, on a rule.
 * @useWhen The item in a Card has a few actions of its own, as small buttons.
 * @see docs/components.md#card
 * @import import { CardActions } from 'magik-design-system/react';
 */
export const CardActions = forwardRef<HTMLElement, ComponentPropsWithoutRef<'footer'>>(function CardActions(props, ref) {
  const { className, ...rest } = props;
  return <footer {...rest} ref={ref} className={cx('mg-card__actions', className)} />;
});
