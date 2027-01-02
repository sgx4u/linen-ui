/**
 * The styled Textarea. Markup and classes only: the browser's own field does
 * the work.
 */

import type { ComponentPropsWithRef, CSSProperties, ReactElement } from "react";
import { cn } from "linen-ui";
import { usePointerFocus } from "linen-ui/react";
import {
    textareaClassName,
    textareaProps,
    type TextareaResizeType,
} from "../core/textarea-definition.js";
import {
    type InputSizeType,
    type InputStateType,
    type InputVariantType,
} from "../../input/core/input-definition.js";
import { ControlLabel } from "../../field/react/field-labels.js";

/** The Props of a Textarea: those of a `textarea`, and its look. */
export type TextareaPropsType = Omit<
    ComponentPropsWithRef<"textarea">,
    "disabled" | "required"
> & {
    /**
     * The words of its Label, drawn above it. Left out, a Label or `aria-label`
     * of yours names it.
     */
    readonly label?: string | undefined;
    /**
     * Whether the form needs a value.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * The look: `outline` has a border, `filled` a background and `ghost`
     * neither. `border` is an `outline` whose border shows the focus, with no
     * ring around it.
     * @defaultValue `"outline"`
     */
    readonly variant?: InputVariantType | undefined;
    /**
     * The space inside and the size of the words, from `xs` to `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: InputSizeType | undefined;
    /**
     * What the border says about the value. `danger` also tells a screen reader
     * that the value is wrong.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
    /**
     * How the field changes size: `auto` with the text in it, `vertical` by its
     * handle and `none` never. With `auto`, `rows` is the least it shows.
     * @defaultValue `"auto"`
     */
    readonly resize?: TextareaResizeType | undefined;
    /**
     * Whether the field takes no input and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/**
 * Renders a field for several lines of text.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. It takes every attribute of a `textarea`.
 * It grows with its text. A browser without `field-sizing` keeps the height
 * of its `rows`.
 *
 * @example
 * <Textarea label="Notes" rows={4} />
 */
export function Textarea({
    label,
    id,
    required = textareaProps.required.default,
    variant = textareaProps.variant.default,
    size = textareaProps.size.default,
    state = textareaProps.state.default,
    resize = textareaProps.resize.default,
    rows,
    style,
    className,
    ...props
}: TextareaPropsType): ReactElement {
    usePointerFocus();
    return (
        <ControlLabel label={label} id={id} required={required}>
            {(controlId) => (
                <textarea
                    data-slot="textarea"
                    data-status={state}
                    aria-invalid={state === "danger" || undefined}
                    {...props}
                    id={controlId}
                    required={required}
                    rows={rows}
                    style={{ "--rows": rows, ...style } as CSSProperties}
                    className={cn(
                        textareaClassName({
                            variant,
                            size,
                            state,
                            resize,
                            hasRows: rows !== undefined,
                        }),
                        className,
                    )}
                />
            )}
        </ControlLabel>
    );
}
