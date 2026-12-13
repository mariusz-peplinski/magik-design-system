'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A section rule opens a page section: `──┤ LABEL ├──── meta ──`. The lines are CSS borders; the
 * box-drawing glyphs only notch the label. `sub` is the small group heading inside panels.
 *
 * @summary Section heading drawn as a rule: ──┤ LABEL ├── meta ──; `sub` for group headings in panels.
 * @useWhen A page or a long view is divided into sections, each with a short label.
 * @useWhen A group of fields or values inside a panel needs a small heading (`sub`).
 * @alternative Plate: a framed box whose label is notched into its top edge.
 * @should Keep the meta short (a section number, a count): below 860px a long one is cut with an ellipsis.
 * @see docs/components.md#section-rule
 * @import import { SectionRule } from 'magik-design-system/react';
 */
export const SectionRule = forwardRef(function SectionRule(props, ref) {
    const { meta, level = 2, sub = false, labelId, className, children, ...rest } = props;
    const Heading = `h${level}`;
    if (sub) {
        return (_jsx(Heading, { ...rest, ref: ref, id: labelId ?? rest.id, className: cx('mg-rule', 'mg-rule--sub', className), children: children }));
    }
    return (_jsxs("header", { ...rest, ref: ref, className: cx('mg-rule', className), children: [_jsx(Heading, { className: "mg-rule__label", id: labelId, children: children }), meta !== undefined && (_jsxs(_Fragment, { children: [_jsx("span", { className: "mg-rule__line" }), _jsx("span", { className: "mg-rule__meta", "aria-hidden": "true", children: meta })] }))] }));
});
