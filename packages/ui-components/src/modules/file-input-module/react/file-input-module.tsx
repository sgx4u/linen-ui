/**
 * The module of the FileInput: its Parts, arranged from a few Props. A FileInput
 * Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { isDrawn, useFormValue } from "linen-ui/react";
import { fileInputPartClassName } from "../../../elements/file-input/core/file-input-definition.js";
import {
    FileInputDescription,
    FileInputIcon,
    FileInputItem,
    FileInputList,
    FileInputRemove,
    FileInput,
    FileInputTitle,
    type FileInputListPropsType,
    type FileInputPropsType,
    type FileInputTextPropsType,
    type FileInputTitlePropsType,
} from "../../../elements/file-input/react/file-input.js";

export {
    holdFiles,
    type RejectedFileType,
} from "../../../elements/file-input/react/file-input.js";

/**
 * The Props of a `FileInputModule`: those of a `FileInput`, so every other one of
 * its `label`, and what it says.
 */
export type FileInputModulePropsType = Omit<
    FileInputPropsType,
    "children" | "onValueChange"
> & {
    /**
     * Runs with the files, after some are added. Without `value` it also runs
     * after one is removed from the list, and with none when a reset of the form
     * empties the FileInputModule.
     */
    readonly onValueChange?: ((files: readonly File[]) => void) | undefined;
    /** What to do, such as Drop a report here. It names the field. */
    readonly label: ReactNode;
    /** More words, such as the kinds and the sizes that are taken. */
    readonly hint?: ReactNode;
    /** What stands above the words in place of an arrow. */
    readonly icon?: ReactNode;
    /** More Props for the label, such as its `overLabel`. */
    readonly titleProps?: FileInputTitlePropsType | undefined;
    /** More Props for the hint. */
    readonly descriptionProps?: FileInputTextPropsType | undefined;
    /** More Props for the list of files, which is drawn without a `value`. */
    readonly listProps?:
        Omit<FileListPropsType, "files" | "onFilesChange"> | undefined;
};

/** The Props of a `FileList`: those of a `FileInputList`, which it fills. */
export type FileListPropsType = Omit<FileInputListPropsType, "children"> & {
    /**
     * Whether no file can be removed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** No file, one list for every render. */
const none: readonly File[] = [];

/**
 * Renders an area that takes files, by a drop or by a press that opens the window
 * of the browser.
 *
 * It is a native file field, so the keyboard, a screen reader and a form work with
 * it, and the form gets the files that are taken. A server has to check them
 * again.
 *
 * Without a `value` it keeps the files itself and lists them under the area, each
 * with a button that removes it. With one, the app shows them in a `FileList`.
 *
 * @example
 * <FileInputModule label="Drop a report here" name="report" />
 * @example
 * <FileInputModule
 *     label="Drop pictures here, or press to choose"
 *     hint="PNG or JPEG, up to 5 MB"
 *     accept="image/png,image/jpeg"
 *     maxSize={5_000_000}
 *     multiple
 *     value={files}
 *     onValueChange={setFiles}
 * />
 * <FileList files={files} onFilesChange={setFiles} />
 * @see {@link FileInput} Composes the Parts by hand.
 * @see {@link FileList} Shows the files.
 * @see ImageInputModule, for one picture that is shown.
 */
export function FileInputModule({
    label,
    hint,
    icon,
    titleProps,
    descriptionProps,
    listProps,
    value,
    onValueChange,
    ...root
}: FileInputModulePropsType): ReactElement {
    const [files, setFiles, resets] = useFormValue({
        value,
        defaultValue: none,
        onChange: onValueChange,
    });
    const area = (
        <FileInput {...root} value={files} onValueChange={setFiles}>
            {icon ?? <FileInputIcon />}
            <FileInputTitle {...titleProps}>{label}</FileInputTitle>
            {isDrawn(hint) && (
                <FileInputDescription {...descriptionProps}>
                    {hint}
                </FileInputDescription>
            )}
        </FileInput>
    );
    if (value !== undefined) return area;

    return (
        <div
            ref={resets}
            data-slot="file-input-module"
            className={fileInputPartClassName("module")}
        >
            {area}
            <FileList
                aria-label="Chosen files"
                disabled={root.disabled}
                {...listProps}
                files={files}
                onFilesChange={setFiles}
                className={cn(
                    fileInputPartClassName("moduleList"),
                    listProps?.className,
                )}
            />
        </div>
    );
}

/**
 * Renders files as Attachments with a button that removes each.
 *
 * @example
 * <FileList files={files} onFilesChange={setFiles} />
 * @see {@link FileInputModule}
 */
export function FileList({
    files,
    disabled = false,
    ...props
}: FileListPropsType): ReactElement {
    return (
        <FileInputList {...props} files={files}>
            {files.map((file, index) => (
                <FileInputItem
                    key={`${file.name} ${String(index)}`}
                    file={file}
                >
                    <FileInputRemove disabled={disabled} />
                </FileInputItem>
            ))}
        </FileInputList>
    );
}
