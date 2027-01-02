/** The styled ImageCropper's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { CropHandleType } from "./crop-geometry.js";

/** A value of the ImageCropper's `shape` Prop. */
export type ImageCropperShapeType = keyof typeof shapeClasses;

const shapeClasses = {
    rectangle: "",
    round: "rounded-full",
} as const;

const imageCropperClasses = { base: "flex w-full min-w-0 flex-col gap-3" };

/** The Props of the ImageCropper: the source of their values and defaults. */
export const imageCropperProps = {
    src: { type: "text", format: "url", required: true },
    alt: { type: "text", required: true },
    name: { type: "text" },
    aspect: { type: "number", min: 0.1 },
    shape: {
        type: "enum",
        values: Object.keys(shapeClasses) as ImageCropperShapeType[],
        default: "rectangle",
    },
    defaultZoom: { type: "number", min: 1, default: 1 },
    maxZoom: { type: "number", min: 1, default: 3 },
    defaultRotation: { type: "number", default: 0 },
    grid: { type: "boolean", default: true },
} as const;

/** The ImageCropper: a picture with a window that chooses the part to keep. */
export const imageCropperDefinition: ComponentDefinitionType<
    typeof imageCropperProps
> = /* @__PURE__ */ defineComponent({
    name: "ImageCropper",
    description: "A picture with a window that chooses the part to keep.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        area: { element: "div" },
        window: { element: "div", role: "group", nameRequired: true },
        image: { element: "img", nameRequired: true },
    },
    children: [],
    props: imageCropperProps,
    nameProp: "alt",
    classes: imageCropperClasses,
});

/**
 * Gives the classes of the box around the Parts.
 *
 * @example
 * imageCropperClassName();
 * @see {@link imageCropperDefinition} The Definition of the ImageCropper.
 */
export function imageCropperClassName(): string {
    return classNameOf(imageCropperClasses);
}

/**
 * Gives the classes of the box the picture is shown in. It is never wider than
 * `--cropper-height` allows for its shape.
 *
 * @example
 * imageCropperAreaClassName();
 * @see {@link imageCropperDefinition} The Definition of the ImageCropper.
 */
export function imageCropperAreaClassName(): string {
    return "group/area relative mx-auto max-w-full touch-none overflow-hidden rounded-xl bg-muted select-none [--cropper-height:24rem]";
}

/**
 * Gives the classes of the window over the picture. Its shadow is the dark cover
 * around it.
 *
 * @example
 * imageCropperWindowClassName("round");
 * @see {@link imageCropperDefinition} The Definition of the ImageCropper.
 */
export function imageCropperWindowClassName(
    shape: ImageCropperShapeType,
): string {
    return `absolute cursor-move shadow-[0_0_0_100vmax_var(--overlay)] outline outline-1 outline-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary forced-colors:outline-[Highlight] ${shapeClasses[shape]}`;
}

/** The place of each handle, at the sides of the window and inside it. */
const handlePlaces: Readonly<Record<CropHandleType, string>> = {
    n: "top-0 left-1/2 -translate-x-1/2 cursor-ns-resize items-start",
    s: "bottom-0 left-1/2 -translate-x-1/2 cursor-ns-resize items-end",
    w: "left-0 top-1/2 -translate-y-1/2 cursor-ew-resize justify-start",
    e: "right-0 top-1/2 -translate-y-1/2 cursor-ew-resize justify-end",
    nw: "top-0 left-0 cursor-nwse-resize items-start justify-start",
    ne: "top-0 right-0 cursor-nesw-resize items-start justify-end",
    se: "right-0 bottom-0 cursor-nwse-resize items-end justify-end",
    sw: "bottom-0 left-0 cursor-nesw-resize items-end justify-start",
};

/** The mark of each handle: a short bar on a side, an angle in a corner. */
const handleMarks: Readonly<Record<CropHandleType, string>> = {
    n: "h-1 w-5 bg-light forced-colors:bg-[CanvasText]",
    s: "h-1 w-5 bg-light forced-colors:bg-[CanvasText]",
    w: "h-5 w-1 bg-light forced-colors:bg-[CanvasText]",
    e: "h-5 w-1 bg-light forced-colors:bg-[CanvasText]",
    nw: "size-4 border-t-4 border-l-4",
    ne: "size-4 border-t-4 border-r-4",
    se: "size-4 border-r-4 border-b-4",
    sw: "size-4 border-b-4 border-l-4",
};

/**
 * Gives the classes of one handle, a 24px target, and of its mark.
 *
 * @example
 * imageCropperHandleClassName("se");
 * @see {@link imageCropperDefinition} The Definition of the ImageCropper.
 */
export function imageCropperHandleClassName(handle: CropHandleType): {
    readonly target: string;
    readonly mark: string;
} {
    return {
        target: `absolute flex size-6 ${handlePlaces[handle]}`,
        mark: `pointer-events-none block border-light drop-shadow-sm ${handleMarks[handle]}`,
    };
}
