/**
 * The Parts of the Chat: the messages of a conversation, turn by turn, and the
 * place of the field under them.
 */

import {
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot } from "linen-ui/react";
import {
    AutoScroller,
    type AutoScrollerPropsType,
} from "../../../elements/auto-scroller/react/auto-scroller.js";
import {
    chatClassName,
    chatPartClassName,
    chatProps,
    type ChatPartType,
} from "../core/chat-definition.js";

/** The Props of a `Chat`: its name, and those of a `section`. */
export type ChatPropsType = Omit<
    ComponentPropsWithRef<"section">,
    "aria-label"
> & {
    /**
     * The accessible name of the conversation.
     *
     * @defaultValue `"Chat"`
     */
    readonly label?: string | undefined;
};

/**
 * The Props of a `ChatMessages`: those of an AutoScroller, without its `height`,
 * because the messages take what the `Chat` has left.
 */
export type ChatMessagesPropsType = Omit<
    AutoScrollerPropsType,
    "label" | "height"
> & {
    /**
     * The accessible name of the region that scrolls.
     *
     * @defaultValue `"Messages"`
     */
    readonly messagesLabel?: string | undefined;
    /**
     * Whether a reply is still being written. A screen reader reads it once it is
     * whole.
     *
     * @defaultValue `false`
     */
    readonly busy?: boolean | undefined;
};

/** The Props of the other Parts of a Chat: those of a `div`. */
export type ChatPartPropsType = ComponentPropsWithRef<"div">;

/**
 * Renders the box of a conversation. It fills the element around it, so give
 * that a height.
 *
 * @example
 * <Chat>
 *     <ChatMessages>
 *         <ChatTurn>
 *             <MessageModule align="end" text="How long is a day on Mars?" />
 *             <MessageModule variant="ghost" text="24 hours and 37 minutes." />
 *         </ChatTurn>
 *     </ChatMessages>
 *     <ChatFooter><PromptInput onSend={send} /></ChatFooter>
 * </Chat>
 * @see {@link ChatTurn}
 */
export function Chat({
    label = chatProps.label.default,
    className,
    ...props
}: ChatPropsType): ReactElement {
    return (
        <section
            data-slot="chat"
            {...props}
            aria-label={label}
            className={cn(chatClassName(), className)}
        />
    );
}

/** Renders one of the plain boxes of a Chat. */
function ChatPart({
    part,
    className,
    ...props
}: ChatPartPropsType & {
    /** Which one. */
    readonly part: ChatPartType;
}): ReactElement {
    return (
        <div {...props} className={cn(chatPartClassName(part), className)} />
    );
}

/**
 * Renders a bar over the messages, for the title and a button such as "New chat".
 *
 * @example
 * <ChatHeader>Trip to Mars <Button size="sm" onClick={reset}>New chat</Button></ChatHeader>
 * @see {@link Chat}
 */
export function ChatHeader(props: ChatPartPropsType): ReactElement {
    return <ChatPart data-slot="chat-header" {...props} part="header" />;
}

/**
 * Renders the messages in a region that stays at the newest while they arrive,
 * until the reader scrolls up. A button goes back to it.
 *
 * @example
 * <ChatMessages busy={isStreaming}>
 *     <ChatTurn>…</ChatTurn>
 * </ChatMessages>
 * @see {@link ChatTurn}
 * @see {@link ChatEmpty} What shows before the first one.
 */
export function ChatMessages({
    messagesLabel = chatProps.messagesLabel.default,
    busy = chatProps.busy.default,
    className,
    children,
    ...props
}: ChatMessagesPropsType): ReactElement {
    return (
        <AutoScroller
            {...props}
            data-chat-region=""
            label={messagesLabel}
            className={cn(chatPartClassName("region"), className)}
        >
            <div
                data-slot="chat-messages"
                role="log"
                aria-busy={busy}
                className={chatPartClassName("messages")}
            >
                {children}
            </div>
        </AutoScroller>
    );
}

/**
 * Holds a question and everything that answers it. A new one scrolls into view
 * with its question at the top, and the reply grows under it without moving the
 * page until it is longer than the view.
 *
 * @example
 * <ChatTurn>
 *     <MessageModule align="end" text="Hello" />
 *     <Agent><AgentReasoning running /></Agent>
 * </ChatTurn>
 * @see {@link ChatMessages}
 */
export function ChatTurn({ ref, ...props }: ChatPartPropsType): ReactElement {
    const turn = useRef<HTMLDivElement>(null);

    // Asking something new goes to it, also for a reader who was further up. A
    // turn that is put before others is an older one.
    useLayoutEffect(() => {
        const element = turn.current as HTMLDivElement;
        const region = element.closest("[data-chat-region]");
        if (element.nextElementSibling === null) {
            region?.scrollTo({ top: region.scrollHeight, behavior: "instant" });
        }
    }, []);

    return (
        <Slot ref={turn}>
            <ChatPart data-slot="chat-turn" {...props} ref={ref} part="turn" />
        </Slot>
    );
}

/**
 * Renders what is in the middle of the messages before the first one, such as a
 * greeting and a few suggestions.
 *
 * @example
 * {messages.length === 0 && <ChatEmpty>What can I do for you?</ChatEmpty>}
 * @see {@link ChatMessages}
 */
export function ChatEmpty(props: ChatPartPropsType): ReactElement {
    return <ChatPart data-slot="chat-empty" {...props} part="empty" />;
}

/**
 * Renders the place under the messages, for a `PromptInput`.
 *
 * @example
 * <ChatFooter><PromptInput onSend={send} /></ChatFooter>
 * @see {@link Chat}
 */
export function ChatFooter(props: ChatPartPropsType): ReactElement {
    return <ChatPart data-slot="chat-footer" {...props} part="footer" />;
}
