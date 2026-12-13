'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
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
export const Card = forwardRef(function Card(props, ref) {
    const { raised = false, as: Element = 'article', className, children, ...rest } = props;
    return (_jsx(Element, { ...rest, ref: ref, className: cx('mg-card', raised && 'mg-card--raised', className), children: children }));
});
/**
 * The head row of a `Card` (`mg-card__head`): the `CardTitle`, then a `CardMeta` or a status label on the right.
 *
 * @summary Head row of a Card: title on the left, meta or a status on the right.
 * @useWhen A Card has a title, with meta or a status beside it.
 * @see docs/components.md#card
 * @import import { CardHead } from 'magik-design-system/react';
 */
export const CardHead = forwardRef(function CardHead(props, ref) {
    const { className, ...rest } = props;
    return _jsx("header", { ...rest, ref: ref, className: cx('mg-card__head', className) });
});
/**
 * The title of a `Card` (`mg-card__title`).
 *
 * @summary Title of a Card, a heading at the level the page needs.
 * @useWhen Naming the item a Card holds, at the heading level the page outline needs.
 * @see docs/components.md#card
 * @import import { CardTitle } from 'magik-design-system/react';
 */
export const CardTitle = forwardRef(function CardTitle(props, ref) {
    const { as: Element = 'h3', className, ...rest } = props;
    return _jsx(Element, { ...rest, ref: ref, className: cx('mg-card__title', className) });
});
/**
 * The quiet meta of a `Card` (`mg-card__meta`), on the right of the head: who and when.
 *
 * @summary Quiet meta (author, time, ID) on the right of a Card's head; `mono` for times and IDs.
 * @useWhen Who and when (author, time, ID) beside a Card's title.
 * @see docs/components.md#card
 * @import import { CardMeta } from 'magik-design-system/react';
 */
export const CardMeta = forwardRef(function CardMeta(props, ref) {
    const { mono = false, className, ...rest } = props;
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-card__meta', mono && 'mg-card__meta--mono', className) });
});
/**
 * The content of a `Card` (`mg-card__body`): text, a key–value list, rendered Markdown.
 *
 * @summary Content of a Card.
 * @useWhen The content of a Card: text, a key–value list, rendered Markdown.
 * @see docs/components.md#card
 * @import import { CardBody } from 'magik-design-system/react';
 */
export const CardBody = forwardRef(function CardBody(props, ref) {
    const { className, ...rest } = props;
    return _jsx("div", { ...rest, ref: ref, className: cx('mg-card__body', className) });
});
/**
 * A row of small buttons at the foot of a `Card`, on a rule (`mg-card__actions`).
 *
 * @summary Row of small actions at the foot of a Card, on a rule.
 * @useWhen The item in a Card has a few actions of its own, as small buttons.
 * @see docs/components.md#card
 * @import import { CardActions } from 'magik-design-system/react';
 */
export const CardActions = forwardRef(function CardActions(props, ref) {
    const { className, ...rest } = props;
    return _jsx("footer", { ...rest, ref: ref, className: cx('mg-card__actions', className) });
});
