'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/** Paragraph-sized steps render a `<p>` unless `as` says otherwise; the rest a `<span>`. */
const BLOCK = new Set(['lead', 'body', 'quote']);
/**
 * Text set in one step of Magik's type scale (`mg-text-*`). IBM Plex Sans speaks: words, labels,
 * headings and prose. Source Code Pro (`mono`) measures: IDs, numbers, times, shortcuts and code.
 * Under `.mg` running text already gets 14/20 on `body` (16/27 under `Reading`), so plain
 * paragraphs need no Text. `readout` is the large measured value: a count, a duration or a rate
 * that is the main thing in its place, such as the figure a card exists to show.
 *
 * @summary Text in one step of the type scale (hero, display, title … small, label, mono, readout); `as` picks the element.
 * @useWhen Text outside a component needs a step of the type scale: a page heading, an intro, a caps label, a measured value.
 * @useWhen One number, duration or count is the main thing in its place (a big number, a metric): `variant="readout"`, with a `label` above it.
 * @alternative Ornament: the one blackletter heading of a site or document.
 * @alternative Prose: rendered Markdown, where the elements carry the sizes.
 * @alternative KeyValueList: several facts of one thing, values in Mono.
 * @avoidWhen Several numbers line up as a row across the page: that is a stat banner; give each its place, or list them in a KeyValueList or a Table.
 * @must Use `hero` at most once per page, for a name or a masthead line of a few short words on a site's first screen.
 * @must In your own CSS, set a step with `font: var(--mg-type-<variant>)` and the `letter-spacing` its token names, never a size token alone.
 * @mustNot Use `mono` or `readout` for prose, labels or buttons: Mono is for IDs, numbers, times, shortcuts, code and ASCII.
 * @should Take emphasis from size and space, not bold: headings are light or regular weight.
 * @see docs/components.md#type-scale
 * @see docs/guidelines.md#type
 * @import import { Text } from 'magik-design-system/react';
 */
export const Text = forwardRef(function Text(props, ref) {
    const { variant, as, className, children, ...rest } = props;
    const Element = as ?? (BLOCK.has(variant) ? 'p' : 'span');
    return (_jsx(Element, { ...rest, ref: ref, className: cx(`mg-text-${variant}`, className), children: children }));
});
