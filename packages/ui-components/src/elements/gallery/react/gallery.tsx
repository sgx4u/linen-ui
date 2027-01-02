/**
 * The Parts of the styled Gallery: the list and each of its pictures.
 */

import {
    createContext,
    useContext,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    galleryClassName,
    galleryPictureClassName,
    galleryProps,
} from "../core/gallery-definition.js";
import type { GalleryLayoutType } from "../core/gallery-definition.js";
import {
    Lightbox,
    LightboxCaption,
    LightboxClose,
    LightboxContent,
    LightboxControls,
    LightboxCounter,
    LightboxFigure,
    LightboxHeader,
    LightboxImage,
    LightboxNext,
    LightboxPrevious,
    LightboxThumbnails,
    type GalleryPictureType,
    type LightboxLabelsType,
} from "./lightbox.js";

/** The Props of a `Gallery`, and every other one of a `ul`. */
export type GalleryPropsType = ComponentPropsWithRef<"ul"> & {
    /** The accessible name: what the pictures are of. */
    readonly label: string;
    /** The pictures the Lightbox goes through, in order. */
    readonly pictures: readonly GalleryPictureType[];
    /**
     * How the pictures are laid out: squares in a grid, or columns in which each
     * keeps its own height.
     * @defaultValue `"grid"`
     */
    readonly layout?: GalleryLayoutType | undefined;
    /** The names of the buttons of the Lightbox, in place of the English ones. */
    readonly labels?: LightboxLabelsType | undefined;
};

/** The Props of a `GalleryItem`: those of its `button`. */
export type GalleryItemPropsType = ComponentPropsWithRef<"button"> & {
    /** The index of the picture it opens, in `pictures`. */
    readonly index: number;
};

/** What a Gallery shares with its Parts. */
type GallerySharedType = {
    /** The pictures, in order. */
    readonly pictures: readonly GalleryPictureType[];
    /** Opens a picture large. */
    readonly open: (index: number) => void;
};

const GalleryContext = createContext<GallerySharedType | null>(null);

/**
 * Holds a list of pictures, and the Lightbox that shows one of them large.
 *
 * @example
 * <Gallery label="The house" pictures={pictures}>
 *     <GalleryItem index={0} />
 *     <GalleryItem index={1} />
 * </Gallery>
 * @see GalleryModule, the whole of it from a few Props.
 * @see {@link Lightbox} The large view alone, from its Parts.
 */
export function Gallery({
    label,
    pictures,
    layout = galleryProps.layout.default,
    labels,
    className,
    ...props
}: GalleryPropsType): ReactElement {
    const [index, setIndex] = useState<number | null>(null);

    return (
        <GalleryContext value={{ pictures, open: setIndex }}>
            <ul
                data-slot="gallery"
                aria-label={label}
                {...props}
                className={cn(galleryClassName(layout), className)}
            />
            <Lightbox
                pictures={pictures}
                index={index}
                onIndexChange={setIndex}
            >
                <LightboxContent aria-label={label}>
                    <LightboxHeader>
                        <LightboxCounter />
                        <LightboxClose aria-label={labels?.close ?? "Close"} />
                    </LightboxHeader>
                    <LightboxFigure>
                        <LightboxImage />
                        <LightboxControls>
                            <LightboxPrevious
                                aria-label={
                                    labels?.previous ?? "Previous picture"
                                }
                            />
                            <LightboxNext
                                aria-label={labels?.next ?? "Next picture"}
                            />
                        </LightboxControls>
                        <LightboxCaption />
                    </LightboxFigure>
                    <LightboxThumbnails label={labels?.thumbnails} />
                </LightboxContent>
            </Lightbox>
        </GalleryContext>
    );
}

/**
 * Renders one entry of the list: a button that opens its picture large. With no
 * children it shows the picture. Your `onClick` runs first, and its
 * `preventDefault` keeps the Lightbox closed.
 *
 * @throws {Error} When it is not inside a `Gallery`.
 * @example
 * <GalleryItem index={0} />
 * @see {@link Gallery}
 */
export function GalleryItem({
    index,
    className,
    onClick,
    children,
    ...props
}: GalleryItemPropsType): ReactElement {
    const gallery = useContext(GalleryContext);
    if (gallery === null) {
        throw new Error("GalleryItem must be inside a Gallery.");
    }
    const picture = gallery.pictures[index] as GalleryPictureType;

    return (
        <li data-slot="gallery-item-wrapper">
            <button
                data-slot="gallery-item"
                type="button"
                aria-haspopup="dialog"
                {...props}
                className={cn(galleryPictureClassName(), className)}
                onClick={(event) => {
                    onClick?.(event);
                    if (!event.defaultPrevented) gallery.open(index);
                }}
            >
                {isDrawn(children) ? (
                    children
                ) : (
                    <img
                        data-slot="gallery-image"
                        src={picture.thumbnail ?? picture.src}
                        alt={picture.alt}
                        loading="lazy"
                    />
                )}
            </button>
        </li>
    );
}
