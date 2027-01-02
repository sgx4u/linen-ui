/**
 * The styled List's Definition. The classes give each
 * kind its marker.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the List's `as` Prop: `ul` is bulleted and `ol` numbered. */
export type ListKindType = keyof typeof kindClasses;

// Beside other content, wide content scrolls or wraps instead of widening it.
const baseClasses = "max-w-full text-foreground";

const kindClasses = {
    ul: "list-disc ps-5",
    // Room for a number of three digits, which hangs in the padding.
    ol: "list-decimal ps-10",
} as const;

const listClasses = { base: baseClasses, variants: { as: kindClasses } };

/** The Props of the List: the source of their values and defaults. */
export const listProps = {
    as: {
        type: "enum",
        values: Object.keys(kindClasses) as ListKindType[],
        default: "ul",
    },
} as const;

/** The List: a bulleted or numbered group whose children are ListItems only. */
export const listDefinition: ComponentDefinitionType<typeof listProps> =
    /* @__PURE__ */ defineComponent({
        name: "List",
        description: "A bulleted or numbered group of items.",
        pattern: "static",
        parts: {
            root: { element: "ul" },
        },
        children: ["ListItem"],
        props: listProps,
        classes: listClasses,
    });

/**
 * Gives the classes of a List for one kind.
 *
 * @example
 * listClassName("ol");
 * @see {@link listDefinition} The Definition of the List.
 */
export function listClassName(kind: ListKindType): string {
    return classNameOf(listClasses, { as: kind });
}
