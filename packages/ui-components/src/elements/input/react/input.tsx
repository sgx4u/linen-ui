/**
 * The styled Input. Markup and classes only: the browser's own field does the
 * work.
 */

import type {
    ComponentPropsWithRef,
    HTMLInputTypeAttribute,
    ReactElement,
} from "react";
import { cn } from "linen-ui";
import { usePointerFocus } from "linen-ui/react";
import {
    inputClassName,
    inputProps,
    type InputSizeType,
    type InputStateType,
    type InputVariantType,
} from "../core/input-definition.js";
import { ControlLabel } from "../../field/react/field-labels.js";

/** The look of the Input, and of what is drawn like one, such as a Select. */
export type InputLookType = {
    /**
     * The look: `outline` has a border, `filled` a background and `ghost`
     * neither. `border` is an `outline` whose border shows the focus, with no
     * ring around it.
     * @defaultValue `"outline"`
     */
    readonly variant?: InputVariantType | undefined;
    /**
     * The height, the space inside and the size of the words: `xs`, `sm`,
     * `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: InputSizeType | undefined;
    /**
     * What the border says about the value. `danger` also tells a screen reader
     * that the value is wrong.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
};

/** The Props of an Input: those of an `input`, and its look. */
export type InputPropsType = Omit<
    ComponentPropsWithRef<"input">,
    "size" | "disabled" | "type" | "required"
> &
    InputLookType & {
        /**
         * The words of its Label, drawn above it. Left out, a Label or `aria-label`
         * of yours names it.
         */
        readonly label?: string | undefined;
        /**
         * What the field takes, such as `email` or `date`.
         * @defaultValue `"text"`
         */
        readonly type?: HTMLInputTypeAttribute | undefined;
        /**
         * Whether the form needs a value.
         * @defaultValue `false`
         */
        readonly required?: boolean | undefined;
        /**
         * Whether the field takes no input and is left out of its form.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
    };

/**
 * Renders a field for one line of text.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. It takes every attribute of an `input`, so `type`, `value`,
 * `onChange` and the checks of a form are the browser's.
 *
 * @example
 * <Input label="Project name" placeholder="my-app" />
 */
export function Input({
    label,
    id,
    type = inputProps.type.default,
    required = inputProps.required.default,
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    className,
    ...props
}: InputPropsType): ReactElement {
    usePointerFocus();
    return (
        <ControlLabel label={label} id={id} required={required}>
            {(controlId) => (
                <input
                    data-slot="input"
                    data-status={state}
                    aria-invalid={state === "danger" || undefined}
                    {...props}
                    id={controlId}
                    type={type}
                    required={required}
                    className={cn(
                        inputClassName({ variant, size, state }),
                        className,
                    )}
                />
            )}
        </ControlLabel>
    );
}
