'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * Registration marks: four `+` marks on the corners of the one important frame of a screen, as on
 * a printer's proof. The component is the wrapper and writes the marks in the markup (the
 * `mg-reg__marks` form), so they need no script and are there on the server. They are decorative
 * (`aria-hidden`).
 *
 * @summary Four + marks on the corners of the one important frame of a screen; `hover` shows them on hover or focus.
 * @useWhen One frame on the screen matters most: the screenshot of a case study, the figure of a report.
 * @avoidWhen One or two frames of the view already carry marks: they go on at most one or two framed objects per view.
 * @must Wrap the frame rather than mark it directly: a `Frame` clips what sits outside it, so the marks go on a wrapper.
 * @should Mark one frame per screen.
 * @see docs/components.md#registration-marks-
 * @see docs/guidelines.md#marks
 * @import import { RegistrationMarks } from 'magik-design-system/react';
 */
export const RegistrationMarks = forwardRef(function RegistrationMarks(props, ref) {
    const { hover = false, className, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-reg', hover && 'mg-reg--hover', className), children: [children, _jsxs("span", { className: "mg-reg__marks", "aria-hidden": "true", children: [_jsx("span", { className: "mg-reg__mark", children: "+" }), _jsx("span", { className: "mg-reg__mark", children: "+" }), _jsx("span", { className: "mg-reg__mark", children: "+" }), _jsx("span", { className: "mg-reg__mark", children: "+" })] })] }));
});
/**
 * A card around a `RegistrationMarks` with `hover` (`mg-reg-scope`): hovering or focusing any link
 * or button in it moves the marks out too, so hovering the title marks the picture it opens.
 *
 * @summary Card whose links and buttons move the hover registration marks inside it.
 * @useWhen A card holds a `hover` RegistrationMarks frame and the link that opens it: hovering the link marks the frame too.
 * @see docs/components.md#registration-marks-
 * @import import { RegistrationScope } from 'magik-design-system/react';
 */
export const RegistrationScope = forwardRef(function RegistrationScope(props, ref) {
    const { as: Element = 'div', className, children, ...rest } = props;
    return (_jsx(Element, { ...rest, ref: ref, className: cx('mg-reg-scope', className), children: children }));
});
