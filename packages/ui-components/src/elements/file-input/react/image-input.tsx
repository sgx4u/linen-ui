/**
 * The Parts of the styled ImageInput: the area that takes one picture, the
 * picture and the button that removes it.
 */

import {
    createContext,
    useCallback,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { cn } from "linen-ui";
import { fileProblem, type FileProblemType } from "../core/file-check.js";
import {
    fileInputFieldClassName,
    fileInputPartClassName,
    imageInputClassName,
    type FileInputStateType,
    type ImageInputShapeType,
} from "../core/file-input-definition.js";
import { isDrawn, safeUrl, Slot, useFormValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { holdFiles } from "./file-input.js";
import { FileOverContext } from "./file-over.js";

/** The Props of an `ImageInput`, and every other one of a `div`. */
export type ImageInputPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue"
> & {
    /** The accessible name, such as Your picture. */
    readonly label: string;
    /**
     * The picture: a file the user chose, the URL of one there is, or `null`.
     * Giving it controls the ImageInput.
     */
    readonly value?: File | string | null | undefined;
    /** The picture to start with, or none when it is left out. */
    readonly defaultValue?: File | string | null | undefined;
    /**
     * Runs with the file the user chooses, or `null` after it is removed. Without
     * `value` it also runs with the picture to start with, when a reset of the
     * form takes it back.
     */
    readonly onValueChange?:
        ((value: File | string | null) => void) | undefined;
    /** Runs with why a file was not taken. */
    readonly onReject?: ((problem: FileProblemType) => void) | undefined;
    /**
     * The kinds that are taken.
     * @defaultValue `"image/*"`
     */
    readonly accept?: string | undefined;
    /** The largest size, in bytes. */
    readonly maxSize?: number | undefined;
    /**
     * The outline: `square` or `circle`.
     * @defaultValue `"square"`
     */
    readonly shape?: ImageInputShapeType | undefined;
    /** The name of the field in a form. */
    readonly name?: string | undefined;
    /**
     * Whether it takes no picture.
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
     * What the border says about the picture: `none`, `success` or `danger`.
     * @defaultValue `"none"`
     */
    readonly state?: FileInputStateType | undefined;
};

/** The Props of an `ImageInputDropzone`: those of a `label`. */
export type ImageInputDropzonePropsType = ComponentPropsWithRef<"label">;

/**
 * The Props of an `ImageInputPreview`: those of an `img`. Its children take the
 * place of the icon that shows while there is no picture.
 */
export type ImageInputPreviewPropsType = Omit<
    ComponentPropsWithRef<"img">,
    "src" | "children"
> & {
    /** What shows while there is no picture. */
    readonly children?: ReactNode;
};

/** What an ImageInput shares with its Parts. */
type ImageInputSharedType = Pick<
    ImageInputPropsType,
    "label" | "onReject" | "maxSize" | "name"
> & {
    /** What the `input` takes of the Props of the ImageInput. */
    readonly field: ComponentPropsWithRef<"input">;
    /** The picture, or `null`. */
    readonly value: File | string | null;
    /** Changes the picture. */
    readonly setValue: (value: File | string | null) => void;
    /** Goes up with each reset of the form. */
    readonly resetCount: number;
    /** The native file field. */
    readonly input: RefObject<HTMLInputElement | null>;
    /** The kinds that are taken. */
    readonly accept: string;
    /** The outline. */
    readonly shape: ImageInputShapeType;
    /** What the border says about the picture. */
    readonly state: FileInputStateType;
    /** Whether it takes no picture. */
    readonly disabled: boolean;
};

const ImageInputContext = createContext<ImageInputSharedType | null>(null);

/**
 * Gives what the ImageInput around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `ImageInput`.
 */
function useImageInput(part: string): ImageInputSharedType {
    const shared = useContext(ImageInputContext);
    if (shared === null) {
        throw new Error(`${part} must be inside an ImageInput.`);
    }

    return shared;
}

/** The files the native field holds for a picture. */
function heldFiles(value: File | string | null): readonly File[] {
    return value instanceof File ? [value] : [];
}

/**
 * Holds one picture, in the box around the area that takes it.
 *
 * @example
 * <ImageInput label="Your picture" name="avatar">
 *     <ImageInputDropzone />
 *     <ImageInputRemove />
 * </ImageInput>
 * @see ImageInputModule, the whole of it from a few Props.
 */
export function ImageInput({
    label,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    onReject,
    accept = "image/*",
    maxSize,
    shape = "square",
    name,
    disabled = false,
    required = false,
    autoFocus,
    state = "none",
    id,
    "aria-label": ariaLabel = label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired = required || undefined,
    className,
    ...props
}: ImageInputPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue<File | string | null>({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        // The browser empties the field after this.
        onReset: () =>
            setTimeout(() => {
                setResetCount((count) => count + 1);
            }),
    });
    const [resetCount, setResetCount] = useState(0);
    const input = useRef<HTMLInputElement>(null);

    return (
        <ImageInputContext
            value={{
                label,
                value,
                setValue,
                resetCount,
                onReject,
                input,
                accept,
                maxSize,
                shape,
                name,
                disabled,
                state,
                field: {
                    id,
                    "aria-label": ariaLabel,
                    "aria-labelledby": labelledBy,
                    "aria-describedby": describedBy,
                    "aria-invalid": invalid,
                    "aria-required": ariaRequired,
                    // A picture that is there already is no file of the field.
                    required: required && typeof value !== "string",
                    autoFocus,
                },
            }}
        >
            <Slot ref={resets}>
                <div
                    data-slot="image-input"
                    data-status={state}
                    {...props}
                    className={cn(
                        fileInputPartClassName("imageBox"),
                        className,
                    )}
                />
            </Slot>
        </ImageInputContext>
    );
}

/**
 * Renders the square or the circle that takes a picture by a drop or a press,
 * with the native file field over it. With no children it shows an
 * `ImageInputPreview`.
 *
 * @throws {Error} When it is not inside an `ImageInput`.
 * @example
 * <ImageInputDropzone className="size-40" />
 * @see {@link ImageInputPreview}
 */
export function ImageInputDropzone({
    className,
    children,
    onDragEnter,
    onDragLeave,
    onDrop,
    ...props
}: ImageInputDropzonePropsType): ReactElement {
    const shared = useImageInput("ImageInputDropzone");
    const { value, resetCount, input, accept, maxSize } = shared;
    const [over, setOver] = useState(false);
    // The form sends what the native field holds, so it follows the picture, and
    // gets it back after a reset.
    useLayoutEffect(() => {
        holdFiles(input.current as HTMLInputElement, heldFiles(value));
    }, [input, value, resetCount]);

    return (
        <label
            data-slot="image-input-dropzone"
            {...props}
            className={cn(
                imageInputClassName({
                    shape: shared.shape,
                    state: shared.state,
                }),
                className,
            )}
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
            <FileOverContext value={over}>
                {children ?? <ImageInputPreview />}
            </FileOverContext>
            {over && value !== null && (
                <Upload
                    className={fileInputPartClassName("imageOverIcon")}
                    aria-hidden="true"
                />
            )}
            <input
                data-slot="image-input-field"
                {...shared.field}
                ref={input}
                type="file"
                name={shared.name}
                accept={accept}
                disabled={shared.disabled}
                className={fileInputFieldClassName()}
                onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    // Until a new picture is shown, the field holds the old.
                    holdFiles(event.currentTarget, heldFiles(value));
                    // The user closed the window without a choice.
                    if (file === undefined) return;

                    const problem = fileProblem(file, { accept, maxSize });
                    if (problem === undefined) shared.setValue(file);
                    else shared.onReject?.(problem);
                }}
            />
        </label>
    );
}

/** Shows a file that is not sent anywhere yet. */
function FilePicture({
    file,
    ref,
    ...props
}: ComponentPropsWithRef<"img"> & {
    /** The picture. */
    readonly file: File;
}): ReactElement {
    const show = useCallback(
        (node: HTMLElement | null) => {
            // It never gets `null`, as it gives back a cleanup.
            const url = URL.createObjectURL(file);
            (node as HTMLImageElement).src = url;

            return () => {
                URL.revokeObjectURL(url);
            };
        },
        [file],
    );

    return (
        <Slot ref={show}>
            <img {...props} ref={ref} />
        </Slot>
    );
}

/**
 * Renders the picture, or while there is none an icon or your children.
 *
 * @throws {Error} When it is not inside an `ImageInput`.
 * @example
 * <ImageInputPreview alt="Your face">Add a picture</ImageInputPreview>
 * @see {@link ImageInputDropzone}
 */
export function ImageInputPreview({
    className,
    children,
    ...props
}: ImageInputPreviewPropsType): ReactNode {
    const { value } = useImageInput("ImageInputPreview");
    if (value === null) {
        return (
            children ?? (
                <ImagePlus
                    data-slot="image-input-preview"
                    data-state="empty"
                    className={cn(
                        fileInputPartClassName("imageEmptyIcon"),
                        className,
                    )}
                    aria-hidden="true"
                />
            )
        );
    }
    const picture = {
        "data-slot": "image-input-preview",
        "data-state": "filled",
        alt: "",
        ...props,
        className: cn(fileInputPartClassName("picture"), className),
    };

    return typeof value === "string" ? (
        <img {...picture} src={safeUrl(value, "value")} />
    ) : (
        <FilePicture {...picture} file={value} />
    );
}

/**
 * Renders a Button that removes the picture, while there is one and it can be
 * changed. It shows an X unless you give it children or a `label`, and with no
 * words in them it is named after the field. Your `onClick` runs after that.
 *
 * @throws {Error} When it is not inside an `ImageInput`.
 * @example
 * <ImageInputRemove variant="danger" />
 * @see {@link ImageInput}
 */
export function ImageInputRemove({
    className,
    ...props
}: Omit<ButtonPropsType, "variant" | "size"> &
    OutlineButtonType &
    SmallButtonType): ReactElement | null {
    const shared = useImageInput("ImageInputRemove");
    if (shared.value === null || shared.disabled) return null;

    const words = isDrawn(props.children) ? props.children : props.label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="image-input-remove"
            size="sm"
            variant="outline"
            {...props}
            aria-label={
                props["aria-label"] ??
                nameFor(words, `Remove ${shared.label}`, props.label)
            }
            className={cn(
                !hasWords && fileInputPartClassName("imageRemove"),
                className,
            )}
            onClick={(event) => {
                // This button goes away, so focus moves to the field.
                shared.input.current?.focus();
                shared.setValue(null);

                return props.onClick?.(event);
            }}
        >
            {hasWords ? (
                words
            ) : (
                <X
                    className={fileInputPartClassName("imageRemoveIcon")}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}
