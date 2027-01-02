/**
 * The module of the InputGroup: its Parts, arranged from a few Props. An
 * InputGroup Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import type {
    InputLookType,
    InputPropsType,
} from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";

/** The Props of an `InputGroupModule`: those of its field, and what stands beside it. */
export type InputGroupModulePropsType = Omit<
    InputPropsType,
    keyof InputLookType
> &
    InputLookType & {
        /** What stands before the field, such as `https://`. */
        readonly before?: ReactNode;
        /** What stands after the field, such as a unit. */
        readonly after?: ReactNode;
    };

/**
 * Renders a field with something before or after it, drawn as one field.
 *
 * @example
 * <InputGroupModule label="Website" before="https://" name="website" />
 * @see {@link InputGroup} Composes the Parts by hand.
 */
export function InputGroupModule({
    label,
    id,
    before,
    after,
    required = false,
    variant,
    size,
    state,
    className,
    ...field
}: InputGroupModulePropsType): ReactElement {
    return (
        <ControlLabel label={label} id={id} required={required}>
            {(controlId) => (
                <InputGroup
                    variant={variant}
                    size={size}
                    state={state}
                    className={className}
                >
                    {isDrawn(before) && (
                        <InputGroupAddon>{before}</InputGroupAddon>
                    )}
                    <InputGroupInput
                        {...field}
                        id={controlId}
                        required={required}
                        state={state}
                    />
                    {isDrawn(after) && (
                        <InputGroupAddon place="end">{after}</InputGroupAddon>
                    )}
                </InputGroup>
            )}
        </ControlLabel>
    );
}
