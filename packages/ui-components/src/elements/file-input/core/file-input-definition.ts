/**
 * The styled FileInput's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the `state` Prop of a FileInput and an ImageInput. */
export type FileInputStateType = keyof typeof stateClasses;

/** The outline of an ImageInput. */
export type ImageInputShapeType = keyof typeof imageInputShapeClasses;

const stateClasses = {
    none: "",
    success: "border-success",
    danger: "border-danger",
} as const;

const fileInputClasses = {
    base: "relative flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center text-sm transition-colors hover:border-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary in-data-pointer-input:has-focus-visible:outline-none has-[>[type=file]:disabled]:pointer-events-none has-[>[type=file]:disabled]:opacity-50 data-over:border-primary data-over:bg-muted-accent data-over:[&_svg]:pointer-events-none motion-safe:data-over:[&_svg]:animate-bounce",
    variants: { state: stateClasses },
};

const fileInputFieldClasses = {
    base: "absolute inset-0 size-full cursor-pointer opacity-0",
};

const fileListClasses = {
    base: "m-0 flex list-none flex-col gap-2 ps-0",
};

const imageInputShapeClasses = {
    square: "rounded-xl",
    circle: "rounded-full",
} as const;

const imageInputClasses = {
    base: "relative flex size-28 cursor-pointer items-center justify-center overflow-hidden border border-dashed text-muted-foreground transition-colors hover:border-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary in-data-pointer-input:has-focus-visible:outline-none has-[>[type=file]:disabled]:pointer-events-none has-[>[type=file]:disabled]:opacity-50 data-over:border-primary data-over:bg-muted-accent data-over:[&_svg]:pointer-events-none motion-safe:data-over:[&_svg]:animate-bounce",
    variants: { shape: imageInputShapeClasses, state: stateClasses },
};

/** The Props of the FileInput: the source of their values and defaults. */
export const fileInputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    hint: { type: "text" },
    accept: { type: "text" },
    multiple: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    state: {
        type: "enum",
        values: Object.keys(stateClasses) as FileInputStateType[],
        default: "none",
    },
} as const;

/**
 * The FileInput: an area that takes files, dropped on it or chosen after a
 * press.
 */
export const fileInputDefinition: ComponentDefinitionType<
    typeof fileInputProps
> = /* @__PURE__ */ defineComponent({
    name: "FileInput",
    description: "Takes files from the user, to upload.",
    pattern: "static",
    parts: { root: { element: "label" }, input: { element: "input" } },
    props: fileInputProps,
    classes: fileInputClasses,
});

/**
 * Gives the classes of the area of a FileInput for one state. `data-over` marks it while
 * files are held over it.
 *
 * @example
 * fileInputClassName("none");
 * @see {@link fileInputDefinition} The Definition of the FileInput.
 */
export function fileInputClassName(state: FileInputStateType): string {
    return classNameOf(fileInputClasses, { state });
}

/**
 * Gives the classes of the native file field, which covers the area and shows
 * nothing.
 *
 * @example
 * fileInputFieldClassName();
 * @see {@link fileInputDefinition} The Definition of the FileInput.
 */
export function fileInputFieldClassName(): string {
    return classNameOf(fileInputFieldClasses);
}

/**
 * Gives the classes of the list of the files that are taken.
 *
 * @example
 * fileListClassName();
 * @see {@link fileInputDefinition} The Definition of the FileInput.
 */
export function fileListClassName(): string {
    return classNameOf(fileListClasses);
}

/**
 * Gives the classes of the area of an ImageInput for one shape and state.
 *
 * @example
 * imageInputClassName({ shape: "square", state: "none" });
 * @see {@link fileInputDefinition} The Definition of the FileInput.
 */
export function imageInputClassName(input: {
    /** The outline to draw. */
    readonly shape: ImageInputShapeType;
    /** The state to draw. */
    readonly state: FileInputStateType;
}): string {
    return classNameOf(imageInputClasses, input);
}

const fileInputPartClasses = {
    icon: "mb-3 size-6 text-muted-foreground",
    title: "font-semibold",
    titleHeld: "pointer-events-none relative",
    titleUnder: "invisible",
    titleOver: "absolute inset-0 flex items-center justify-center whitespace-nowrap",
    description: "text-muted-foreground",
    listRemove: "size-8 px-0",
    // The area with its list under it. An empty list takes no room.
    module: "w-full min-w-0",
    moduleList: "not-empty:mt-3",
    listRemoveIcon: "size-4",
    imageBox: "relative w-max",
    imageEmptyIcon: "size-6",
    imageOverIcon: "absolute size-10 rounded-full bg-background p-2 text-foreground",
    picture: "size-full object-cover transition-opacity in-data-over:opacity-50 motion-reduce:transition-none",
    imageRemove: "absolute -inset-e-2 -top-2 size-7 min-h-7 rounded-full bg-background px-0",
    imageRemoveIcon: "size-3.5",
} as const;

/**
 * Gives the classes of a piece of a FileInput or an ImageInput.
 *
 * @example
 * fileInputPartClassName("icon");
 * @see {@link fileInputDefinition} The Definition of the FileInput.
 */
export function fileInputPartClassName(
    part: keyof typeof fileInputPartClasses,
): string {
    return fileInputPartClasses[part];
}
