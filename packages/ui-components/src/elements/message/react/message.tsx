/**
 * The Parts of the styled Message. Markup and classes only: the root shares its
 * side with them.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    messageBubbleClassName,
    messageClassName,
    messagePartClassName,
    messageProps,
    type MessageAlignType,
    type MessageRadiusType,
    type MessageVariantType,
} from "../core/message-definition.js";

/** The Props of a `Message`: its side, and every one of a `div`. */
export type MessagePropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The side of the row and the color of the bubble: `start`, or `end`
     * for the reader's own message.
     *
     * @defaultValue `"start"`
     */
    readonly align?: MessageAlignType | undefined;
};

/** The Props of a `MessageAvatar` and a `MessageName`: those of a `span`. */
export type MessagePartPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `MessageBody` and a `MessageFooter`: those of a `div`. */
export type MessageBodyPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `MessageContent`: the look of the bubble, and every one of a `div`. */
export type MessageContentPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How the bubble looks: `primary`, `secondary`, `muted`, `danger`, `tinted`
     * with a light wash, `outline`, or `ghost` with no bubble. With `auto` it is
     * `primary` at the end of the row and `muted` at the start.
     * @defaultValue `"auto"`
     */
    readonly variant?: MessageVariantType | undefined;
    /**
     * How round the bubble is, from `none` to `full`.
     * @defaultValue `"md"`
     */
    readonly radius?: MessageRadiusType | undefined;
};

const MessageContext = createContext<MessageAlignType | null>(null);

/**
 * Renders the row of one message. Put an Avatar beside a `MessageBody` in it.
 * It has no role and no accessible name.
 *
 * @example
 * <Message align="end">
 *     <MessageAvatar><AvatarModule name="Theme Designer" size="sm" /></MessageAvatar>
 *     <MessageBody>
 *         <MessageName>Theme Designer</MessageName>
 *         <MessageContent>Hello</MessageContent>
 *     </MessageBody>
 * </Message>
 * @see MessageModule, the whole of it from a few Props.
 */
export function Message({
    align = messageProps.align.default,
    className,
    ...props
}: MessagePropsType): ReactElement {
    return (
        <MessageContext value={align}>
            <div
                data-slot="message"
                {...props}
                className={cn(messageClassName(align), className)}
            />
        </MessageContext>
    );
}

/**
 * Renders the picture beside the message. A screen reader skips it, so say who
 * wrote it in a `MessageName`.
 *
 * @example
 * <MessageAvatar><AvatarModule name="Theme Designer" size="sm" /></MessageAvatar>
 * @see {@link Message}
 */
export function MessageAvatar({
    className,
    ...props
}: MessagePartPropsType): ReactElement {
    return (
        <span
            data-slot="message-avatar"
            className={cn(messagePartClassName("avatar"), className)}
            aria-hidden="true"
            {...props}
        />
    );
}

/**
 * Renders the column of the name and the bubble.
 *
 * @example
 * <MessageBody><MessageContent>Hello</MessageContent></MessageBody>
 * @see {@link Message}
 */
export function MessageBody({
    className,
    ...props
}: MessageBodyPropsType): ReactElement {
    return (
        <div
            data-slot="message-body"
            {...props}
            className={cn(messagePartClassName("body"), className)}
        />
    );
}

/**
 * Renders who wrote the message, on the side of its Message.
 *
 * @example
 * <MessageName>Theme Designer</MessageName>
 * @see {@link MessageBody}
 */
export function MessageName({
    className,
    ...props
}: MessagePartPropsType): ReactElement {
    const isAtEnd = useContext(MessageContext) === "end";

    return (
        <span
            data-slot="message-name"
            {...props}
            className={cn(
                messagePartClassName("name"),
                isAtEnd && messagePartClassName("nameAtEnd"),
                className,
            )}
        />
    );
}

/**
 * Renders a row under the bubble, on the side of its Message, for a time or for
 * what can be done with the message.
 *
 * @example
 * <MessageFooter>
 *     <MessageCopy text="Hello" />
 *     <MessageAction label="Try again" onClick={retry}><RefreshCw /></MessageAction>
 * </MessageFooter>
 * @see MessageAction, one button in it.
 */
export function MessageFooter({
    className,
    ...props
}: MessageBodyPropsType): ReactElement {
    const isAtEnd = useContext(MessageContext) === "end";

    return (
        <div
            data-slot="message-footer"
            {...props}
            className={cn(
                messagePartClassName("footer"),
                isAtEnd && messagePartClassName("footerAtEnd"),
                className,
            )}
        />
    );
}

/**
 * Renders the bubble, on the side of its Message.
 *
 * @throws {Error} When it is not inside a `Message`.
 * @example
 * <MessageContent variant="outline">Hello</MessageContent>
 * @see {@link Message}
 */
export function MessageContent({
    variant = messageProps.variant.default,
    radius = messageProps.radius.default,
    className,
    ...props
}: MessageContentPropsType): ReactElement {
    const align = useContext(MessageContext);
    if (align === null) {
        throw new Error("MessageContent must be inside a Message.");
    }

    return (
        <div
            data-slot="message-content"
            {...props}
            className={cn(
                messageBubbleClassName({ align, variant, radius }),
                className,
            )}
        />
    );
}
