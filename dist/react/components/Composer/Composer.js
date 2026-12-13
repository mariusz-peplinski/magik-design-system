'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useRef, } from 'react';
import { cx } from '../../internal/cx.js';
import { useMergedRefs } from '../../internal/magik.js';
import { Button } from '../Button/Button.js';
/**
 * The prompt box of a chat (`form.mg-composer`): a textarea that grows with its text, an options
 * row and one primary send button that shows its keys. The frame takes the focus ring while the
 * textarea has focus. It is a real form: the send button submits it, and so does the send key in
 * the textarea (Ctrl+Enter by default, where Enter adds a line), which the component handles.
 *
 * Enter in a single-line input of the options row (a stepper value, for example) submits the
 * whole composer: that is the browser's implicit submission, so stop it in that input's `keydown`
 * if it should not send. Props and `ref` go to the `<form>`.
 *
 * @summary Chat prompt box: growing textarea, options row and a primary Send (Ctrl+Enter, or Enter with `sendKey`).
 * @useWhen Writing the next message to a person or an agent, with options for the answer (model, effort, attachments).
 * @alternative Input or Textarea (in a Field): a form field that is not a message.
 * @should Size the options row's controls to fit it: `--sm` chips and `--xs` buttons, selects, steppers and segmented controls.
 * @should Stop Enter in a single-line input of the options row in its `keydown` if it should not send the message.
 * @see docs/components.md#composer
 * @import import { Composer } from 'magik-design-system/react';
 */
export const Composer = forwardRef(function Composer(props, ref) {
    const { label = 'Message', placeholder, value, defaultValue, onValueChange, rows = 2, sendKey = 'ctrl-enter', sendLabel = 'Send', disabled = false, onSend, options, inputProps, className, onSubmit, ...rest } = props;
    const inputRef = useRef(null);
    const { ref: callerInputRef, onKeyDown, onChange, ...textareaProps } = inputProps ?? {};
    const mergedInputRef = useMergedRefs(callerInputRef, inputRef);
    const handleKeyDown = (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== 'Enter' || event.nativeEvent.isComposing)
            return;
        const send = sendKey === 'enter' ? !event.shiftKey : event.ctrlKey || event.metaKey;
        if (!send)
            return;
        event.preventDefault();
        event.currentTarget.form?.requestSubmit();
    };
    const handleSubmit = (event) => {
        onSubmit?.(event);
        if (!onSend)
            return;
        event.preventDefault();
        onSend(inputRef.current?.value ?? '', event);
    };
    return (_jsxs("form", { ...rest, ref: ref, className: cx('mg-composer', className), onSubmit: handleSubmit, children: [_jsx("textarea", { ...textareaProps, ref: mergedInputRef, className: "mg-composer__input", rows: rows, "aria-label": label, placeholder: placeholder, value: value, defaultValue: defaultValue, disabled: disabled || textareaProps.disabled, onChange: (event) => {
                    onChange?.(event);
                    onValueChange?.(event.target.value);
                }, onKeyDown: handleKeyDown }), _jsxs("div", { className: "mg-composer__bar", children: [options !== undefined && _jsx("div", { className: "mg-composer__options", children: options }), _jsx(Button, { variant: "primary", size: "sm", type: "submit", className: "mg-composer__send", disabled: disabled, shortcut: sendKey === 'enter' ? ['Enter'] : ['Ctrl', 'Enter'], children: sendLabel })] })] }));
});
