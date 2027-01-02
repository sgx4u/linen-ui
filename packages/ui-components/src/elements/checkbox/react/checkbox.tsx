/**
 * The styled Checkbox. The browser's own checkbox does the work, and a mark is
 * drawn over it.
 */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    checkboxClassName,
    checkboxMarkClassName,
    checkboxProps,
    type CheckboxSizeType,
    type CheckboxStateType,
    type CheckboxVariantType,
} from "../core/checkbox-definition.js";
import { ChoiceLabel } from "../../field/react/field-labels.js";

/** The Props of a Checkbox: those of an `input`, and its look. */
export type CheckboxPropsType = Omit<
    ComponentPropsWithRef<"input">,
    "size" | "type" | "disabled" | "required" | "defaultChecked"
> & {
    /**
     * The words beside it. Left out, a Label or `aria-label` of yours names it.
     */
    readonly label?: string | undefined;
    /**
     * Whether a Checkbox that is not controlled starts on.
     * @defaultValue `false`
     */
    readonly defaultChecked?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onCheckedChange?: ((checked: boolean) => void) | undefined;
    /**
     * Whether it shows a line in place of the check, for a list of which only
     * some are on. It does not change what a form sends.
     * @defaultValue `false`
     */
    readonly indeterminate?: boolean | undefined;
    /**
     * Whether it has to be on before the browser sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it cannot be pressed and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * The color of the border, and of the box while it is on.
     * @defaultValue `"primary"`
     */
    readonly variant?: CheckboxVariantType | undefined;
    /**
     * The size: `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: CheckboxSizeType | undefined;
    /**
     * How it stands: `none`, `success`, `warn` or `danger`. It then has the
     * color of the variant of that name, in place of its own.
     * @defaultValue `"none"`
     */
    readonly state?: CheckboxStateType | undefined;
};

/**
 * Renders a checkbox.
 *
 * `label` draws the words beside it; without it a Label of yours names it, or
 * `aria-label`. It takes every attribute of an `input`, so `checked`, `name`,
 * `value` and `required` are the browser's. `className` goes to the box.
 *
 * @decision Enter turns it on and off, as Space does, and does not send its form.
 * An `onKeyDown` that prevents the default keeps Enter for itself.
 * @example
 * <Checkbox label="I agree" name="terms" required />
 */
export function Checkbox({
    label,
    onCheckedChange,
    onChange,
    onKeyDown,
    indeterminate = checkboxProps.indeterminate.default,
    variant = checkboxProps.variant.default,
    size = checkboxProps.size.default,
    state = checkboxProps.state.default,
    className,
    ref,
    ...props
}: CheckboxPropsType): ReactElement {
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => input.current as HTMLInputElement,
        [],
    );

    useLayoutEffect(() => {
        const box = input.current as HTMLInputElement;
        // It is no attribute, so it is set after each render and each press, since
        // a press on the box takes it away.
        box.indeterminate = indeterminate;
        // What a reset of the form goes back to. A value of the parent stays.
        if (props.checked !== undefined) box.defaultChecked = props.checked;
    });

    return (
        <ChoiceLabel label={label} required={props.required}>
            <span
                data-slot="checkbox-wrapper"
                className="relative inline-flex shrink-0 align-middle"
            >
                <input
                    data-slot="checkbox"
                    data-status={state}
                    aria-invalid={state === "danger" || undefined}
                    {...props}
                    ref={input}
                    type="checkbox"
                    className={cn(
                        checkboxClassName({ variant, size, state }),
                        className,
                    )}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (event.key !== "Enter" || event.defaultPrevented) {
                            return;
                        }

                        event.preventDefault();
                        if (!event.repeat) event.currentTarget.click();
                    }}
                    onChange={(event) => {
                        event.currentTarget.indeterminate = indeterminate;
                        onChange?.(event);
                        onCheckedChange?.(event.currentTarget.checked);
                    }}
                />
                <svg
                    data-slot="checkbox-mark"
                    className={checkboxMarkClassName()}
                    viewBox="0 0 12 10"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <polyline
                        points={
                            indeterminate ? "2 5 10 5" : "1.5 6 4.5 9 10.5 1"
                        }
                    />
                </svg>
            </span>
        </ChoiceLabel>
    );
}
