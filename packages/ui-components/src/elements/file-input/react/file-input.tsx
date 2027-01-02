/**
 * The Parts of the styled FileInput: the area that takes files, what it says,
 * and the list of the files.
 */

import {
    createContext,
    useContext,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentProps,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { Upload, X } from "lucide-react";
import { formatBytes } from "@sgx4u/number";
import { cn } from "linen-ui";
import { fileProblem, type FileProblemType } from "../core/file-check.js";
import {
    fileInputClassName,
    fileInputFieldClassName,
    fileInputPartClassName,
    fileInputProps,
    fileListClassName,
    type FileInputStateType,
} from "../core/file-input-definition.js";
import { isDrawn, Slot, useFormValue } from "linen-ui/react";
import { FileOverContext } from "./file-over.js";
import {
    Attachment,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "../../attachment/react/attachment.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** A file that was not taken, and why. */
export type RejectedFileType = {
    /** The file. */
    readonly file: File;
    /** Why it was not taken: `too-many` when there is no place for it. */
    readonly problem: FileProblemType | "too-many";
};

/** The Props of a `FileInput`, and every other one of a `label`. */
export type FileInputPropsType = ComponentPropsWithRef<"label"> & {
    /** The files that are taken. Giving it controls the FileInput. */
    readonly value?: readonly File[] | undefined;
    /**
     * Runs with the files, after some are added. Without `value` it also runs
     * with none, when a reset of the form empties the FileInput.
     */
    readonly onValueChange?: ((files: readonly File[]) => void) | undefined;
    /** Runs with the files that were not taken. */
    readonly onReject?:
        ((files: readonly RejectedFileType[]) => void) | undefined;
    /** The kinds that are taken, such as `image/*,.pdf`. */
    readonly accept?: string | undefined;
    /**
     * Whether it takes several files. A new one is added to those there are, and
     * takes the place of the one there is otherwise.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /** The most files it takes, with `multiple`. */
    readonly maxFiles?: number | undefined;
    /** The smallest size of a file, in bytes. */
    readonly minSize?: number | undefined;
    /** The largest size of a file, in bytes. */
    readonly maxSize?: number | undefined;
    /** The name of the field in a form. */
    readonly name?: string | undefined;
    /**
     * Whether it takes no files.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the browser asks for a value before it sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it has focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * What the border says about the files: `none`, `success` or `danger`.
     * @defaultValue `"none"`
     */
    readonly state?: FileInputStateType | undefined;
};

/** The Props of a `FileInputIcon`: those of an icon of `lucide-react`. */
export type FileInputIconPropsType = ComponentProps<typeof Upload>;

/** The Props of a `FileInputDescription`: those of a `span`. */
export type FileInputTextPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `FileInputTitle`, and every other one of a `span`. */
export type FileInputTitlePropsType = FileInputTextPropsType & {
    /**
     * What it says while files are held over the area.
     * @defaultValue `"Release to add"`
     */
    readonly overLabel?: ReactNode;
};

/** The Props of a `FileInputList`, and every other one of a `ul`. */
export type FileInputListPropsType = ComponentPropsWithRef<"ul"> & {
    /** The files. */
    readonly files: readonly File[];
    /** Runs with the files that are left, after one is removed. */
    readonly onFilesChange: (files: readonly File[]) => void;
};

/** The Props of a `FileInputItem`, and every other one of a `li`. */
export type FileInputItemPropsType = ComponentPropsWithRef<"li"> & {
    /** The file, whose name and size it shows. */
    readonly file: File;
};

/** No file, one list for every render. */
const none: readonly File[] = [];

const FileListContext = createContext<((file: File) => void) | null>(null);

const FileContext = createContext<File | null>(null);

/**
 * Puts these files in a native file field, so that its form sends them.
 *
 * @example
 * holdFiles(input, files);
 */
export function holdFiles(
    input: HTMLInputElement,
    files: readonly File[],
): void {
    const held = new DataTransfer();
    for (const file of files) held.items.add(file);
    input.files = held.files;
}

/**
 * Renders the area that takes files, by a drop or by a press that opens the
 * window of the browser, with the native file field over it. Its children say
 * what to do, and their words name the field.
 *
 * @example
 * <>
 *     <FileInput accept=".pdf" value={files} onValueChange={setFiles}>
 *         <FileInputIcon />
 *         <FileInputTitle>Drop a report here</FileInputTitle>
 *         <FileInputDescription>PDF, up to 5 MB</FileInputDescription>
 *     </FileInput>
 *     <FileInputList files={files} onFilesChange={setFiles}>
 *         {files.map((file, index) => (
 *             <FileInputItem key={`${file.name} ${index}`} file={file}>
 *                 <FileInputRemove />
 *             </FileInputItem>
 *         ))}
 *     </FileInputList>
 * </>
 * @see FileInputModule, the whole of it from a few Props.
 * @see {@link FileInputList} Shows the files.
 * @see {@link ImageInput} Takes one picture and shows it.
 */
export function FileInput({
    value: valueProp,
    onValueChange,
    onReject,
    accept,
    multiple = fileInputProps.multiple.default,
    maxFiles = Infinity,
    minSize,
    maxSize,
    name,
    disabled = fileInputProps.disabled.default,
    required = fileInputProps.required.default,
    autoFocus,
    state = fileInputProps.state.default,
    className,
    children,
    onDragEnter,
    onDragLeave,
    onDrop,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired,
    ...props
}: FileInputPropsType): ReactElement {
    const [files, setFiles, resets] = useFormValue({
        value: valueProp,
        defaultValue: none,
        onChange: onValueChange,
        // The browser empties the field after this.
        onReset: () =>
            setTimeout(() => {
                setResetCount((count) => count + 1);
            }),
    });
    const [resetCount, setResetCount] = useState(0);
    const [over, setOver] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    // The form sends what the native field holds, so it follows the list, and
    // gets the files of the parent back after a reset.
    useLayoutEffect(() => {
        holdFiles(input.current as HTMLInputElement, files);
    }, [files, resetCount]);

    /** Takes the new files that pass the checks. */
    const take = (added: readonly File[]): void => {
        const taken = multiple ? [...files] : [];
        const rejected: RejectedFileType[] = [];
        for (const file of added) {
            const problem = fileProblem(file, { accept, minSize, maxSize });
            if (problem !== undefined) rejected.push({ file, problem });
            else if (taken.length >= (multiple ? maxFiles : 1)) {
                rejected.push({ file, problem: "too-many" });
            } else taken.push(file);
        }
        // The field holds what the user chose until it is written again, also
        // when nothing is taken or the parent keeps its own files.
        holdFiles(input.current as HTMLInputElement, files);
        if (taken.length > (multiple ? files.length : 0)) setFiles(taken);
        if (rejected.length > 0) onReject?.(rejected);
    };

    return (
        <label
            data-slot="file-input"
            data-status={state}
            {...props}
            className={cn(fileInputClassName(state), className)}
            data-over={over || undefined}
            onDragEnter={(event) => {
                onDragEnter?.(event);
                setOver(true);
            }}
            onDragLeave={(event) => {
                onDragLeave?.(event);
                const to = event.relatedTarget as Node | null;
                if (!event.currentTarget.contains(to)) setOver(false);
            }}
            onDrop={(event) => {
                onDrop?.(event);
                setOver(false);
            }}
        >
            <Slot ref={resets}>
                <input
                    data-slot="file-input-field"
                    ref={input}
                    type="file"
                    id={id}
                    aria-label={ariaLabel}
                    aria-labelledby={labelledBy}
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    aria-required={ariaRequired}
                    required={required}
                    autoFocus={autoFocus}
                    name={name}
                    accept={accept}
                    multiple={multiple}
                    disabled={disabled}
                    className={fileInputFieldClassName()}
                    onChange={(event) => {
                        const { files: chosen } = event.currentTarget;
                        // It is empty when the user closes the window.
                        take([...(chosen as Iterable<File>)]);
                    }}
                />
            </Slot>
            <FileOverContext value={over}>{children}</FileOverContext>
        </label>
    );
}

/**
 * Renders the arrow above the words. A screen reader skips it.
 *
 * @example
 * <FileInputIcon className="size-8" />
 * @see {@link FileInput}
 */
export function FileInputIcon({
    className,
    ...props
}: FileInputIconPropsType): ReactElement {
    return (
        <Upload
            data-slot="file-input-icon"
            aria-hidden="true"
            {...props}
            className={cn(fileInputPartClassName("icon"), className)}
        />
    );
}

/**
 * Renders what to do, in a few words. While files are held over the area it says
 * `overLabel` in their place, and keeps its size.
 *
 * It works in an `ImageInputPreview` too.
 *
 * @example
 * <FileInputTitle overLabel="Release to add the report">
 *     Drop a report here
 * </FileInputTitle>
 * @see {@link FileInput}
 */
export function FileInputTitle({
    overLabel = "Release to add",
    className,
    children,
    ...props
}: FileInputTitlePropsType): ReactElement {
    const over = useContext(FileOverContext);

    return (
        <span
            data-slot="file-input-title"
            {...props}
            className={cn(
                fileInputPartClassName("title"),
                over && fileInputPartClassName("titleHeld"),
                className,
            )}
        >
            {over ? (
                <>
                    <span className={fileInputPartClassName("titleUnder")}>
                        {children}
                    </span>
                    <span className={fileInputPartClassName("titleOver")}>
                        {overLabel}
                    </span>
                </>
            ) : (
                children
            )}
        </span>
    );
}

/**
 * Renders more words, such as the kinds and the sizes that are taken.
 *
 * @example
 * <FileInputDescription>PDF, up to 5 MB</FileInputDescription>
 * @see {@link FileInput}
 */
export function FileInputDescription({
    className,
    ...props
}: FileInputTextPropsType): ReactElement {
    return (
        <span
            data-slot="file-input-description"
            {...props}
            className={cn(fileInputPartClassName("description"), className)}
        />
    );
}

/**
 * Renders the list of files, which stands outside the `FileInput`.
 *
 * @example
 * <FileInputList files={files} onFilesChange={setFiles}>
 *     {files.map((file, index) => (
 *         <FileInputItem key={`${file.name} ${index}`} file={file}>
 *             <FileInputRemove />
 *         </FileInputItem>
 *     ))}
 * </FileInputList>
 * @see FileList, the whole of it from the files.
 */
export function FileInputList({
    files,
    onFilesChange,
    className,
    ref,
    ...props
}: FileInputListPropsType): ReactElement {
    const list = useRef<HTMLUListElement>(null);
    useImperativeHandle(ref, () => list.current as HTMLUListElement, []);
    // The file that was taken off and its place, until the list is drawn again.
    const removed = useRef<{ file: File; index: number }>(undefined);
    useLayoutEffect(() => {
        const taken = removed.current;
        removed.current = undefined;
        // The app may have kept the file, and its button with it.
        if (taken === undefined || files.includes(taken.file)) return;

        // The button went with its file, so focus moves to the next one.
        const box = list.current as HTMLUListElement;
        const buttons = box.querySelectorAll<HTMLElement>("[data-slot=file-input-remove]");
        (buttons[taken.index] ?? buttons[buttons.length - 1] ?? box).focus();
    }, [files]);
    const remove = (file: File): void => {
        removed.current = { file, index: files.indexOf(file) };
        onFilesChange(files.filter((one) => one !== file));
    };
    return (
        <FileListContext value={remove}>
            <ul
                data-slot="file-input-list"
                tabIndex={-1}
                {...props}
                ref={list}
                className={cn(fileListClassName(), className)}
            />
        </FileListContext>
    );
}

/**
 * Renders one file as an Attachment. Its children are the actions of it.
 *
 * @example
 * <FileInputItem file={file}>
 *     <FileInputRemove />
 * </FileInputItem>
 * @see {@link FileInputRemove}
 */
export function FileInputItem({
    file,
    children,
    ...props
}: FileInputItemPropsType): ReactElement {
    return (
        <li data-slot="file-input-item" {...props}>
            <FileContext value={file}>
                <Attachment>
                    <AttachmentMedia />
                    <AttachmentContent>
                        <AttachmentTitle>{file.name}</AttachmentTitle>
                        <AttachmentDescription>
                            {formatBytes({
                                bytes: file.size,
                                maximumFractionDigits: 1,
                            })}
                        </AttachmentDescription>
                    </AttachmentContent>
                    {children}
                </Attachment>
            </FileContext>
        </li>
    );
}

/**
 * Renders a Button that takes its file out of the list. It shows an X unless you
 * give it children or a `label`, and with no words in them it is named after the
 * file. Your `onClick` runs after that.
 *
 * @throws {Error} When it is not inside a `FileInputItem` of a `FileInputList`.
 * @example
 * <FileInputRemove>Remove</FileInputRemove>
 * @see {@link FileInputList}
 */
export function FileInputRemove({
    className,
    ...props
}: Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType &
    SmallButtonType): ReactElement {
    const remove = useContext(FileListContext);
    const file = useContext(FileContext);
    if (remove === null || file === null) {
        throw new Error("FileInputRemove must be inside a FileInputItem of a FileInputList.");
    }
    const words = isDrawn(props.children) ? props.children : props.label;
    const hasWords = isDrawn(words);

    return (
        <Button
            size="sm"
            variant="ghost"
            {...props}
            aria-label={
                props["aria-label"] ??
                nameFor(words, `Remove ${file.name}`, props.label)
            }
            // Last, because the list finds the button to focus by it.
            data-slot="file-input-remove"
            className={cn(
                !hasWords && fileInputPartClassName("listRemove"),
                className,
            )}
            onClick={(event) => {
                remove(file);

                return props.onClick?.(event);
            }}
        >
            {hasWords ? (
                words
            ) : (
                <X
                    className={fileInputPartClassName("listRemoveIcon")}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}
