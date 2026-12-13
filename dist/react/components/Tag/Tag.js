'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A category tag: a small CSS square from the extended palette and a word. Never a pill. `inline`
 * puts it inside a title, a heading, a speaker line or an @mention, where it takes the text's font
 * and colour.
 *
 * @summary Category marker: a small palette square + word (never a pill); `inline` inside headings and text.
 * @useWhen Marking the category, project, area or owner of an item: "database", "billing", "@sójka-2".
 * @avoidWhen Showing the state of a run or task: use Status, which reads as glyph + word.
 * @alternative Status: the state of a run or task (running, failed, done), not a category.
 * @alternative Count: a number next to a tab or nav item.
 * @alternative Chip: a framed, removable or selectable item in a row of choices.
 * @mustNot Draw a tag as a pill: it is a small square and a word.
 * @should Add `inline` to a tag inside a title, a heading, a speaker line or an @mention.
 * @see docs/components.md#tags-and-counts
 * @see AGENTS.md (the rules that matter most)
 * @import import { Tag } from 'magik-design-system/react';
 */
export const Tag = forwardRef(function Tag(props, ref) {
    const { color, outline = false, inline = false, className, children, ...rest } = props;
    return (_jsx("span", { ...rest, ref: ref, className: cx('mg-tag', inline && 'mg-tag--inline', color !== undefined && `mg-tag--${color}`, outline && 'mg-tag--outline', className), children: children }));
});
