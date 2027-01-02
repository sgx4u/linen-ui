/**
 * The module of the Gallery: its Parts, arranged from a list of pictures. A
 * Gallery Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    Gallery,
    GalleryItem,
    type GalleryPropsType,
} from "../../../elements/gallery/react/gallery.js";
import type { GalleryPictureType } from "../../../elements/gallery/react/lightbox.js";

/** The Props of a `GalleryModule`: those of a `Gallery`, and its pictures. */
export type GalleryModulePropsType = Omit<
    GalleryPropsType,
    "pictures" | "children"
> & {
    /** The pictures, in order. A string is the address of one. */
    readonly pictures: readonly (string | GalleryPictureType)[];
    /**
     * What each picture of `pictures` that is only an address shows, in the same
     * order.
     * @defaultValue `[]`
     */
    readonly alts?: readonly string[] | undefined;
};

/**
 * Renders a list of pictures. Pressing one opens it large, over the page.
 *
 * @example
 * <GalleryModule
 *     label="The house"
 *     layout="masonry"
 *     pictures={[{ src: "/garden.jpg", alt: "The garden in spring" }]}
 * />
 * @see {@link Gallery} Composes the Parts by hand.
 * @see LightboxModule, for the large picture alone.
 */
export function GalleryModule({
    label,
    pictures: picturesProp,
    alts = [],
    ...props
}: GalleryModulePropsType): ReactElement {
    const pictures = picturesProp.map((picture, position) =>
        typeof picture === "string"
            ? {
                  src: picture,
                  // Its button has no other name.
                  alt: alts[position] || `${label} ${String(position + 1)}`,
              }
            : picture,
    );

    return (
        <Gallery {...props} label={label} pictures={pictures}>
            {pictures.map((_, position) => (
                // One picture can be there twice.
                <GalleryItem key={position} index={position} />
            ))}
        </Gallery>
    );
}
