/**
 * The Chat's Definition: the place of a conversation with an agent. The messages
 * and the field are Components of their own, so the classes here only place them.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The name of a Part of a Chat that has classes of its own. */
export type ChatPartType = keyof typeof partClasses;

const chatClasses = {
    base: "flex size-full min-h-0 min-w-0 flex-col",
};

const partClasses = {
    header: "flex min-h-14 shrink-0 items-center justify-between gap-2 border-b px-4 py-2 text-sm font-medium",
    // A turn measures itself by the height of this box.
    region: "@container-size px-4",
    // Without a height around it, a box that measures itself would close.
    regionAlone: "[contain-intrinsic-height:20rem]",
    messages: "mx-auto flex min-h-full w-full max-w-3xl flex-col gap-6 py-6",
    // The last turn fills the view, so its question is at the top of it and the
    // reply grows under it without a move. The three rems are the space around.
    turn: "flex min-w-0 flex-col gap-4 last:min-h-[calc(100cqh-3rem)]",
    empty: "m-auto flex w-full max-w-lg flex-col items-center gap-3 text-center text-sm text-muted-foreground",
    // As wide as the messages with the space beside them. The messages fade out
    // over it, into the color of the page or the `--hint-color` of a ScrollArea.
    footer: "relative mx-auto w-full max-w-200 shrink-0 px-4 pb-4 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-6 before:bg-linear-to-t before:from-(--hint-color,var(--color-background)) before:to-transparent",
} as const;

/** The Props of the Chat: the source of their values and defaults. */
export const chatProps = {
    label: { type: "text", default: "Chat" },
    messagesLabel: { type: "text", default: "Messages" },
    title: { type: "text" },
    height: { type: "number", min: 1 },
    busy: { type: "boolean", default: false },
    action: { type: "text", format: "url" },
    placeholder: { type: "text" },
} as const;

/**
 * The Chat: a conversation with an agent.
 */
export const chatDefinition: ComponentDefinitionType<typeof chatProps> =
    /* @__PURE__ */ defineComponent({
        name: "Chat",
        description: "A conversation with an agent, and the field to go on.",
        pattern: "static",
        parts: {
            root: { element: "section", nameRequired: true },
            messages: { element: "div", role: "log" },
        },
        // The field is no child: it stands under the messages, outside their log.
        children: [
            "Agent",
            "Attachment",
            "Checkpoint",
            "ConversationMarker",
            "Message",
            "Text",
        ],
        props: chatProps,
        nameProp: "label",
        classes: chatClasses,
    });

/**
 * Gives the classes of the box of a Chat. It fills the element around it.
 *
 * @example
 * chatClassName();
 * @see {@link chatPartClassName} Gives those of what is in it.
 */
export function chatClassName(): string {
    return classNameOf(chatClasses);
}

/**
 * Gives the classes of one Part of a Chat.
 *
 * @example
 * chatPartClassName("turn");
 * @see {@link chatClassName} Gives those of the box around them.
 */
export function chatPartClassName(part: ChatPartType): string {
    return partClasses[part];
}
