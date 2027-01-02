/**
 * The styled Checkpoint: a divider between messages with a button that goes back
 * to it.
 */

import {
    useImperativeHandle,
    useRef,
    useState,
    type ReactElement,
    type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import { Bookmark } from "lucide-react";
import {
    checkpointClassName,
    checkpointPartClassName,
    checkpointProps,
} from "../core/checkpoint-definition.js";
import { Button } from "../../../elements/button/react/button.js";
import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
    type ConversationMarkerPropsType,
} from "../../../elements/conversation-marker/react/conversation-marker.js";
import {
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "../../../elements/dialog/react/dialog-parts.js";
import { Dialog } from "../../../elements/dialog/react/dialog.js";

/** The Props of a `Checkpoint`, and every other one of a `div`. */
export type CheckpointPropsType = Omit<
    ConversationMarkerPropsType,
    "variant" | "children"
> & {
    /**
     * What the point is called.
     * @defaultValue `"Checkpoint"`
     */
    readonly label?: ReactNode;
    /**
     * A picture before the label. `null` draws none. Left out, it is a
     * bookmark.
     */
    readonly icon?: ReactNode;
    /** More about the point, such as its time. */
    readonly description?: ReactNode;
    /** Goes back to the point. Without it there is no button. */
    readonly onRestore?: (() => void) | undefined;
    /**
     * The words of the button.
     * @defaultValue `"Restore"`
     */
    readonly restoreLabel?: string | undefined;
    /**
     * Whether a dialog asks first, as later messages are removed.
     * @defaultValue `false`
     */
    readonly confirm?: boolean | undefined;
    /**
     * What the dialog says before it goes back.
     * @defaultValue `"Later messages are removed."`
     */
    readonly question?: string | undefined;
    /**
     * The words of the button of the dialog that changes nothing.
     * @defaultValue `"Cancel"`
     */
    readonly cancelLabel?: string | undefined;
    /**
     * Whether the conversation is at this point, which then has no button.
     * @defaultValue `false`
     */
    readonly current?: boolean | undefined;
};

/**
 * Renders a line in a conversation to go back to, with a button that does.
 *
 * With `confirm`, only the buttons of the dialog close it. The button may go away
 * as `onRestore` runs, so focus is on the line by then.
 *
 * @example
 * <Checkpoint description="10:24" confirm onRestore={() => restore(id)} />
 * @see {@link ConversationMarker} A line without a button.
 */
export function Checkpoint({
    label = checkpointProps.label.default,
    icon = <Bookmark />,
    description,
    onRestore,
    restoreLabel = checkpointProps.restoreLabel.default,
    confirm = checkpointProps.confirm.default,
    question = checkpointProps.question.default,
    cancelLabel = checkpointProps.cancelLabel.default,
    current = checkpointProps.current.default,
    className,
    ref,
    ...props
}: CheckpointPropsType): ReactElement {
    const [asking, setAsking] = useState(false);
    const line = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => line.current as HTMLDivElement, []);
    const button = {
        variant: "outline",
        size: "xs",
        className: checkpointPartClassName("restore"),
    } as const;
    /** Goes back to the point. The button may go away, so focus moves first. */
    const goBack = (): void => {
        line.current?.focus();

        return onRestore?.();
    };

    return (
        <ConversationMarker
            data-slot="checkpoint"
            data-state={current ? "current" : undefined}
            aria-current={current || undefined}
            tabIndex={-1}
            {...props}
            ref={line}
            variant="divider"
            className={cn(checkpointClassName(), className)}
        >
            {isDrawn(icon) && (
                <ConversationMarkerIcon>{icon}</ConversationMarkerIcon>
            )}
            <ConversationMarkerContent>
                <span className={checkpointPartClassName("label")}>
                    {label}
                </span>
                {isDrawn(description) && (
                    <span className={checkpointPartClassName("description")}>
                        {description}
                    </span>
                )}
            </ConversationMarkerContent>
            {current || onRestore === undefined ? null : confirm ? (
                <Dialog open={asking} onOpenChange={setAsking}>
                    <DialogTrigger {...button}>{restoreLabel}</DialogTrigger>
                    <DialogContent role="alertdialog" size="sm">
                        <DialogTitle>{restoreLabel}?</DialogTitle>
                        <DialogDescription>{question}</DialogDescription>
                        <div className={checkpointPartClassName("actions")}>
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    setAsking(false);
                                }}
                            >
                                {cancelLabel}
                            </Button>
                            <Button
                                variant="danger"
                                onClick={() => {
                                    // At once: the open dialog keeps the
                                    // focus, and gives it back as it closes.
                                    flushSync(() => {
                                        setAsking(false);
                                    });
                                    goBack();
                                }}
                            >
                                {restoreLabel}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            ) : (
                <Button {...button} onClick={goBack}>
                    {restoreLabel}
                </Button>
            )}
        </ConversationMarker>
    );
}
