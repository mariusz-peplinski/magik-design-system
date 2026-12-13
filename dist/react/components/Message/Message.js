'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
import { Prose } from '../Prose/Prose.js';
import { Tag } from '../Tag/Tag.js';
/**
 * A message in a chat thread (`.mg-msg`). What a person wrote is a square bubble on the raised
 * plane: `other` on the left, `user` (you) on the right under a small caps `label`. A plain-text
 * body keeps the line breaks of its text; a Markdown body (`markdown` or `html`) is dense prose and
 * wraps normally. `system` is a quiet notice across the thread.
 *
 * An agent's answer is not a bubble: `agent` is a speaker line (the name as an inline tag, the mono
 * meta, the actions at its end) over a dense-prose body, the full width of the thread. A person's
 * message takes the same speaker line when it has `name`, `meta` or `actions`; on `user` it is
 * right-aligned with the actions on its inner side. With `revealActions` the actions show on hover
 * and keyboard focus; the speaker line then stays on one row and a long meta is cut with an
 * ellipsis.
 *
 * A message with a speaker line renders as an `article`, so its `header` is not read as the page's
 * banner; the others render as a `div`.
 *
 * @summary Chat message: a person's bubble (other, user), an agent's answer (speaker line over dense prose) or a system notice.
 * @useWhen Showing a conversation with people and agents: a chat thread, an agent session, comments on a run.
 * @alternative Prose: an answer shown on its own, outside a thread.
 * @alternative Composer: the box where the next message is written.
 * @must Put `confirm` on a Delete among revealed actions (`<Button variant="danger" size="xs" confirm="Click again to delete the message">`): it sits where a pointer may come to rest.
 * @mustNot Keep an armed state of your own for that Delete: js/magik.js arms it and lets the second click through to `onClick`.
 * @should Keep the meta in one piece with the most important part first: a short line cuts it from its end.
 * @should Put anything else in the speaker line (a status for a failed answer) in `status`, between the name and the meta.
 * @see docs/components.md#message
 * @see AGENTS.md (confirm-once)
 * @import import { Message } from 'magik-design-system/react';
 */
export const Message = forwardRef(function Message(props, ref) {
    const { variant = 'other', label, name, swatch, meta, metaTitle, status, actions, revealActions = false, markdown, html, className, children, ...rest } = props;
    const classes = cx('mg-msg', variant !== 'other' && `mg-msg--${variant}`, className);
    if (variant === 'system') {
        return (_jsx("div", { ...rest, ref: ref, className: classes, children: _jsx("p", { className: "mg-msg__body", children: children }) }));
    }
    const speaker = name !== undefined || meta !== undefined || status !== undefined || actions !== undefined;
    const isMarkdown = markdown ?? (variant === 'agent' || html !== undefined);
    const title = metaTitle ?? (revealActions && typeof meta === 'string' ? meta : undefined);
    const Root = speaker || variant === 'agent' ? 'article' : 'div';
    return (_jsxs(Root, { ...rest, ref: ref, className: classes, children: [speaker ? (_jsxs("header", { className: "mg-msg__speaker", children: [name !== undefined &&
                        (swatch !== undefined || variant === 'agent' ? (_jsx(Tag, { inline: true, color: swatch, className: "mg-msg__name", children: name })) : (_jsx("span", { className: "mg-msg__name", children: name }))), status, meta !== undefined && (_jsx("span", { className: "mg-msg__meta", title: title, children: meta })), actions !== undefined && (_jsx("div", { className: cx('mg-msg__actions', revealActions && 'mg-msg__actions--reveal'), children: actions }))] })) : (label !== undefined && _jsx("span", { className: "mg-msg__label", children: label })), isMarkdown ? (_jsx(Prose, { dense: true, className: "mg-msg__body", html: html, children: html === undefined ? children : undefined })) : (_jsx("div", { className: "mg-msg__body", children: children }))] }));
});
/**
 * An @mention in message text (`.mg-mention`): ink and medium against the grey answer text, kept on
 * one line. With `swatch` it also carries the person's square, as an inline tag.
 *
 * @summary Mention of a person in a message body; `swatch` adds the person's colour square.
 * @useWhen Naming a person in message text, with their colour square when they have one.
 * @see docs/components.md#message
 * @import import { Mention } from 'magik-design-system/react';
 */
export const Mention = forwardRef(function Mention(props, ref) {
    const { swatch, className, ...rest } = props;
    if (swatch !== undefined)
        return _jsx(Tag, { ...rest, ref: ref, inline: true, color: swatch, className: cx('mg-mention', className) });
    return _jsx("span", { ...rest, ref: ref, className: cx('mg-mention', className) });
});
