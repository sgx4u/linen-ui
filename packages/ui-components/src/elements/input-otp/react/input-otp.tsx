/**
 * The styled InputOtp: one native field over a row of boxes. One field, and not
 * one a box, so a paste, a phone that fills the code in and a screen reader
 * work as in any field.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    inputOtpClassName,
    inputOtpProps,
    inputOtpSlotClassName,
    type InputOtpSizeType,
} from "../core/input-otp-definition.js";
import { type InputStateType } from "../../input/core/input-definition.js";
import { useFormValue, usePointerFocus } from "linen-ui/react";
import { GroupLabel } from "../../field/react/field-labels.js";

/** The Props of an InputOtp: its own, and every one of a `div`. */
export type InputOtpPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
> & {
    /** The name of the field. */
    readonly label: string;
    /**
     * Whether only a screen reader gets the `label`, as in a Field that shows it.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /**
     * How many characters the code has.
     * @defaultValue `6`
     */
    readonly maxLength?: number | undefined;
    /** The code so far. Giving it controls the field. */
    readonly value?: string | undefined;
    /** The code to start with. */
    readonly defaultValue?: string | undefined;
    /** Runs with the code so far, on each change. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /** Runs with the code when its last character is in. */
    readonly onComplete?: ((value: string) => void) | undefined;
    /**
     * What the code is made of. Any other character is dropped, as the dash of a
     * pasted code. `any` takes symbols too, and drops only spaces and emoji.
     *
     * @defaultValue `"digits"`
     */
    readonly characters?: "digits" | "letters-and-digits" | "any" | undefined;
    /** The name the form sends the code under. */
    readonly name?: string | undefined;
    /**
     * Whether the field takes no input and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the browser asks for a value before it sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it has focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * The size of the boxes, from `xs` to `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: InputOtpSizeType | undefined;
    /**
     * What the borders say about the code. `danger` also tells a screen reader
     * that it is wrong, as `aria-invalid` does.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
};

/** What is dropped of the text a user types or pastes. */
const dropped = {
    digits: /[^0-9]/g,
    "letters-and-digits": /[^0-9a-z]/gi,
    // An emoji is two characters long, so it would be cut in half.
    any: /[\s\u{10000}-\u{10FFFF}]/gu,
} as const;

/**
 * Renders a field for a code that was sent to the user.
 *
 * It is one text field named by `label`, and the boxes only show it. A phone
 * offers the code of a message for it. The next character always goes to the end
 * of the code, wherever the user presses. A code pasted into a full field takes
 * the place of the old one.
 *
 * @example
 * <InputOtp label="Code" onComplete={(code) => verify(code)} />
 */
export function InputOtp({
    label,
    labelHidden = false,
    maxLength = inputOtpProps.maxLength.default,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    onComplete,
    characters = "digits",
    name,
    disabled = inputOtpProps.disabled.default,
    required = inputOtpProps.required.default,
    autoFocus,
    size = inputOtpProps.size.default,
    state = inputOtpProps.state.default,
    id,
    "aria-label": ariaLabel = label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid = state === "danger" || undefined,
    "aria-required": ariaRequired,
    className,
    ...props
}: InputOtpPropsType): ReactElement {
    usePointerFocus();
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const current = Math.min(value.length, maxLength - 1);

    return (
        <GroupLabel label={label} hidden={labelHidden} required={required}>
            <div
                data-slot="input-otp"
                // A code is read left to right in every language.
                dir="ltr"
                data-status={state}
                {...props}
                className={cn(inputOtpClassName(size), className)}
            >
                <input
                    data-slot="input-otp-input"
                    ref={resets}
                    className="peer absolute inset-0 cursor-text opacity-0"
                    id={id}
                    aria-label={ariaLabel}
                    aria-labelledby={labelledBy}
                    aria-describedby={describedBy}
                    aria-invalid={ariaInvalid}
                    aria-required={ariaRequired}
                    required={required}
                    autoFocus={autoFocus}
                    autoComplete="one-time-code"
                    inputMode={characters === "digits" ? "numeric" : "text"}
                    name={name}
                    disabled={disabled}
                    value={value}
                    onChange={(event) => {
                        const next = event.currentTarget.value
                            .replace(dropped[characters], "")
                            .slice(0, maxLength);
                        setValue(next);
                        if (next.length === maxLength && next !== value) {
                            onComplete?.(next);
                        }
                    }}
                    onPaste={({ currentTarget: field, clipboardData }) => {
                        const code = clipboardData
                            .getData("text")
                            .replace(dropped[characters], "");
                        // At the end of a full field there is no room for it.
                        if (
                            code !== "" &&
                            value.length >= maxLength &&
                            field.selectionStart === field.selectionEnd
                        ) {
                            field.select();
                        }
                    }}
                    onSelect={({ currentTarget: field }) => {
                        const end = field.value.length;
                        if (field.selectionStart !== field.selectionEnd) return;
                        if (field.selectionStart !== end) {
                            field.setSelectionRange(end, end);
                        }
                    }}
                />
                {Array.from({ length: maxLength }, (_, index) => (
                    <span
                        data-slot="input-otp-slot"
                        key={index}
                        aria-hidden="true"
                        className={inputOtpSlotClassName(state)}
                        data-current={index === current || undefined}
                    >
                        {value[index]}
                    </span>
                ))}
            </div>
        </GroupLabel>
    );
}
