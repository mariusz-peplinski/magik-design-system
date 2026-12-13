'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId } from 'react';
import { cx } from '../../internal/cx.js';
/**
 * The layered app window (`mg-window`): a frame with the sidebar, an inset panel with the list and
 * an inset raised detail panel, set apart by tone and 1px lines. It answers to its own width
 * through container queries, not the viewport: the detail goes under the list below 1150px, the
 * sidebar becomes a row on top below 980px, and the list turns into cards below 680px.
 *
 * Each slot takes the component for it: `sidebar` a Sidebar, `top` breadcrumbs and the primary
 * button, the children a table, `detail` a `Detail`. The full screen is `demo/app.html`.
 *
 * @summary App shell: frame with sidebar, inset list panel (top row, list, foot), inset raised Detail; responds to its own width.
 * @useWhen An app screen shows a list of items and the selected item's detail, with navigation on the side.
 * @alternative Layer: the three planes for a layout of your own.
 * @alternative Drawer: the sidebar of a narrow layout, off canvas.
 * @must Keep one primary button in the window, in `top`: primary is one per view.
 * @mustNot Add shadows between the planes: depth is tone and a 1px line.
 * @should Copy the structure of `demo/app.html` for a full screen.
 * @see docs/components.md#layered-window
 * @see docs/guidelines.md#depth
 * @import import { Window } from 'magik-design-system/react';
 */
export const Window = forwardRef(function Window(props, ref) {
    const { sidebar, top, bar, foot, detail, className, children, ...rest } = props;
    return (_jsxs("div", { ...rest, ref: ref, className: cx('mg-window', className), children: [sidebar, _jsxs("div", { className: "mg-window__main", children: [top !== undefined && _jsx("header", { className: "mg-window__top", children: top }), _jsxs("div", { className: "mg-window__body", children: [_jsxs("div", { className: "mg-window__list", children: [bar !== undefined && _jsx("div", { className: "mg-window__bar", children: bar }), children, foot !== undefined && _jsx("div", { className: "mg-window__foot", children: foot })] }), detail] })] })] }));
});
/**
 * The raised detail panel of a `Window` (`aside.mg-detail`): the selected item's ID, title,
 * badges, groups of fields and actions, on the raised plane and inset from its parent's edge.
 *
 * @summary Raised detail panel of the selected item: ID, title, badges, field groups, actions at the foot.
 * @useWhen The item selected in a list needs its fields and actions beside the list, in a `Window` or a layout of your own.
 * @alternative Card: an item shown in a stream or grid, not as the selection's detail.
 * @alternative Drawer: the detail off canvas on a narrow screen.
 * @see docs/components.md#layered-window
 * @import import { Detail } from 'magik-design-system/react';
 */
export const Detail = forwardRef(function Detail(props, ref) {
    const { title, titleAs: Title = 'h2', itemId, tools, badges, actions, className, children, ...rest } = props;
    const titleId = useId();
    const named = rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined;
    return (_jsx("aside", { ...rest, ref: ref, className: cx('mg-detail', className), "aria-labelledby": named ? rest['aria-labelledby'] : titleId, children: _jsxs("div", { className: "mg-detail__inner", children: [(itemId !== undefined || tools !== undefined) && (_jsxs("div", { className: "mg-detail__head", children: [itemId !== undefined && _jsx("span", { className: "mg-detail__id", children: itemId }), tools !== undefined && _jsx("div", { className: "mg-detail__tools", children: tools })] })), _jsx(Title, { className: "mg-detail__title", id: named ? undefined : titleId, children: title }), badges !== undefined && _jsx("div", { className: "mg-detail__badges", children: badges }), children, actions !== undefined && _jsx("div", { className: "mg-detail__actions", children: actions })] }) }));
});
/**
 * A group of fields in a `Detail` (`mg-detail__group`): a sub-rule heading and a key–value list,
 * a run log, a sparkline row.
 *
 * @summary Group of fields in a Detail, under a sub-rule heading.
 * @useWhen Grouping the fields of a Detail under a sub-rule heading.
 * @see docs/components.md#layered-window
 * @import import { DetailGroup } from 'magik-design-system/react';
 */
export const DetailGroup = forwardRef(function DetailGroup(props, ref) {
    const { className, ...rest } = props;
    return _jsx("div", { ...rest, ref: ref, className: cx('mg-detail__group', className) });
});
/**
 * A row of small mute text in a `Detail` (`mg-detail__row`), with a sparkline or a value at its end.
 *
 * @summary Small mute row in a Detail, with a sparkline or value at its end.
 * @useWhen A line of small text with a sparkline or a value at its end, in a Detail.
 * @see docs/components.md#layered-window
 * @import import { DetailRow } from 'magik-design-system/react';
 */
export const DetailRow = forwardRef(function DetailRow(props, ref) {
    const { className, ...rest } = props;
    return _jsx("div", { ...rest, ref: ref, className: cx('mg-detail__row', className) });
});
/**
 * A short note in a `Detail` (`mg-detail__note`), in the small mute tone: why something is missing.
 *
 * @summary Small mute note in a Detail.
 * @useWhen Saying in a Detail why something is missing.
 * @see docs/components.md#layered-window
 * @import import { DetailNote } from 'magik-design-system/react';
 */
export const DetailNote = forwardRef(function DetailNote(props, ref) {
    const { className, ...rest } = props;
    return _jsx("p", { ...rest, ref: ref, className: cx('mg-detail__note', className) });
});
