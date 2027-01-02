/**
 * A whole Chat around its messages. A Chat Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import { PromptInputModule } from "../../prompt-input/react/prompt-input-module.js";
import { chatPartClassName, chatProps } from "../core/chat-definition.js";
import {
    Chat,
    ChatFooter,
    ChatHeader,
    ChatMessages,
    type ChatPropsType,
} from "./chat.js";

/** The Props of a `ChatModule`: those of a `Chat`, and what its Parts show. */
export type ChatModulePropsType = Omit<ChatPropsType, "title"> & {
    /** What the bar over the messages shows. With none there is no bar. */
    readonly title?: ReactNode;
    /**
     * The height of the whole, in pixels. Left out, it is that of its box, or what
     * it takes with 20rem for the messages when the box has none.
     */
    readonly height?: number | undefined;
    /**
     * The accessible name of the messages.
     * @defaultValue `"Messages"`
     */
    readonly messagesLabel?: string | undefined;
    /**
     * The accessible name of the button that goes to the newest message.
     * @defaultValue `"Scroll to the end"`
     */
    readonly buttonLabel?: string | undefined;
    /**
     * Whether a reply is on its way.
     * @defaultValue `false`
     */
    readonly busy?: boolean | undefined;
    /**
     * What stands under the messages, such as a `PromptInput`. Left out, it is one
     * when there is an `action`.
     */
    readonly footer?: ReactNode;
    /** Where the browser sends the next message. A URL that can run script is left out. */
    readonly action?: string | undefined;
    /** What the empty field of an `action` shows. */
    readonly placeholder?: string | undefined;
};

/**
 * Renders a conversation: its title, the messages, which are the children, and the
 * field to go on.
 *
 * @example
 * <ChatModule title="Trip to Mars" footer={<PromptInputModule />}>
 *     <MessageModule align="end" text="How long is a day on Mars?" />
 *     <MessageModule variant="ghost" text="24 hours and 37 minutes." />
 * </ChatModule>
 * @see {@link Chat} Composes the Parts by hand.
 */
export function ChatModule({
    title,
    height,
    messagesLabel,
    buttonLabel,
    busy = chatProps.busy.default,
    action,
    placeholder,
    footer = action === undefined ? undefined : (
        <PromptInputModule action={action} placeholder={placeholder} />
    ),
    style,
    children,
    ...props
}: ChatModulePropsType): ReactElement {
    return (
        <Chat {...props} style={{ height, ...style }}>
            {isDrawn(title) && <ChatHeader>{title}</ChatHeader>}
            <ChatMessages
                messagesLabel={messagesLabel}
                buttonLabel={buttonLabel}
                busy={busy}
                className={
                    height === undefined
                        ? chatPartClassName("regionAlone")
                        : undefined
                }
            >
                {children}
            </ChatMessages>
            {isDrawn(footer) && <ChatFooter>{footer}</ChatFooter>}
        </Chat>
    );
}
