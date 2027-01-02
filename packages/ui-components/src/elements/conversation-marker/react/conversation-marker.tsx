/**
 * The Parts of the styled ConversationMarker. Markup and classes only: they
 * share no state.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    conversationMarkerClassName,
    conversationMarkerPartClassName,
    conversationMarkerProps,
    type ConversationMarkerVariantType,
} from "../core/conversation-marker-definition.js";

/** The Props of a `ConversationMarker`: its look, and every one of a `div`. */
export type ConversationMarkerPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The look of the line: a centred `note`, a `row` in a box, a `divider` with
     * lines beside the words, a `plain` one, or one with a `border` under it.
     * @defaultValue `"note"`
     */
    readonly variant?: ConversationMarkerVariantType | undefined;
};

/** The Props of a `ConversationMarkerIcon` and a `ConversationMarkerContent`: those of a `span`. */
export type ConversationMarkerPartPropsType = ComponentPropsWithRef<"span">;

/**
 * Renders a line between messages. A `note` has the `status` role, so it is a
 * polite live region.
 *
 * @example
 * <ConversationMarker variant="divider">
 *     <ConversationMarkerIcon><Calendar /></ConversationMarkerIcon>
 *     <ConversationMarkerContent>Today</ConversationMarkerContent>
 * </ConversationMarker>
 * @see ConversationMarkerModule, the whole of it from a few Props.
 */
export function ConversationMarker({
    variant = conversationMarkerProps.variant.default,
    className,
    ...props
}: ConversationMarkerPropsType): ReactElement {
    return (
        <div
            data-slot="conversation-marker"
            className={cn(conversationMarkerClassName(variant), className)}
            role={variant === "note" ? "status" : undefined}
            {...props}
        />
    );
}

/**
 * Renders a picture beside the words. A screen reader skips it.
 *
 * @example
 * <ConversationMarkerIcon><Calendar /></ConversationMarkerIcon>
 * @see {@link ConversationMarker}
 */
export function ConversationMarkerIcon({
    className,
    ...props
}: ConversationMarkerPartPropsType): ReactElement {
    return (
        <span
            data-slot="conversation-marker-icon"
            aria-hidden="true"
            {...props}
            className={cn(conversationMarkerPartClassName("icon"), className)}
        />
    );
}

/**
 * Renders the words of the line.
 *
 * @example
 * <ConversationMarkerContent>SGX4U joined</ConversationMarkerContent>
 * @see {@link ConversationMarker}
 */
export function ConversationMarkerContent({
    className,
    ...props
}: ConversationMarkerPartPropsType): ReactElement {
    return (
        <span
            data-slot="conversation-marker-content"
            {...props}
            className={cn(
                conversationMarkerPartClassName("content"),
                className,
            )}
        />
    );
}
