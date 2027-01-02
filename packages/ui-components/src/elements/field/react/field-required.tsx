/**
 * The star after the name of a control that needs a value.
 */

import type { ReactElement } from "react";
import { fieldRequiredClassName } from "../core/field-definition.js";

/**
 * Draws the star. A screen reader skips it, because the control itself says that
 * it is required.
 *
 * @example
 * <span>Email<FieldRequired /></span>
 */
export function FieldRequired(): ReactElement {
    return (
        <span
            data-slot="field-required"
            className={fieldRequiredClassName()}
            aria-hidden="true"
        >
            {" *"}
        </span>
    );
}
