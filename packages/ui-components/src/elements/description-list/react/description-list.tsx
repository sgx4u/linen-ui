/** The Parts of the styled DescriptionList: a `dl`, its items, terms and details. */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    descriptionListClassName,
    descriptionListPartClassName,
    descriptionListProps,
    type DescriptionListColumnsType,
    type DescriptionListOrientationType,
    type DescriptionListSizeType,
} from "../core/description-list-definition.js";

/** The Props of a `DescriptionList`: its own, and every other one of a `dl`. */
export type DescriptionListPropsType = ComponentPropsWithRef<"dl"> & {
    /**
     * `vertical` puts the details under their term, and `horizontal` beside it,
     * or under it where there is no room.
     * @defaultValue `"vertical"`
     */
    readonly orientation?: DescriptionListOrientationType | undefined;
    /**
     * The most items in a row, from 1 to 4. A narrow list has fewer, down to
     * one, by its own width and not that of the screen.
     * @defaultValue `1`
     */
    readonly columns?: DescriptionListColumnsType | undefined;
    /**
     * The size of the words and the space between items: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly size?: DescriptionListSizeType | undefined;
    /**
     * Whether a line is between the rows.
     * @defaultValue `false`
     */
    readonly divided?: boolean | undefined;
};

/** The Props of a `DescriptionListItem`: those of a `div`. */
export type DescriptionListItemPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `DescriptionListTerm`: those of a `dt`. */
export type DescriptionListTermPropsType = ComponentPropsWithRef<"dt">;

/** The Props of a `DescriptionListDetails`: those of a `dd`. */
export type DescriptionListDetailsPropsType = ComponentPropsWithRef<"dd">;

/**
 * Renders names with their values as a `dl`, so a screen reader reads each value
 * with its name. Put a `DescriptionListItem` in it for each pair.
 *
 * @example
 * <DescriptionList columns={2}>
 *     <DescriptionListItem>
 *         <DescriptionListTerm>Package</DescriptionListTerm>
 *         <DescriptionListDetails>linen-ui</DescriptionListDetails>
 *     </DescriptionListItem>
 * </DescriptionList>
 * @see Table, for values with several columns.
 */
export function DescriptionList({
    orientation = descriptionListProps.orientation.default,
    columns = descriptionListProps.columns.default,
    size = descriptionListProps.size.default,
    divided = descriptionListProps.divided.default,
    className,
    ...props
}: DescriptionListPropsType): ReactElement {
    return (
        <dl
            data-slot="description-list"
            data-orientation={orientation}
            {...props}
            className={cn(
                descriptionListClassName({
                    orientation,
                    columns,
                    size,
                    divided,
                }),
                className,
            )}
        />
    );
}

/**
 * Renders one pair: a `div` around a term and its details.
 *
 * @example
 * <DescriptionListItem>
 *     <DescriptionListTerm>License</DescriptionListTerm>
 *     <DescriptionListDetails>MIT</DescriptionListDetails>
 * </DescriptionListItem>
 * @see {@link DescriptionList}
 */
export function DescriptionListItem({
    className,
    ...props
}: DescriptionListItemPropsType): ReactElement {
    return (
        <div
            data-slot="description-list-item"
            {...props}
            className={cn(descriptionListPartClassName("item"), className)}
        />
    );
}

/**
 * Renders the name of a value, a `dt`.
 *
 * @example
 * <DescriptionListTerm>License</DescriptionListTerm>
 * @see {@link DescriptionListDetails}
 */
export function DescriptionListTerm({
    className,
    ...props
}: DescriptionListTermPropsType): ReactElement {
    return (
        <dt
            data-slot="description-list-term"
            {...props}
            className={cn(descriptionListPartClassName("term"), className)}
        />
    );
}

/**
 * Renders the value of a term, a `dd`.
 *
 * @example
 * <DescriptionListDetails>MIT</DescriptionListDetails>
 * @see {@link DescriptionListTerm}
 */
export function DescriptionListDetails({
    className,
    ...props
}: DescriptionListDetailsPropsType): ReactElement {
    return (
        <dd
            data-slot="description-list-details"
            {...props}
            className={cn(descriptionListPartClassName("details"), className)}
        />
    );
}
