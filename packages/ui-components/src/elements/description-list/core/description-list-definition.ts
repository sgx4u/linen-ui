/**
 * The DescriptionList's Definition. The list places its items itself, so the
 * Parts need nothing shared in code and can be drawn on the server.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the DescriptionList's `orientation` Prop. */
export type DescriptionListOrientationType = keyof typeof orientationClasses;
/** A value of the DescriptionList's `columns` Prop. */
export type DescriptionListColumnsType = keyof typeof columnsClasses;
/** A value of the DescriptionList's `size` Prop. */
export type DescriptionListSizeType = keyof typeof sizeClasses;
/** The name of a Part inside a DescriptionList. */
export type DescriptionListPartType = keyof typeof partClasses;

const orientationClasses = {
    vertical: "[:where(&>*)]:flex-col",
    // The details go under the term where they have less than 10rem.
    horizontal: "[:where(&>*)]:flex-row [:where(&>*)]:flex-wrap [:where(&>*)]:gap-x-4 [:where(&>*>dd)]:flex-1 [:where(&>*>dd)]:basis-40 [:where(&>*>dt)]:w-36",
} as const;

// Each item is as wide as the list until the list has room for more.
const columnsClasses = {
    1: "",
    2: "@md:[:where(&>*)]:basis-[calc((100%-1.5rem)/2)]",
    3: "@md:[:where(&>*)]:basis-[calc((100%-1.5rem)/2)] @2xl:[:where(&>*)]:basis-[calc((100%-3rem)/3)]",
    4: "@md:[:where(&>*)]:basis-[calc((100%-1.5rem)/2)] @2xl:[:where(&>*)]:basis-[calc((100%-4.5rem)/4)]",
} as const;

const sizeClasses = {
    sm: "gap-y-3 text-xs",
    md: "gap-y-4 text-sm",
    lg: "gap-y-6 text-base",
} as const;

// A line over every item but those of the first row.
const dividedClasses = {
    base: "[&>:first-child]:border-t-0 [:where(&>*)]:border-t",
    size: {
        sm: "gap-y-0 [:where(&>*)]:py-2",
        md: "gap-y-0 [:where(&>*)]:py-3",
        lg: "gap-y-0 [:where(&>*)]:py-4",
    },
    columns: {
        1: "",
        2: "@md:[&>:nth-child(2)]:border-t-0",
        3: "@md:[&>:nth-child(2)]:border-t-0 @2xl:[&>:nth-child(3)]:border-t-0",
        4: "@2xl:[&>:nth-child(-n+4)]:border-t-0 @md:[&>:nth-child(2)]:border-t-0",
    },
} as const;

const descriptionListClasses = {
    base: "@container m-0 flex w-full flex-wrap gap-x-6 [:where(&>*)]:flex [:where(&>*)]:min-w-0 [:where(&>*)]:basis-full",
    variants: {
        orientation: orientationClasses,
        size: sizeClasses,
    },
};

const partClasses = {
    item: "",
    term: "text-muted-foreground",
    details: "m-0 min-w-0 wrap-anywhere text-foreground",
} as const;

/** The Props of the DescriptionList: the source of their values and defaults. */
export const descriptionListProps = {
    terms: { type: "text-list", required: true },
    details: { type: "text-list", required: true },
    orientation: {
        type: "enum",
        values: Object.keys(
            orientationClasses,
        ) as DescriptionListOrientationType[],
        default: "vertical",
    },
    columns: { type: "number", min: 1, max: 4, whole: true, default: 1 },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as DescriptionListSizeType[],
        default: "md",
    },
    divided: { type: "boolean", default: false },
} as const;

/** The DescriptionList: names with their values, as a `dl`. */
export const descriptionListDefinition: ComponentDefinitionType<
    typeof descriptionListProps
> = /* @__PURE__ */ defineComponent({
    name: "DescriptionList",
    description: "Names with their values.",
    pattern: "static",
    parts: { root: { element: "dl" } },
    children: [],
    props: descriptionListProps,
    classes: descriptionListClasses,
});

/**
 * Gives the classes of the `dl`, which also place its items.
 *
 * @example
 * descriptionListClassName({
 *     orientation: "horizontal",
 *     columns: 2,
 *     size: "md",
 *     divided: true,
 * });
 * @see {@link descriptionListDefinition} The Definition of the DescriptionList.
 */
export function descriptionListClassName(input: {
    /** Whether the details are under the term or beside it. */
    readonly orientation: DescriptionListOrientationType;
    /** The most items in a row. */
    readonly columns: DescriptionListColumnsType;
    /** The size of the words and of the space between items. */
    readonly size: DescriptionListSizeType;
    /** Whether a line is between the rows. */
    readonly divided: boolean;
}): string {
    const { columns, divided, ...variants } = input;

    return cn(
        classNameOf(descriptionListClasses, variants),
        columnsClasses[columns],
        divided && [
            dividedClasses.base,
            dividedClasses.size[input.size],
            dividedClasses.columns[input.columns],
        ],
    );
}

/**
 * Gives the classes of one Part inside a DescriptionList.
 *
 * @example
 * descriptionListPartClassName("term");
 * @see {@link descriptionListDefinition} The Definition of the DescriptionList.
 */
export function descriptionListPartClassName(
    part: DescriptionListPartType,
): string {
    return partClasses[part];
}
