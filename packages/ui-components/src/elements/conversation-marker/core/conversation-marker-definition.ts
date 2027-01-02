/**
 * The styled ConversationMarker's Definition. A divider draws its lines
 * with CSS and has no `separator` role, because the words inside one are
 * not read out.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the ConversationMarker's `variant` Prop. */
export type ConversationMarkerVariantType = keyof typeof variantClasses;

const baseClasses = "flex items-center gap-2 text-sm wrap-anywhere";
const variantClasses = {
    note: "justify-center text-muted-foreground",
    row: "rounded-md border p-3 text-foreground",
    divider: "text-center text-muted-foreground before:h-px before:min-w-6 before:flex-1 before:bg-border after:h-px after:min-w-6 after:flex-1 after:bg-border forced-colors:before:bg-[CanvasText] forced-colors:after:bg-[CanvasText]",
    plain: "text-foreground",
    border: "border-b pb-2 text-muted-foreground",
} as const;

const conversationMarkerClasses = {
    base: baseClasses,
    variants: { variant: variantClasses },
};

/** The name of a Part inside a ConversationMarker. */
export type ConversationMarkerPartType = keyof typeof partClasses;

const partClasses = {
    icon: "flex shrink-0 items-center justify-center [&_svg]:size-4",
    content: "min-w-0",
} as const;

/** The Props of the ConversationMarker: the source of their values and defaults. */
export const conversationMarkerProps = {
    text: { type: "text", required: true },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as ConversationMarkerVariantType[],
        default: "note",
    },
} as const;

/**
 * The ConversationMarker: a line between messages that shows its `text`.
 */
export const conversationMarkerDefinition: ComponentDefinitionType<
    typeof conversationMarkerProps
> = /* @__PURE__ */ defineComponent({
    name: "ConversationMarker",
    description: "A line between messages: a note, a bordered row or a labelled divider.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: [],
    props: conversationMarkerProps,
    classes: conversationMarkerClasses,
});

/**
 * Gives the classes of a ConversationMarker for one Variant.
 *
 * @example
 * conversationMarkerClassName("divider");
 * @see {@link conversationMarkerDefinition} The Definition of the
 * ConversationMarker.
 */
export function conversationMarkerClassName(
    variant: ConversationMarkerVariantType,
): string {
    return classNameOf(conversationMarkerClasses, { variant });
}

/**
 * Gives the classes of one Part inside a ConversationMarker.
 *
 * @example
 * conversationMarkerPartClassName("icon");
 * @see {@link conversationMarkerDefinition} The Definition of the
 * ConversationMarker.
 */
export function conversationMarkerPartClassName(
    part: ConversationMarkerPartType,
): string {
    return partClasses[part];
}
