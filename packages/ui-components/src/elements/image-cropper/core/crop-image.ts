/** Cuts a crop out of a picture on a canvas. */

import { rotatedFrame, type CropType } from "./crop-geometry.js";

/** What to cut, and how to give it back. */
export type CropImageArgumentsType = {
    /**
     * The address of the picture, when there is no `image`. It is loaded with
     * CORS.
     */
    readonly src?: string | undefined;
    /** A loaded picture, such as the one `onCropChange` gives. */
    readonly image?: HTMLImageElement | undefined;
    /** The part to keep, in shares of the picture as it is turned. */
    readonly crop: CropType;
    /**
     * The turn in degrees, as in the ImageCropper.
     * @defaultValue `0`
     */
    readonly rotation?: number | undefined;
    /**
     * The width of the result in pixels. It only makes the result smaller: the
     * default, and the largest, is the size of the crop in the picture.
     */
    readonly width?: number | undefined;
    /**
     * The file type, such as `image/jpeg` or `image/webp`.
     * @defaultValue `"image/png"`
     */
    readonly type?: string | undefined;
    /** The quality of a lossy type, from 0 to 1. */
    readonly quality?: number | undefined;
};

/** Loads a picture that a canvas may read. */
async function load(src: string): Promise<HTMLImageElement> {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = src;
    await image.decode();

    return image;
}

/**
 * Gives the crop of a picture as a file, cut on a canvas at the full size of the
 * picture, or smaller when `width` asks for it. A round crop is cut as its
 * rectangle.
 *
 * A picture from another origin needs CORS: its server has to send
 * `Access-Control-Allow-Origin`, and an `image` you give has to be loaded with
 * `crossOrigin`. Without that the browser does not let the canvas be read.
 *
 * @returns The file.
 * @throws {Error} When neither `image` nor `src` is given, the picture cannot be
 * loaded, or the canvas cannot be read or written.
 *
 * @example
 * const blob = await cropImage({ src: "/cover.jpg", crop, width: 800 });
 */
export async function cropImage({
    src,
    image,
    crop,
    rotation = 0,
    width,
    type = "image/png",
    quality,
}: CropImageArgumentsType): Promise<Blob> {
    if (image === undefined && src === undefined) {
        throw new Error("cropImage needs an image or a src.");
    }
    const picture = image ?? (await load(src as string));
    const size = {
        width: picture.naturalWidth,
        height: picture.naturalHeight,
    };
    const frame = rotatedFrame(size, rotation);
    const cropWidth = crop.width * frame.width;
    const cropHeight = crop.height * frame.height;
    const scale = Math.min(width ?? cropWidth, cropWidth) / cropWidth;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(cropWidth * scale));
    canvas.height = Math.max(1, Math.round(cropHeight * scale));
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    context.imageSmoothingQuality = "high";
    context.scale(canvas.width / cropWidth, canvas.height / cropHeight);
    context.translate(
        frame.width / 2 - crop.x * frame.width,
        frame.height / 2 - crop.y * frame.height,
    );
    context.rotate((rotation * Math.PI) / 180);
    context.scale(frame.scale, frame.scale);
    context.drawImage(picture, -size.width / 2, -size.height / 2);

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (blob === null) reject(new Error("The crop was not made."));
                else resolve(blob);
            },
            type,
            quality,
        );
    });
}
