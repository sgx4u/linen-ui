/**
 * The buttons under a Message: one of your own, and one that copies text.
 */

import { type ReactElement, type ReactNode } from "react";
import { Copy } from "lucide-react";
import { cn } from "linen-ui";
import { useCopy } from "linen-ui/react";
import { messagePartClassName } from "../core/message-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import { Icon } from "../../icon/react/icon.js";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "../../tooltip/react/tooltip.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a `MessageAction`: those of a Button, and its name. */
export type MessageActionPropsType = Omit<
    ButtonPropsType,
    "label" | "aria-label" | "aria-pressed" | "size" | "variant"
> & {
    /** What it does, as its accessible name and its Tooltip. */
    readonly label: string;
    /** Whether it is on, for one that stays on, such as a good answer. */
    readonly pressed?: boolean | undefined;
    /** Its icon. */
    readonly children?: ReactNode;
};

/** The Props of a `MessageCopy`. */
export type MessageCopyPropsType = Omit<
    MessageActionPropsType,
    "label" | "pressed" | "children" | "onClick"
> & {
    /** The text it copies. */
    readonly text: string;
    /**
     * What it does.
     *
     * @defaultValue `"Copy"`
     */
    readonly label?: string | undefined;
    /**
     * What it says for a moment after it copied.
     *
     * @defaultValue `"Copied"`
     */
    readonly copiedLabel?: string | undefined;
};

/**
 * Renders one small button for a message, with its name in a Tooltip.
 *
 * @example
 * <MessageAction label="Good answer" pressed={isGood} onClick={toggle}>
 *     <ThumbsUp />
 * </MessageAction>
 * @see MessageFooter, the row it is in.
 */
export function MessageAction({
    label,
    pressed,
    className,
    children,
    ...props
}: MessageActionPropsType): ReactElement {
    return (
        <Tooltip>
            <TooltipTrigger>
                <Button
                    data-slot="message-action"
                    {...props}
                    variant="ghost"
                    size="icon-xs"
                    aria-label={label}
                    aria-pressed={pressed}
                    className={cn(messagePartClassName("action"), className)}
                >
                    {children}
                </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
        </Tooltip>
    );
}

/**
 * Renders a button that copies text, and says for a moment that it did. When the
 * browser does not allow it the button stays as it is and the page reports the
 * error.
 *
 * @example
 * <MessageCopy text="Hello" />
 * @see {@link MessageAction} A button for something else.
 */
export function MessageCopy({
    text,
    label = "Copy",
    copiedLabel = "Copied",
    ...props
}: MessageCopyPropsType): ReactElement {
    const [isCopied, copy] = useCopy();

    return (
        <>
            <MessageAction
                {...props}
                label={isCopied ? copiedLabel : label}
                onClick={() => copy(text)}
            >
                {isCopied ? (
                    <Icon name="check" className="size-3.5" />
                ) : (
                    <Copy />
                )}
            </MessageAction>
            <VisuallyHidden role="status">
                {isCopied ? copiedLabel : ""}
            </VisuallyHidden>
        </>
    );
}
