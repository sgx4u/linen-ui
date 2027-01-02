/**
 * The styled Message's Definition. `align` sets the side of the row and
 * the color of the bubble together: `end` is the reader's own message. A
 * Link, its focus ring and muted text take the bubble's own text color,
 * so they keep their contrast on its background. A muted Badge or Avatar has a
 * background of its own, so it keeps its own text color.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the Message's `align` Prop: the side of the row, where `end` is
 * the reader's own message.
 */
export type MessageAlignType = keyof typeof alignClasses;

/** A value of the Message's `variant` Prop: how its bubble looks. */
export type MessageVariantType = keyof typeof bubbleVariantClasses;
/** A value of the Message's `radius` Prop: how round its bubble is. */
export type MessageRadiusType = keyof typeof radiusClasses;

const baseClasses = "flex gap-2 wrap-anywhere";

const alignClasses = {
    start: "flex-row",
    end: "flex-row-reverse",
} as const;

const bubbleClasses = "w-fit max-w-sm px-3 py-2 text-sm whitespace-pre-wrap [&_.text-muted-foreground:not(.bg-muted,.bg-muted-accent)]:text-inherit [&_a]:text-inherit [&_a]:underline [&_a:focus-visible]:outline-current";

const bubbleVariantClasses = {
    // The one for the side of the Message.
    auto: "",
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    muted: "bg-muted text-foreground",
    tinted: "bg-primary-accent text-foreground",
    outline: "border text-foreground",
    ghost: "px-0 text-foreground",
    danger: "bg-danger text-danger-foreground",
} as const;

const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-3xl",
    "4xl": "rounded-4xl",
    full: "rounded-full",
} as const;

const messageClasses = { base: baseClasses, variants: { align: alignClasses } };

/** The name of a Part inside a Message. */
export type MessagePartType = keyof typeof partClasses;

const partClasses = {
    avatar: "contents",
    body: "flex min-w-0 flex-col gap-1.5",
    name: "text-xs font-medium",
    nameAtEnd: "text-end",
    footer: "flex min-h-7 flex-wrap items-center gap-1 text-xs text-muted-foreground",
    footerAtEnd: "justify-end",
    // Over those of a ghost Button.
    action: "text-muted-foreground hover:text-foreground aria-pressed:text-foreground aria-pressed:[&_svg]:fill-muted",
} as const;

/** The Props of the Message: the source of their values and defaults. */
export const messageProps = {
    text: { type: "text" },
    align: {
        type: "enum",
        values: Object.keys(alignClasses) as MessageAlignType[],
        default: "start",
    },
    variant: {
        type: "enum",
        values: Object.keys(bubbleVariantClasses) as MessageVariantType[],
        default: "auto",
    },
    radius: {
        type: "enum",
        values: Object.keys(radiusClasses) as MessageRadiusType[],
        default: "md",
    },
    name: { type: "text" },
    src: { type: "text", format: "url" },
} as const;

/**
 * The Message: one message of a conversation, with the name of who wrote it.
 * Its children may only be Icon, Image, Link, Loader and Text.
 */
export const messageDefinition: ComponentDefinitionType<typeof messageProps> =
    /* @__PURE__ */ defineComponent({
        name: "Message",
        description: "One message of a conversation, with the name of who wrote it.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: ["Icon", "Image", "Link", "Loader", "Text"],
        props: messageProps,
        classes: messageClasses,
    });

/**
 * Gives the classes of the Message's row for one side.
 *
 * @example
 * messageClassName("end");
 * @see {@link messageDefinition} The Definition of the Message.
 * @see {@link messageBubbleClassName} Gives the classes of the bubble for one
 * side.
 */
export function messageClassName(align: MessageAlignType): string {
    return classNameOf(messageClasses, { align });
}

/**
 * Gives the classes of the bubble for one side, Variant and radius.
 *
 * With `auto` it has the primary color at the end of the row, and is muted at
 * the start.
 *
 * A link and muted text inside take the bubble's text color, so they keep
 * their contrast on its background.
 *
 * @example
 * messageBubbleClassName({ align: "end", variant: "auto", radius: "lg" });
 * @see {@link messageDefinition} The Definition of the Message.
 * @see {@link messageClassName} Gives the classes of the Message's row
 * for one side.
 */
export function messageBubbleClassName(input: {
    /** The side of the row. */
    readonly align: MessageAlignType;
    /** The Variant to draw. */
    readonly variant: MessageVariantType;
    /** How round the corners are. */
    readonly radius: MessageRadiusType;
}): string {
    const isEnd = input.align === "end";
    const side = isEnd ? "primary" : "muted";

    return cn(
        bubbleClasses,
        isEnd && "ms-auto",
        bubbleVariantClasses[input.variant === "auto" ? side : input.variant],
        radiusClasses[input.radius],
    );
}

/**
 * Gives the classes of one Part inside a Message, other than the bubble.
 *
 * @example
 * messagePartClassName("name");
 * @see {@link messageDefinition} The Definition of the Message.
 */
export function messagePartClassName(part: MessagePartType): string {
    return partClasses[part];
}
