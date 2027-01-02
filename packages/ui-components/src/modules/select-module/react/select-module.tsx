/**
 * The module of the Select: its Parts, arranged from a list of options. A Select
 * Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    SelectField,
    type SelectFieldPropsType,
} from "../../../elements/select/react/select-field.js";

/** The Props of a `SelectModule`: its options, and what is chosen. */
export type SelectModulePropsType = SelectFieldPropsType & {
    /** The chosen value, or an empty string. Giving it controls the Select. */
    readonly value?: string | undefined;
    /** The value to start with, or none when it is left out. */
    readonly defaultValue?: string | undefined;
    /** Runs with the value the user chooses. */
    readonly onValueChange?: ((value: string) => void) | undefined;
};

/**
 * Renders a button that shows the chosen option and opens the list of all of
 * them.
 *
 * `label` draws its Label too; without it a Label of yours names it, or
 * `aria-label`. With a `name`, the form gets the value.
 *
 * @example
 * <SelectModule
 *     label="Country"
 *     options={[
 *         { value: "in", label: "India" },
 *         { value: "jp", label: "Japan" },
 *     ]}
 *     onValueChange={setCountry}
 * />
 * @see {@link Select} Composes the Parts by hand.
 * @see MultiSelectModule, for several options.
 */
export function SelectModule({
    value,
    defaultValue,
    onValueChange,
    ...props
}: SelectModulePropsType): ReactElement {
    return (
        <SelectField
            {...props}
            choice={{ value, defaultValue, onValueChange }}
        />
    );
}
