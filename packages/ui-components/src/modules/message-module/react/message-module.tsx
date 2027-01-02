/**
 * The module of the Message: its Parts, arranged from a few Props. A Message
 * Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageFooter,
    MessageName,
    type MessageContentPropsType,
    type MessagePartPropsType,
    type MessagePropsType,
} from "../../../elements/message/react/message.js";
import { AvatarModule } from "../../avatar-module/react/avatar-module.js";
import { isDrawn, textBefore } from "linen-ui/react";

/** The Props of a `MessageModule`: those of a `Message`, and what its Parts show. */
export type MessageModulePropsType = MessagePropsType & {
    /** The words in the bubble, before its children. */
    readonly text?: string | undefined;
    /**
     * How the bubble looks: `primary`, `secondary`, `muted`, `danger`, `tinted`
     * with a light wash, `outline`, or `ghost` with no bubble. With `auto` it is
     * `primary` at the end of the row and `muted` at the start.
     * @defaultValue `"auto"`
     */
    readonly variant?: MessageContentPropsType["variant"];
    /**
     * How round the bubble is, from `none` to `full`.
     * @defaultValue `"md"`
     */
    readonly radius?: MessageContentPropsType["radius"];
    /** The sender's name. With none, there is no Avatar and no name. */
    readonly name?: string | undefined;
    /** The URL of the Avatar's picture. It is not used without `name`. */
    readonly src?: string | undefined;
    /** What is under the bubble, such as a `MessageCopy`. */
    readonly footer?: ReactNode;
    /** More Props for the box of the Avatar. */
    readonly avatarProps?: MessagePartPropsType | undefined;
    /** More Props for the sender's name. */
    readonly nameProps?: MessagePartPropsType | undefined;
    /** More Props for the bubble. */
    readonly contentProps?: MessageContentPropsType | undefined;
};

/**
 * Renders a bubble, with an Avatar and the name when `name` is given.
 *
 * The bubble holds `text`, then the children; with neither, the bubble is
 * empty. `src` is the picture of the Avatar, which shows the initials of
 * `name` without one. The row has no role or accessible name of its own.
 *
 * @decision The Avatar is hidden from a screen reader, because the name beside
 * it says the same.
 * @example
 * <MessageModule name="Theme Designer" text="Hello" align="end" />
 * @see {@link AvatarModule} The picture beside the bubble.
 * @see {@link Message} Composes the Parts by hand.
 */
export function MessageModule({
    text,
    variant,
    radius,
    name,
    src,
    footer,
    avatarProps,
    nameProps,
    contentProps,
    children,
    ...root
}: MessageModulePropsType): ReactElement {
    const isNamed = name !== undefined && name !== "";

    return (
        <Message {...root}>
            {isNamed && (
                <MessageAvatar {...avatarProps}>
                    <AvatarModule name={name} size="sm" src={src} />
                </MessageAvatar>
            )}
            <MessageBody>
                {isNamed && <MessageName {...nameProps}>{name}</MessageName>}
                <MessageContent
                    variant={variant}
                    radius={radius}
                    {...contentProps}
                >
                    {textBefore(text, children)}
                </MessageContent>
                {isDrawn(footer) && <MessageFooter>{footer}</MessageFooter>}
            </MessageBody>
        </Message>
    );
}
