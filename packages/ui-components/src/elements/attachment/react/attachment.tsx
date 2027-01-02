/**
 * The Parts of the styled Attachment. Markup and classes only: the root shares
 * its state and layout with them.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { File } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    attachmentClassName,
    attachmentContentClassName,
    attachmentMediaClassName,
    attachmentPartClassName,
    attachmentProps,
    type AttachmentLayoutType,
    type AttachmentStateType,
} from "../core/attachment-definition.js";
import { Loader } from "../../loader/react/loader.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import { textClassName } from "../../text/core/text-definition.js";

/** The Props of an `Attachment`: how the file stands, and every one of a `div`. */
export type AttachmentPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Where the upload of the file stands: `waiting`, `uploading`, `processing`,
     * `ready` or `failed`.
     * @defaultValue `"ready"`
     */
    readonly state?: AttachmentStateType | undefined;
    /**
     * How it is laid out: in a `row`, as a `picture` over its words, or small and
     * as narrow as its words with `compact`.
     * @defaultValue `"row"`
     */
    readonly layout?: AttachmentLayoutType | undefined;
    /** The words for its states, for another language. */
    readonly labels?: Partial<AttachmentLabelsType> | undefined;
};

/** The Props of an `AttachmentMedia`, an `AttachmentContent` and an `AttachmentActions`: those of a `div`. */
export type AttachmentPartPropsType = ComponentPropsWithRef<"div">;

/** The Props of an `AttachmentTitle` and an `AttachmentDescription`: those of a `p`. */
export type AttachmentTextPropsType = ComponentPropsWithRef<"p">;

/** What an Attachment shares with its Parts. */
type AttachmentSharedType = {
    /** Where the upload of the file stands. */
    readonly state: AttachmentStateType;
    /** How it is laid out. */
    readonly layout: AttachmentLayoutType;
    /** The words for its states. */
    readonly labels: AttachmentLabelsType;
};

const AttachmentContext = createContext<AttachmentSharedType | null>(null);

/** The words for each state of an Attachment but `ready`. */
export type AttachmentLabelsType = Readonly<
    Record<Exclude<AttachmentStateType, "ready">, string>
>;

const english: AttachmentLabelsType = {
    waiting: "Waiting",
    uploading: "Uploading",
    processing: "Processing",
    failed: "Failed",
};

/**
 * Gives what the Attachment around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `Attachment`.
 */
function useAttachment(part: string): AttachmentSharedType {
    const shared = useContext(AttachmentContext);
    if (shared === null)
        throw new Error(`${part} must be inside an Attachment.`);

    return shared;
}

/**
 * Holds one file: its preview, its words and its actions. It has no role and no accessible name.
 *
 * @example
 * <Attachment state="ready">
 *     <AttachmentMedia />
 *     <AttachmentContent>
 *         <AttachmentTitle>report.pdf</AttachmentTitle>
 *         <AttachmentDescription>2 MB</AttachmentDescription>
 *     </AttachmentContent>
 *     <AttachmentActions>
 *         <Button label="Remove" variant="ghost" />
 *     </AttachmentActions>
 * </Attachment>
 * @see AttachmentModule, the whole of it from a few Props.
 */
export function Attachment({
    state = attachmentProps.state.default,
    layout = attachmentProps.layout.default,
    labels,
    className,
    children,
    ...props
}: AttachmentPropsType): ReactElement {
    const words = { ...english, ...labels };

    return (
        <AttachmentContext value={{ state, layout, labels: words }}>
            <div
                data-slot="attachment"
                data-status={state}
                className={cn(
                    attachmentClassName({ state, layout }),
                    className,
                )}
                {...props}
            >
                {children}
                {/* It is there before its words, or they would not be heard. */}
                <VisuallyHidden role="status">
                    {state === "ready" ? "" : words[state]}
                </VisuallyHidden>
            </div>
        </AttachmentContext>
    );
}

/**
 * Renders the preview box: its children, such as a picture, or a file mark when
 * there are none. While the file uploads or is processed, a Loader takes
 * their place, and the Attachment says so in words.
 *
 * @throws {Error} When it is not inside an `Attachment`.
 * @example
 * <AttachmentMedia><Image src="/cover.jpg" alt="" /></AttachmentMedia>
 * @see {@link Attachment}
 */
export function AttachmentMedia({
    className,
    children,
    ...props
}: AttachmentPartPropsType): ReactElement {
    const { state, layout } = useAttachment("AttachmentMedia");

    return (
        <div
            data-slot="attachment-media"
            {...props}
            className={cn(
                attachmentMediaClassName(layout),
                state === "waiting" && attachmentPartClassName("waitingMedia"),
                state === "failed" && attachmentPartClassName("failedMedia"),
                className,
            )}
        >
            {state === "uploading" || state === "processing" ? (
                // The Attachment says the state itself.
                <span
                    data-slot="attachment-loader"
                    className="contents"
                    aria-hidden="true"
                >
                    <Loader />
                </span>
            ) : (
                (children ?? <File aria-hidden="true" />)
            )}
        </div>
    );
}

/**
 * Renders the box of the words: the name of the file and the line about it.
 *
 * @throws {Error} When it is not inside an `Attachment`.
 * @example
 * <AttachmentContent><AttachmentTitle>report.pdf</AttachmentTitle></AttachmentContent>
 * @see {@link Attachment}
 */
export function AttachmentContent({
    className,
    children,
    ...props
}: AttachmentPartPropsType): ReactElement {
    const { layout } = useAttachment("AttachmentContent");

    return (
        <div
            data-slot="attachment-content"
            {...props}
            className={cn(attachmentContentClassName(layout), className)}
        >
            {children}
        </div>
    );
}

/**
 * Renders the name of the file, cut off with an ellipsis when it does not fit.
 * While the file uploads or is processed, a light band moves over the name.
 *
 * @example
 * <AttachmentTitle>report.pdf</AttachmentTitle>
 * @see {@link AttachmentContent}
 */
export function AttachmentTitle({
    className,
    children,
    ...props
}: AttachmentTextPropsType): ReactElement {
    const state = useContext(AttachmentContext)?.state;

    return (
        <p
            data-slot="attachment-title"
            {...props}
            className={cn(
                attachmentPartClassName("title"),
                (state === "uploading" || state === "processing") &&
                    attachmentPartClassName("workingTitle"),
                className,
            )}
        >
            {/* On a page read right to left, `.env` would end with its dot. */}
            <bdi>{children}</bdi>
        </p>
    );
}

/**
 * Renders a line about the file, such as its size, cut off with an ellipsis
 * when it does not fit. For a file that waits or failed, the line starts with
 * that word: `Failed: Upload did not finish`. With no children it is the word
 * alone, and nothing is drawn in the other states.
 *
 * @example
 * <AttachmentDescription>2 MB</AttachmentDescription>
 * @see {@link AttachmentContent}
 */
export function AttachmentDescription({
    className,
    children,
    ...props
}: AttachmentTextPropsType): ReactElement | null {
    const shared = useContext(AttachmentContext);
    const state = shared?.state;
    const word =
        state === "waiting" || state === "failed"
            ? shared?.labels[state]
            : undefined;
    if (word === undefined && !isDrawn(children)) return null;

    return (
        <p
            data-slot="attachment-description"
            {...props}
            className={cn(
                textClassName({ variant: "small", color: "default" }),
                attachmentPartClassName("description"),
                className,
            )}
        >
            {word !== undefined && (
                // The Attachment says the state itself.
                <span
                    data-slot="attachment-state"
                    className={
                        state === "failed"
                            ? attachmentPartClassName("failed")
                            : undefined
                    }
                    aria-hidden="true"
                >
                    {isDrawn(children) ? `${word}: ` : word}
                </span>
            )}
            {children}
        </p>
    );
}

/**
 * Renders a row for the actions on the file, such as a Button and a Link.
 *
 * @example
 * <AttachmentActions><Button label="Remove" /></AttachmentActions>
 * @see {@link Attachment}
 */
export function AttachmentActions({
    className,
    ...props
}: AttachmentPartPropsType): ReactElement {
    return (
        <div
            {...props}
            data-slot="attachment-actions"
            className={cn(attachmentPartClassName("actions"), className)}
        />
    );
}
