/**
 * The styled ListItem's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    textColorClassName,
    textProps,
} from "../../text/core/text-definition.js";
import type { TextColorType } from "../../text/core/text-definition.js";

const baseClasses = "text-base wrap-break-word";

const listItemClasses = { base: baseClasses };

/** The Props of the ListItem: the source of their values and defaults. */
export const listItemProps = {
    text: { type: "text" },
    color: textProps.color as typeof textProps.color,
} as const;

/** The ListItem: one entry of a List. It takes any child. */
export const listItemDefinition: ComponentDefinitionType<typeof listItemProps> =
    /* @__PURE__ */ defineComponent({
        name: "ListItem",
        description: "One entry of a List.",
        pattern: "static",
        parts: {
            root: { element: "li" },
        },
        children: "any",
        props: listItemProps,
        classes: listItemClasses,
    });

/**
 * Gives the classes of a ListItem for one color.
 *
 * @example
 * listItemClassName("default");
 * @see {@link listItemDefinition} The Definition of the ListItem.
 */
export function listItemClassName(color: TextColorType): string {
    return cn(classNameOf(listItemClasses), textColorClassName(color));
}
