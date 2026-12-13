'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * A framed image, screenshot or text sample with a caption (`figure.mg-figure`): a 1px line and the
 * panel radius, never a shadow. The frame inside is a `Frame`. Inside `Prose` a figure gets room
 * above and below.
 *
 * @summary Captioned figure: a Frame (image, screenshot, text sample or terminal output) with an optional number and caption.
 * @useWhen An image, a screenshot, a type specimen or terminal output is shown with a caption.
 * @alternative Frame: the frame alone, without a caption.
 * @alternative Card: one item of content with a title, meta and actions.
 * @mustNot Give a figure a shadow: depth is a 1px line and the panel radius.
 * @see docs/components.md#figure-and-frame
 * @import import { Figure } from 'magik-design-system/react';
 */
export const Figure = forwardRef(function Figure(props, ref) {
    const { caption, number, className, children, ...rest } = props;
    return (_jsxs("figure", { ...rest, ref: ref, className: cx('mg-figure', className), children: [children, (caption !== undefined || number !== undefined) && (_jsxs("figcaption", { className: "mg-figure__cap", children: [number !== undefined && _jsx("span", { className: "mg-figure__num", children: number }), caption] }))] }));
});
/**
 * A 1px frame with the panel radius around an image, video, iframe or canvas, a text sample or
 * terminal output (`mg-frame`). Used on its own or inside a `Figure`.
 *
 * @summary Frame around a picture, a text sample (`sample`) or terminal output (`mono`); `crop` lines shots up, `href` links it.
 * @useWhen A screenshot, picture, type specimen or excerpt of output needs an edge, with or without a caption.
 * @alternative Figure: the same frame with a number and caption.
 * @alternative CodeBlock: code with a caption and a copy button.
 * @should Keep a cropped `mono` excerpt short, or link it to the full output with `href`.
 * @see docs/components.md#figure-and-frame
 * @import import { Frame } from 'magik-design-system/react';
 */
export const Frame = forwardRef(function Frame(props, ref) {
    const { variant = 'media', crop = false, href, className, children, ...rest } = props;
    const classes = cx('mg-frame', variant !== 'media' && `mg-frame--${variant}`, crop && 'mg-frame--crop', href !== undefined && 'mg-frame--link', className);
    if (href !== undefined) {
        return (_jsx("a", { ...rest, ref: ref, href: href, className: classes, children: children }));
    }
    const Element = variant === 'mono' ? 'pre' : 'div';
    return (_jsx(Element, { ...rest, ref: ref, className: classes, children: children }));
});
