/**
 * The styled Gallery's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Gallery's `layout` Prop. */
export type GalleryLayoutType = keyof typeof galleryLayoutClasses;

const galleryLayoutClasses = {
    grid: "grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-4 [&_img]:aspect-square",
    masonry: "columns-[12rem] gap-4 [&>li]:mb-4 [&>li]:break-inside-avoid",
} as const;

const galleryClasses = {
    base: "m-0 w-full list-none ps-0",
    variants: { layout: galleryLayoutClasses },
};

const galleryPictureClasses = {
    base: "block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&_img]:w-full [&_img]:object-cover [&_img]:transition-[scale] [&_img]:duration-slow hover:[&_img]:scale-105 motion-reduce:[&_img]:transition-none",
};

const lightboxClasses = {
    base: "max-w-3xl rounded-none border-0 bg-transparent p-1 text-light backdrop:bg-overlay [&_button:focus-visible]:outline-light",
};

const lightboxThumbnailClasses = {
    base: "size-14 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent transition-colors focus-visible:outline-primary! aria-current:border-primary motion-reduce:transition-none forced-colors:border-[Canvas] forced-colors:aria-current:border-[Highlight] [&_img]:size-full [&_img]:object-cover [&_img]:opacity-60 [&_img]:transition-opacity hover:[&_img]:opacity-100 aria-current:[&_img]:opacity-100 motion-reduce:[&_img]:transition-none",
};

/** The Props of the Gallery: the source of their values and defaults. */
export const galleryProps = {
    label: { type: "text", required: true },
    pictures: { type: "text-list", format: "url", required: true },
    alts: { type: "text-list", required: true },
    layout: {
        type: "enum",
        values: Object.keys(galleryLayoutClasses) as GalleryLayoutType[],
        default: "grid",
    },
} as const;

/**
 * The Gallery: a grid of pictures, each of which opens large.
 */
export const galleryDefinition: ComponentDefinitionType<typeof galleryProps> =
    /* @__PURE__ */ defineComponent({
        name: "Gallery",
        description: "Pictures to open one by one.",
        pattern: "static",
        parts: {
            root: { element: "ul", nameRequired: true },
            picture: { element: "button" },
        },
        props: galleryProps,
        classes: galleryClasses,
    });

/**
 * Gives the classes of the list of pictures. `masonry` keeps the height each
 * picture has.
 *
 * @example
 * galleryClassName("grid");
 * @see {@link galleryDefinition} The Definition of the Gallery.
 */
export function galleryClassName(layout: GalleryLayoutType): string {
    return classNameOf(galleryClasses, { layout });
}

/**
 * Gives the classes of the button of a picture.
 *
 * @example
 * galleryPictureClassName();
 * @see {@link galleryDefinition} The Definition of the Gallery.
 */
export function galleryPictureClassName(): string {
    return classNameOf(galleryPictureClasses);
}

/**
 * Gives the classes a Lightbox adds to those of a Dialog.
 *
 * @example
 * lightboxClassName();
 * @see {@link galleryDefinition} The Definition of the Gallery.
 */
export function lightboxClassName(): string {
    return classNameOf(lightboxClasses);
}

/**
 * Gives the classes of the button of a small picture under the large one.
 *
 * @example
 * lightboxThumbnailClassName();
 * @see {@link galleryDefinition} The Definition of the Gallery.
 */
export function lightboxThumbnailClassName(): string {
    return classNameOf(lightboxThumbnailClasses);
}

/** The name of a Part inside a Lightbox. */
export type LightboxPartType = keyof typeof lightboxPartClasses;

const lightboxPartClasses = {
    body: "flex flex-col gap-3",
    header: "flex items-center justify-between",
    counter: "text-sm",
    // The picture and the buttons share the first row, whose height is the same
    // for every picture, so the buttons stay where they are.
    figure: "m-0 grid grid-cols-1 grid-rows-[max(8rem,min(34rem,100dvh-14rem))_auto] gap-3",
    image: "col-start-1 row-start-1 max-h-full max-w-full place-self-center rounded-xl object-contain",
    caption: "row-start-2 min-h-5 text-center text-sm",
    controls: "pointer-events-none z-1 col-start-1 row-start-1 flex items-center justify-between gap-2 px-3 *:pointer-events-auto",
    button: "rounded-full bg-background text-foreground",
    thumbnailsBox: "mx-auto max-w-full min-w-0 rounded-xl bg-background p-1",
    thumbnails: "flex gap-2 p-1",
} as const;

/**
 * Gives the classes of one Part inside a Lightbox.
 *
 * @example
 * lightboxPartClassName("figure");
 * @see {@link galleryDefinition} The Definition of the Gallery.
 */
export function lightboxPartClassName(part: LightboxPartType): string {
    return lightboxPartClasses[part];
}
