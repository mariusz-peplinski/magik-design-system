'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * Long text: articles, changelogs and rendered Markdown. `.mg-prose` styles the plain elements
 * inside it (anything without an `mg-` class), so Markdown works as it comes: h1–h4, `^` bullets on
 * the first list level and a quiet dash below it, inline and fenced code, tables that scroll
 * sideways, `hr`, a light quote, links with the accent underline. Components inside it (a
 * `CodeBlock`, a `Callout`) keep their own styles. Pass rendered Markdown as children, or as an
 * HTML string with `html`.
 *
 * The article title is `ProseTitle`, the line over it `ProseMeta`, the small print `ProseFine`.
 * `dense` is the chat-answer size.
 *
 * @summary Container for long text and rendered Markdown (plain HTML styled inside); `dense` for chat answers and tool output.
 * @useWhen Showing rendered Markdown: a chat answer, a README, a tool's output, release notes.
 * @useWhen Writing an article or a document page.
 * @alternative Message: a chat message already wraps its Markdown body in dense prose.
 * @alternative Reading: reading mode for a whole section around the text, not only this block (Prose's `reading` covers one block).
 * @should Use `dense` for chat answers and tool output.
 * @see docs/components.md#prose
 * @see docs/components.md#dense-prose
 * @import import { Prose } from 'magik-design-system/react';
 */
export const Prose = forwardRef(function Prose(props, ref) {
    const { as: Element = 'div', dense = false, reading = false, html, className, children, ...rest } = props;
    const classes = cx('mg-prose', dense && 'mg-prose--dense', reading && 'mg-reading', className);
    if (html !== undefined) {
        return _jsx(Element, { ...rest, ref: ref, className: classes, dangerouslySetInnerHTML: { __html: html } });
    }
    return (_jsx(Element, { ...rest, ref: ref, className: classes, children: children }));
});
/**
 * The title of an article in `Prose` (`mg-prose__title`, 36px; 20px in dense prose). The plain
 * `h1`–`h4` inside the text are the headings below it.
 *
 * @summary Article title inside Prose.
 * @useWhen An article in Prose has a title above its plain h1–h4 headings.
 * @see docs/components.md#prose
 * @import import { ProseTitle } from 'magik-design-system/react';
 */
export const ProseTitle = forwardRef(function ProseTitle(props, ref) {
    const { level = 2, className, ...rest } = props;
    const Heading = `h${level}`;
    return _jsx(Heading, { ...rest, ref: ref, className: cx('mg-prose__title', className) });
});
/**
 * The muted line over an article's title: date, release, reading time (`mg-prose__meta`).
 *
 * @summary Muted meta line (date · release · reading time) over a Prose title.
 * @useWhen Date, release or reading time over an article's title.
 * @see docs/components.md#prose
 * @import import { ProseMeta } from 'magik-design-system/react';
 */
export const ProseMeta = forwardRef(function ProseMeta(props, ref) {
    const { mono = false, className, ...rest } = props;
    return _jsx("p", { ...rest, ref: ref, className: cx('mg-prose__meta', mono && 'mg-prose__meta--mono', className) });
});
/**
 * The small print at the end of a text, over a line (`mg-fine`).
 *
 * @summary Small print at the end of a text.
 * @useWhen Small print at the end of a text: a source, a licence, a legal note.
 * @see docs/components.md#prose
 * @import import { ProseFine } from 'magik-design-system/react';
 */
export const ProseFine = forwardRef(function ProseFine(props, ref) {
    const { className, ...rest } = props;
    return _jsx("p", { ...rest, ref: ref, className: cx('mg-fine', className) });
});
