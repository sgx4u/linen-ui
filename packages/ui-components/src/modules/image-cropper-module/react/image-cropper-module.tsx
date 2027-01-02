/**
 * The module of the ImageCropper: its Parts, arranged. An ImageCropper Node in a
 * Page document renders through it.
 */

import type { ReactElement } from "react";
import { RotateCcw } from "lucide-react";
import {
    ImageCropper,
    ImageCropperArea,
    ImageCropperReset,
    ImageCropperRotation,
    ImageCropperZoom,
    type ImageCropperAreaPropsType,
    type ImageCropperPropsType,
} from "../../../elements/image-cropper/react/image-cropper.js";

/** The words of an `ImageCropperModule`: those of its area and of its controls. */
export type ImageCropperModuleLabelsType = NonNullable<
    ImageCropperAreaPropsType["labels"]
> & {
    /**
     * The name of the Slider that zooms.
     * @defaultValue `"Zoom"`
     */
    readonly zoom?: string | undefined;
    /**
     * The name of the Slider that straightens the picture.
     * @defaultValue `"Rotation"`
     */
    readonly rotation?: string | undefined;
    /**
     * On the button that goes back to the start.
     * @defaultValue `"Reset"`
     */
    readonly reset?: string | undefined;
};

/** The Props of an `ImageCropperModule`: those of an `ImageCropper`, and its words. */
export type ImageCropperModulePropsType = Omit<
    ImageCropperPropsType,
    "children"
> & {
    /** The words of its Parts, for another language. */
    readonly labels?: ImageCropperModuleLabelsType | undefined;
};

/**
 * Renders a picture with a window to move and resize over it, and under it the
 * controls for the zoom and the rotation.
 *
 * @example
 * <ImageCropperModule src="/ridge.webp" alt="A ridge at dusk" aspect={1} name="crop" />
 * @see {@link ImageCropper} Composes the Parts by hand.
 */
export function ImageCropperModule({
    labels = {},
    ...props
}: ImageCropperModulePropsType): ReactElement {
    return (
        <ImageCropper {...props}>
            <ImageCropperArea labels={labels} />
            <div className="flex flex-col gap-3">
                <ImageCropperZoom label={labels.zoom} />
                <ImageCropperRotation label={labels.rotation} />
                <ImageCropperReset className="self-start">
                    <RotateCcw className="size-4" aria-hidden="true" />
                    {labels.reset ?? "Reset"}
                </ImageCropperReset>
            </div>
        </ImageCropper>
    );
}
