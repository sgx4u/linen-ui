/**
 * The module of the DescriptionList: its Parts, arranged from two lists. A
 * DescriptionList Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
    type DescriptionListPropsType,
} from "../../../elements/description-list/react/description-list.js";

/** The Props of a `DescriptionListModule`: those of a `DescriptionList`, and its words. */
export type DescriptionListModulePropsType = Omit<
    DescriptionListPropsType,
    "children"
> & {
    /** The names, in order. */
    readonly terms: readonly string[];
    /** The value of each name, in the order of `terms`. */
    readonly details: readonly ReactNode[];
};

/**
 * Renders names with their values.
 *
 * @example
 * <DescriptionListModule
 *     terms={["Package", "License"]}
 *     details={["linen-ui", "MIT"]}
 * />
 * @see {@link DescriptionList} Composes the Parts by hand.
 */
export function DescriptionListModule({
    terms,
    details,
    ...props
}: DescriptionListModulePropsType): ReactElement {
    return (
        <DescriptionList {...props}>
            {terms.map((term, place) => (
                <DescriptionListItem key={place}>
                    <DescriptionListTerm>{term}</DescriptionListTerm>
                    <DescriptionListDetails>
                        {details[place]}
                    </DescriptionListDetails>
                </DescriptionListItem>
            ))}
        </DescriptionList>
    );
}
