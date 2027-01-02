/**
 * The module of the ImageInput: its Parts, arranged from a few Props, for one
 * picture to choose and to see, such as an avatar.
 */

import type { ReactElement } from "react";
import {
    ImageInputDropzone,
    ImageInputRemove,
    ImageInput,
    ImageInputPreview,
    type ImageInputDropzonePropsType,
    type ImageInputPreviewPropsType,
    type ImageInputPropsType,
} from "../../../elements/file-input/react/image-input.js";
import type { ButtonPropsType } from "../../../elements/button/react/button.js";

/**
 * The Props of an `ImageInputModule`: those of an `ImageInput`, so every other one
 * of the `div` around it, and its Parts.
 */
export type ImageInputModulePropsType = Omit<
    ImageInputPropsType,
    "children"
> & {
    /** More Props for the area that takes a picture. */
    readonly dropzoneProps?:
        Omit<ImageInputDropzonePropsType, "children"> | undefined;
    /**
     * More Props for the picture. Its `children` show while there is none, in
     * place of an icon.
     */
    readonly previewProps?: ImageInputPreviewPropsType | undefined;
    /** More Props for the button that removes the picture. */
    readonly removeProps?: ButtonPropsType | undefined;
};

/**
 * Renders a square or a circle that takes one picture and shows it, with a button
 * that removes it.
 *
 * It is a native file field, so a drop, the keyboard and a form work with it.
 *
 * @example
 * <ImageInputModule label="Your picture" shape="circle" name="avatar" />
 * @see {@link ImageInput} Composes the Parts by hand.
 * @see FileInputModule, for files of any kind.
 */
export function ImageInputModule({
    dropzoneProps,
    previewProps,
    removeProps,
    ...root
}: ImageInputModulePropsType): ReactElement {
    return (
        <ImageInput {...root}>
            <ImageInputDropzone {...dropzoneProps}>
                <ImageInputPreview {...previewProps} />
            </ImageInputDropzone>
            <ImageInputRemove {...removeProps} />
        </ImageInput>
    );
}
