/**
 * How a control draws its own name, for one that has a `label` Prop.
 */

import type { ReactElement, ReactNode } from "react";
import { fieldClassName } from "../core/field-definition.js";
import { Field, FieldControl, FieldLabel } from "./field.js";
import { FieldRequired } from "./field-required.js";

/**
 * Draws a control in a Field when it has a `label`, and on its own otherwise,
 * for a control that also stands in a Field someone wrote.
 *
 * @example
 * <ControlLabel label={label} id={id} required={required}>
 *     {(controlId) => <input id={controlId} />}
 * </ControlLabel>
 */
export function ControlLabel({
    label,
    id,
    required,
    children,
}: {
    /** The words of the Label. */
    readonly label: string | undefined;
    /** The id the control was given. */
    readonly id: string | undefined;
    /**
     * Whether the Label shows that a value is needed.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /** Draws the control with its id. */
    readonly children: (id: string | undefined) => ReactNode;
}): ReactNode {
    if (label === undefined) return children(id);

    return (
        <Field id={id} required={required}>
            <FieldLabel>{label}</FieldLabel>
            <FieldControl>{(control) => children(control.id)}</FieldControl>
        </Field>
    );
}

/**
 * Draws the name of a control above it, for one that is more than one element
 * and so has the name in `aria-label`.
 *
 * @example
 * <GroupLabel label="Size">{group}</GroupLabel>
 */
export function GroupLabel({
    label,
    hidden = false,
    required = false,
    children,
}: {
    /** The words. A Field that shows them itself gives none. */
    readonly label: string | undefined;
    /**
     * Whether only a screen reader gets the name.
     * @defaultValue `false`
     */
    readonly hidden?: boolean | undefined;
    /**
     * Whether the name shows that a value is needed.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /** The control. */
    readonly children: ReactNode;
}): ReactNode {
    if (hidden || label === undefined) return children;

    return (
        <div data-slot="field" className={fieldClassName()}>
            <span
                data-slot="field-label"
                className="text-sm font-medium"
                aria-hidden="true"
            >
                {label}
                {required && <FieldRequired />}
            </span>
            {children}
        </div>
    );
}

/**
 * Draws the words of a Checkbox or a Switch beside it when it has a `label`. A
 * press on the words turns it on.
 *
 * @example
 * <ChoiceLabel label="I agree" required>{box}</ChoiceLabel>
 */
export function ChoiceLabel({
    label,
    required = false,
    children,
}: {
    /** The words. */
    readonly label: string | undefined;
    /**
     * Whether the words show that it has to be on.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /** The control. */
    readonly children: ReactElement;
}): ReactElement {
    if (label === undefined) return children;

    return (
        <label
            data-slot="choice-label"
            className="inline-flex cursor-pointer items-center gap-2 text-sm has-disabled:cursor-not-allowed"
        >
            {children}
            {required ? (
                <span>
                    {label}
                    <FieldRequired />
                </span>
            ) : (
                label
            )}
        </label>
    );
}
