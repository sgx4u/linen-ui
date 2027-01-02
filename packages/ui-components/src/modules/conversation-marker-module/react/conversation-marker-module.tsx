/**
 * The module of the ConversationMarker: its root, drawn from a few Props. A
 * ConversationMarker Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    ConversationMarker,
    type ConversationMarkerPropsType,
} from "../../../elements/conversation-marker/react/conversation-marker.js";

/**
 * The Props of a `ConversationMarkerModule`: those of a `ConversationMarker`,
 * and its words.
 */
export type ConversationMarkerModulePropsType = ConversationMarkerPropsType & {
    /** The words, used when there are no `children`. */
    readonly text?: ReactNode;
};

/**
 * Renders a line between messages.
 *
 * The words are the children, or `text` when the children are `undefined` or
 * `null`; with neither the line has no words. A `note` has the `status` role,
 * so it is a polite live region. A `row` and a `divider` have no role.
 *
 * @example
 * <ConversationMarkerModule text="SGX4U joined" />
 * @see {@link ConversationMarker} Composes the Parts by hand.
 */
export function ConversationMarkerModule({
    text,
    children,
    ...root
}: ConversationMarkerModulePropsType): ReactElement {
    return (
        <ConversationMarker {...root}>{children ?? text}</ConversationMarker>
    );
}
