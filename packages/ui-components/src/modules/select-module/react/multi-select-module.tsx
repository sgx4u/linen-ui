/**
 * The module of the MultiSelect: the Parts of the Select, arranged from a list of
 * options of which several can be chosen.
 */

import type { ReactElement } from "react";
import {
    SelectField,
    type SelectFieldPropsType,
} from "../../../elements/select/react/select-field.js";

/** The Props of a `MultiSelectModule`: its options, and what is chosen. */
export type MultiSelectModulePropsType = SelectFieldPropsType & {
    /** The chosen values. Giving it controls the MultiSelect. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values to start with.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values the user chooses. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
};

/**
 * Renders a button that shows the chosen options and opens the list of all of
 * them. The list stays open while the user chooses.
 *
 * With a `name`, the form gets one value for each option.
 *
 * @example
 * <MultiSelectModule
 *     aria-label="Days"
 *     defaultValue={["mon"]}
 *     options={[
 *         { value: "mon", label: "Monday" },
 *         { value: "tue", label: "Tuesday" },
 *     ]}
 * />
 * @see Select, to compose the Parts by hand.
 * @see SelectModule, for one option.
 */
export function MultiSelectModule({
    value,
    defaultValue,
    onValueChange,
    ...props
}: MultiSelectModulePropsType): ReactElement {
    return (
        <SelectField
            {...props}
            choice={{ multiple: true, value, defaultValue, onValueChange }}
        />
    );
}
