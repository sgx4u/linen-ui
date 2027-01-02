/**
 * The Parts of the PromptInput: an InputGroup with the files of a message, its
 * text and the Buttons under it.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { ArrowUp, FileText, Paperclip, Square, X } from "lucide-react";
import { formatBytes } from "@sgx4u/number";
import { isComposingKey, cn } from "linen-ui";
import { isDrawn, Slot, useFormReset, useValue } from "linen-ui/react";
import {
    promptInputClassName,
    promptInputPartClassName,
    promptInputProps,
    type PromptInputStatusType,
} from "../core/prompt-input-definition.js";
import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "../../../elements/attachment/react/attachment.js";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";
import type {
    FocusableButtonType,
    GhostButtonType,
    SmallIconButtonType,
} from "../../../elements/button/react/button-defaults.js";
import { nameFor } from "../../../elements/button/react/name-for.js";
import { fileProblem } from "../../../elements/file-input/core/file-check.js";
import type { RejectedFileType } from "../../../elements/file-input/react/file-input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupTextarea,
    type InputGroupAddonPropsType,
} from "../../../elements/input-group/react/input-group.js";
import { Loader } from "../../../elements/loader/react/loader.js";
import type { TextareaPropsType } from "../../../elements/textarea/react/textarea.js";

/** What a PromptInput sends. */
export type PromptInputMessageType = {
    /** The words of the message, as they were written. */
    readonly text: string;
    /** The files of the message. */
    readonly files: readonly File[];
};

/** The Props of a `PromptInput`, and every other one of a `form`. */
export type PromptInputPropsType = Omit<
    ComponentPropsWithRef<"form">,
    "defaultValue"
> & {
    /** The words in the field. Giving them controls them. */
    readonly value?: string | undefined;
    /**
     * The words that a field that is not controlled starts with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /** Runs with the words the user asks for. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /** The files of the message. Giving them controls them. */
    readonly files?: readonly File[] | undefined;
    /** The files that a PromptInput that is not controlled starts with. */
    readonly defaultFiles?: readonly File[] | undefined;
    /** Runs with the files, after some are added or removed. */
    readonly onFilesChange?: ((files: readonly File[]) => void) | undefined;
    /** The kinds of file that are taken, such as `image/*,.pdf`. */
    readonly accept?: string | undefined;
    /** The most files a message takes. */
    readonly maxFiles?: number | undefined;
    /** The largest size of a file, in bytes. */
    readonly maxFileSize?: number | undefined;
    /** Runs with the files that were not taken. */
    readonly onReject?:
        ((files: readonly RejectedFileType[]) => void) | undefined;
    /**
     * Where the reply stands. While it is `submitted` or `streaming`, nothing
     * can be sent.
     * @defaultValue `"ready"`
     */
    readonly status?: PromptInputStatusType | undefined;
    /**
     * Whether it takes no words and no files.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Runs with the message, on Enter or a press of send. After it, words and
     * files that are not controlled are cleared.
     */
    readonly onSend?: ((message: PromptInputMessageType) => void) | undefined;
    /** Runs when the user stops a reply. With none, there is no Stop button. */
    readonly onStop?: (() => void) | undefined;
};

/** The Props of `PromptInputFiles`: those of an `InputGroupAddon`. */
export type PromptInputFilesPropsType = Omit<
    InputGroupAddonPropsType,
    "place" | "children"
> & {
    /**
     * The first word of the name of each remove button, before the file name.
     * @defaultValue `"Remove"`
     */
    readonly removeLabel?: string | undefined;
};

/** The Props of `PromptInputText`: those of a `Textarea`. */
export type PromptInputTextPropsType = Omit<
    TextareaPropsType,
    "label" | "variant" | "size" | "value" | "defaultValue"
>;

/** The Props of `PromptInputActions`: those of an `InputGroupAddon`. */
export type PromptInputActionsPropsType = Omit<
    InputGroupAddonPropsType,
    "place"
>;

/** The Props of `PromptInputAttach`: those of a Button. */
export type PromptInputAttachPropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    GhostButtonType &
    SmallIconButtonType;

/** The Props of `PromptInputSend`: those of a Button. */
export type PromptInputSendPropsType = Omit<
    ButtonPropsType,
    "size" | "focusableWhenDisabled"
> &
    SmallIconButtonType &
    FocusableButtonType & {
        /**
         * The name of the button while it stops a reply.
         * @defaultValue `"Stop"`
         */
        readonly stopLabel?: string | undefined;
        /**
         * What a screen reader hears while a reply is on its way and cannot be
         * stopped.
         * @defaultValue `"Sending"`
         */
        readonly loadingLabel?: string | undefined;
    };

/** What a PromptInput shares with its Parts. */
type PromptInputSharedType = {
    /** The words in the field. */
    readonly text: string;
    /** Asks for other words. */
    readonly setText: (text: string) => void;
    /** The files of the message. */
    readonly files: readonly File[];
    /** Asks for other files. */
    readonly setFiles: (files: readonly File[]) => void;
    /** Where the reply stands. */
    readonly status: PromptInputStatusType;
    /** Whether it takes no words and no files. */
    readonly disabled: boolean;
    /** Runs when the user stops a reply. */
    readonly onStop: (() => void) | undefined;
    /** Whether there is a message and it may be sent now. */
    readonly canSend: boolean;
    /** The form, or `null` before it is drawn. */
    readonly form: HTMLFormElement | null;
};

/** No file, one list for every render. */
const none: readonly File[] = [];

const PromptInputContext = createContext<PromptInputSharedType | null>(null);

/**
 * Gives what the PromptInput around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `PromptInput`.
 */
function usePromptInput(part: string): PromptInputSharedType {
    const shared = useContext(PromptInputContext);
    if (shared === null)
        throw new Error(`${part} must be inside a PromptInput.`);

    return shared;
}

/** Puts focus in the text of a PromptInput. */
function focusText(form: HTMLFormElement | null): void {
    form?.querySelector("textarea")?.focus();
}

/**
 * Renders the field a message to an agent is written in: a `form` with the files
 * of the message, its words and the Buttons under them.
 *
 * With an `action`, the form sends the words after `onSend`, under the `name` of
 * the `PromptInputText`, and takes no files. The words stay, unless the `action`
 * is a function: React resets the form after one.
 *
 * Enter sends and Shift+Enter starts a new line. Files that are pasted or
 * dropped on it are added.
 *
 * @example
 * <PromptInput onSend={({ text }) => ask(text)}>
 *     <PromptInputFiles />
 *     <PromptInputText placeholder="Ask anything" />
 *     <PromptInputActions>
 *         <PromptInputAttach />
 *         <PromptInputSend />
 *     </PromptInputActions>
 * </PromptInput>
 * @see {@link PromptInputText}
 */
export function PromptInput({
    value: valueProp,
    defaultValue = promptInputProps.defaultValue.default,
    onValueChange,
    files: filesProp,
    defaultFiles = none,
    onFilesChange,
    accept,
    maxFiles = Infinity,
    maxFileSize,
    onReject,
    status = promptInputProps.status.default,
    disabled = promptInputProps.disabled.default,
    onSend,
    onStop,
    className,
    children,
    ref,
    onSubmit,
    onPaste,
    onDragEnter,
    onDragOver,
    onDragLeave,
    onDrop,
    ...props
}: PromptInputPropsType): ReactElement {
    const [text, setText] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [files, setFiles] = useValue({
        value: filesProp,
        defaultValue: defaultFiles,
        onChange: onFilesChange,
    });
    const resets = useFormReset(() => {
        if (valueProp === undefined) setText(defaultValue);
        if (filesProp === undefined) setFiles(defaultFiles);
    });
    const [form, setForm] = useState<HTMLElement | null>(null);
    const [over, setOver] = useState(false);
    const canSend =
        !disabled &&
        status !== "submitted" &&
        status !== "streaming" &&
        (text.trim() !== "" || files.length > 0);

    // The browser sends the words of a form alone, so one with an action takes
    // no files.
    const takesFiles = !disabled && props.action === undefined;

    /** Adds the files that pass the checks. */
    const take = (added: readonly File[]): void => {
        if (!takesFiles) return;

        const taken = [...files];
        const rejected: RejectedFileType[] = [];
        for (const file of added) {
            const problem = fileProblem(file, {
                accept,
                maxSize: maxFileSize,
            });
            if (problem !== undefined) rejected.push({ file, problem });
            else if (taken.length >= maxFiles) {
                rejected.push({ file, problem: "too-many" });
            } else taken.push(file);
        }
        if (taken.length > files.length) setFiles(taken);
        if (rejected.length > 0) onReject?.(rejected);
    };

    return (
        <PromptInputContext
            value={{
                text,
                setText,
                files,
                setFiles,
                status,
                disabled,
                onStop,
                canSend,
                form: form as HTMLFormElement | null,
            }}
        >
            <Slot ref={resets}>
                <Slot ref={setForm}>
                    <form
                        data-slot="prompt-input"
                        data-status={status}
                        {...props}
                        ref={ref}
                        className={cn(promptInputClassName(), className)}
                        onSubmit={(event) => {
                            onSubmit?.(event);
                            if (event.defaultPrevented) return;

                            if (!canSend) {
                                event.preventDefault();

                                return;
                            }

                            const isSentByBrowser = props.action !== undefined;
                            if (!isSentByBrowser) event.preventDefault();
                            onSend?.({ text, files });
                            // The browser reads the words after this, so they stay.
                            if (isSentByBrowser) return;

                            if (valueProp === undefined) setText("");
                            if (filesProp === undefined) setFiles(none);
                            focusText(event.currentTarget);
                        }}
                        onPaste={(event) => {
                            onPaste?.(event);
                            const { files: pasted, types } =
                                event.clipboardData;
                            // Text that comes with a picture of it stays text.
                            if (
                                event.defaultPrevented ||
                                pasted.length === 0 ||
                                types.includes("text/plain")
                            ) {
                                return;
                            }
                            event.preventDefault();
                            take([...pasted]);
                        }}
                        onDragEnter={(event) => {
                            onDragEnter?.(event);
                            if (event.dataTransfer.types.includes("Files")) {
                                setOver(takesFiles);
                            }
                        }}
                        onDragOver={(event) => {
                            onDragOver?.(event);
                            // Also when it takes none, or the browser opens the file.
                            if (event.dataTransfer.types.includes("Files")) {
                                event.preventDefault();
                            }
                        }}
                        onDragLeave={(event) => {
                            onDragLeave?.(event);
                            const to = event.relatedTarget as Node | null;
                            if (!event.currentTarget.contains(to))
                                setOver(false);
                        }}
                        onDrop={(event) => {
                            onDrop?.(event);
                            setOver(false);
                            const { files: dropped } = event.dataTransfer;
                            if (
                                event.defaultPrevented ||
                                dropped.length === 0
                            ) {
                                return;
                            }
                            event.preventDefault();
                            take([...dropped]);
                        }}
                    >
                        <input
                            data-slot="prompt-input-field"
                            type="file"
                            hidden
                            accept={accept}
                            multiple={maxFiles !== 1}
                            disabled={disabled}
                            onChange={(event) => {
                                const input = event.currentTarget;
                                take([...(input.files as Iterable<File>)]);
                                // So the same file can be chosen again.
                                input.value = "";
                            }}
                        />
                        <InputGroup
                            data-disabled={disabled || undefined}
                            data-over={over || undefined}
                            className={promptInputPartClassName("group")}
                        >
                            {children}
                        </InputGroup>
                    </form>
                </Slot>
            </Slot>
        </PromptInputContext>
    );
}

/** Shows a picture file. Its address is given back when it goes. */
function Preview({
    file,
}: {
    /** The picture. */
    readonly file: File;
}): ReactElement {
    const image = useRef<HTMLImageElement>(null);
    useLayoutEffect(() => {
        const url = URL.createObjectURL(file);
        (image.current as HTMLImageElement).src = url;

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [file]);

    return (
        <img
            ref={image}
            data-slot="prompt-input-preview"
            alt=""
            className={promptInputPartClassName("preview")}
        />
    );
}

/** Gives the kind of a file by the end of its name, and its size. */
function detailsOf({ name, size }: File): string {
    const words = name.split(".");
    // A file always has a size that can be written.
    const bytes = formatBytes({
        bytes: size,
        maximumFractionDigits: 1,
    }) as string;

    return words.length > 1
        ? `${(words.at(-1) as string).toUpperCase()} · ${bytes}`
        : bytes;
}

/** Shows one file: a picture as itself, and any other by its name and kind. */
function FileCard({
    file,
}: {
    /** The file. */
    readonly file: File;
}): ReactElement {
    const isPicture = file.type.startsWith("image/");

    return (
        <Attachment
            className={promptInputPartClassName(isPicture ? "picture" : "card")}
        >
            <AttachmentMedia
                className={promptInputPartClassName(
                    isPicture ? "pictureBox" : "icon",
                )}
            >
                {isPicture ? (
                    <Preview file={file} />
                ) : (
                    <FileText aria-hidden="true" />
                )}
            </AttachmentMedia>
            <AttachmentContent className={cn(isPicture && "sr-only")}>
                <AttachmentTitle>{file.name}</AttachmentTitle>
                {isPicture ? null : (
                    <AttachmentDescription
                        className={promptInputPartClassName("details")}
                    >
                        {detailsOf(file)}
                    </AttachmentDescription>
                )}
            </AttachmentContent>
        </Attachment>
    );
}

/**
 * Renders the files of the message above the text, each with a button that
 * removes it. A picture shows itself, and another file its name, kind and size.
 * With no files it draws nothing.
 *
 * @throws {Error} When it is not inside a `PromptInput`.
 * @example
 * <PromptInputFiles aria-label="Attached files" />
 * @see {@link PromptInput}
 */
export function PromptInputFiles({
    removeLabel = "Remove",
    "aria-label": label = "Attached files",
    ...props
}: PromptInputFilesPropsType): ReactElement | null {
    const { files, setFiles, disabled, form } =
        usePromptInput("PromptInputFiles");
    if (files.length === 0) return null;

    return (
        <InputGroupAddon data-slot="prompt-input-files" {...props} place="top">
            <ul
                data-slot="prompt-input-file-list"
                aria-label={label}
                className={promptInputPartClassName("files")}
            >
                {files.map((file, index) => (
                    <li
                        key={`${file.name}-${String(index)}`}
                        data-slot="prompt-input-file"
                        title={file.name}
                        className={promptInputPartClassName("file")}
                    >
                        <FileCard file={file} />
                        <Button
                            variant="outline"
                            size="icon-xs"
                            disabled={disabled}
                            aria-label={`${removeLabel} ${file.name}`}
                            className={promptInputPartClassName("remove")}
                            onClick={() => {
                                setFiles(files.filter((one) => one !== file));
                                // The button goes with its file.
                                focusText(form);
                            }}
                        >
                            <X className="size-3" aria-hidden="true" />
                        </Button>
                    </li>
                ))}
            </ul>
        </InputGroupAddon>
    );
}

/**
 * Renders the words of the message. It grows with them up to a maximum height,
 * and is named Message unless an `aria-label` or `aria-labelledby` names it. A
 * Label alone does not.
 *
 * Enter sends, Shift+Enter starts a new line, and Backspace in an empty field
 * removes the last file.
 *
 * @throws {Error} When it is not inside a `PromptInput`.
 * @example
 * <PromptInputText placeholder="Ask anything" />
 * @see {@link PromptInput}
 */
export function PromptInputText({
    "aria-label": label = "Message",
    disabled: ownDisabled,
    rows,
    className,
    onChange,
    onKeyDown,
    ...props
}: PromptInputTextPropsType): ReactElement {
    const { text, setText, files, setFiles, disabled } =
        usePromptInput("PromptInputText");

    return (
        <InputGroupTextarea
            data-slot="prompt-input-text"
            resize="auto"
            aria-label={label}
            {...props}
            rows={rows ?? 1}
            value={text}
            disabled={disabled || (ownDisabled ?? false)}
            className={cn(
                promptInputPartClassName("text"),
                rows === undefined && "min-h-12",
                className,
            )}
            onChange={(event) => {
                onChange?.(event);
                setText(event.target.value);
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                // An IME uses Enter and Backspace while it composes.
                if (
                    event.defaultPrevented ||
                    isComposingKey(event.nativeEvent)
                ) {
                    return;
                }
                if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                } else if (
                    event.key === "Backspace" &&
                    text === "" &&
                    files.length > 0 &&
                    // A key held down to clear the words leaves the files.
                    !event.repeat
                ) {
                    event.preventDefault();
                    setFiles(files.slice(0, -1));
                }
            }}
        />
    );
}

/**
 * Renders the row under the text, for the Buttons of the message.
 *
 * @example
 * <PromptInputActions>
 *     <PromptInputAttach />
 *     <PromptInputSend />
 * </PromptInputActions>
 * @see {@link PromptInput}
 */
export function PromptInputActions({
    className,
    ...props
}: PromptInputActionsPropsType): ReactElement {
    return (
        <InputGroupAddon
            data-slot="prompt-input-actions"
            {...props}
            place="bottom"
            className={cn(promptInputPartClassName("actions"), className)}
        />
    );
}

/**
 * Renders an icon button that opens the window of the browser to choose files.
 * Words of its own name it, and an icon alone is named Attach files.
 *
 * @throws {Error} When it is not inside a `PromptInput`.
 * @example
 * <PromptInputAttach aria-label="Add a picture" />
 * @see {@link PromptInputFiles}
 */
export function PromptInputAttach({
    "aria-label": ariaLabel,
    label,
    className,
    children,
    onClick,
    disabled: ownDisabled,
    ...props
}: PromptInputAttachPropsType): ReactElement {
    const { disabled, form } = usePromptInput("PromptInputAttach");
    const words = isDrawn(children) ? children : label;

    return (
        <Button
            data-slot="prompt-input-attach"
            variant="ghost"
            size="icon-sm"
            {...props}
            aria-label={ariaLabel ?? nameFor(words, "Attach files", label)}
            className={cn(promptInputPartClassName("attach"), className)}
            disabled={disabled || (ownDisabled ?? false)}
            onClick={(event) => {
                form?.querySelector<HTMLInputElement>("[data-slot=prompt-input-field]")?.click();

                return onClick?.(event);
            }}
        >
            {isDrawn(words) ? words : <Paperclip aria-hidden="true" />}
        </Button>
    );
}

/**
 * Renders the icon button that sends the message. It is disabled with no words
 * and no files. While a reply is on its way it stops the reply when the
 * PromptInput has `onStop`, and shows a Loader otherwise. Words of its own name
 * it, and an icon alone is named Send.
 *
 * @throws {Error} When it is not inside a `PromptInput`.
 * @example
 * <PromptInputSend aria-label="Ask" />
 * @see {@link PromptInput}
 */
export function PromptInputSend({
    stopLabel = "Stop",
    loadingLabel = "Sending",
    "aria-label": ariaLabel,
    label,
    children,
    onClick,
    disabled: ownDisabled,
    className,
    ...props
}: PromptInputSendPropsType): ReactElement {
    const { status, onStop, canSend, form } = usePromptInput("PromptInputSend");
    const busy = status === "submitted" || status === "streaming";
    const stops = busy && onStop !== undefined;

    const words = isDrawn(children) ? children : label;
    const name = ariaLabel ?? nameFor(words, "Send", label);
    let mark = isDrawn(words) ? words : <ArrowUp aria-hidden="true" />;
    if (stops) {
        mark = (
            <Square
                className={promptInputPartClassName("stop")}
                aria-hidden="true"
            />
        );
    } else if (busy) mark = <Loader label={loadingLabel} />;

    // It is never a submit button: a press that stops a reply would turn into
    // one before the browser acts on the press, and send the next message.
    return (
        <Button
            data-slot="prompt-input-send"
            size="icon-sm"
            // Stopping leaves it disabled, and focus would be lost.
            focusableWhenDisabled
            {...props}
            aria-label={stops ? stopLabel : name}
            disabled={(ownDisabled ?? false) || (!stops && !canSend)}
            className={cn(promptInputPartClassName("send"), className)}
            onClick={(event) => {
                if (stops) onStop();
                else form?.requestSubmit();

                return onClick?.(event);
            }}
        >
            {mark}
        </Button>
    );
}
