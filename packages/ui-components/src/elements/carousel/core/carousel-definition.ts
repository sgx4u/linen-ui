/**
 * The styled Carousel's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Carousel's `orientation` Prop. */
export type CarouselOrientationType =
    keyof typeof carouselTrackOrientationClasses;

/** The edge of a Carousel an arrow is at. */
export type CarouselArrowPlaceType = keyof typeof carouselArrowPlaceClasses;

const carouselClasses = {
    base: "grid w-full grid-cols-1 grid-rows-[minmax(0,1fr)]",
};

const carouselTrackOrientationClasses = {
    horizontal: "snap-x snap-mandatory flex-row overflow-x-auto overflow-y-hidden",
    vertical: "snap-y snap-mandatory flex-col overflow-x-hidden overflow-y-auto",
} as const;

const carouselTrackClasses = {
    base: "col-start-1 row-start-1 flex scrollbar-none overscroll-contain rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    variants: { orientation: carouselTrackOrientationClasses },
};

const carouselSlideClasses = {
    base: "min-h-0 min-w-0 shrink-0 snap-start scroll-m-0",
};

const carouselArrowPlaceClasses = {
    start: "self-center justify-self-start",
    end: "self-center justify-self-end",
    top: "self-start justify-self-center",
    bottom: "self-end justify-self-center",
    corner: "self-end justify-self-end",
} as const;

const carouselArrowClasses = {
    base: "z-10 col-start-1 row-start-1 m-2 size-9 min-h-0 rounded-full bg-background px-0",
    variants: { place: carouselArrowPlaceClasses },
};

const carouselDotClasses = {
    base: "grid size-6 cursor-pointer place-content-center rounded-full before:size-2.5 before:rounded-full before:border before:border-muted-foreground before:transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-current:before:bg-muted-foreground forced-colors:aria-current:before:bg-[Highlight]",
};

const carouselThumbnailClasses = {
    base: "size-16 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-current:border-primary forced-colors:border-[Canvas] forced-colors:aria-current:border-[Highlight]",
};

/** The Props of the Carousel: the source of their values and defaults. */
export const carouselProps = {
    label: { type: "text", required: true },
    orientation: {
        type: "enum",
        values: Object.keys(
            carouselTrackOrientationClasses,
        ) as CarouselOrientationType[],
        default: "horizontal",
    },
    loop: { type: "boolean", default: false },
    perView: { type: "number", default: 1, min: 1 },
    autoPlay: { type: "number", min: 1000 },
} as const;

/**
 * The Carousel: slides in a row that scrolls, one or a few of them in view.
 */
export const carouselDefinition: ComponentDefinitionType<typeof carouselProps> =
    /* @__PURE__ */ defineComponent({
        name: "Carousel",
        description: "Shows slides one after another.",
        pattern: "static",
        parts: {
            root: { element: "section", nameRequired: true },
            slide: { element: "div", role: "group" },
            button: { element: "button" },
        },
        children: "any",
        props: carouselProps,
        classes: carouselClasses,
    });

/**
 * Gives the classes of a Carousel.
 *
 * @example
 * carouselClassName();
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselClassName(): string {
    return classNameOf(carouselClasses);
}

/**
 * Gives the classes of the row of slides, which is the browser's own
 * scrolling.
 *
 * @example
 * carouselTrackClassName("horizontal");
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselTrackClassName(
    orientation: CarouselOrientationType,
): string {
    return classNameOf(carouselTrackClasses, { orientation });
}

/**
 * Gives the classes of one slide.
 *
 * @example
 * carouselSlideClassName();
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselSlideClassName(): string {
    return classNameOf(carouselSlideClasses);
}

/**
 * Gives the classes the button to another slide adds to those of a Button.
 *
 * @example
 * carouselArrowClassName("start");
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselArrowClassName(place: CarouselArrowPlaceType): string {
    return classNameOf(carouselArrowClasses, { place });
}

/**
 * Gives the classes of the dot of a slide.
 *
 * @example
 * carouselDotClassName();
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselDotClassName(): string {
    return classNameOf(carouselDotClasses);
}

/**
 * Gives the classes of the small picture of a slide.
 *
 * @example
 * carouselThumbnailClassName();
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselThumbnailClassName(): string {
    return classNameOf(carouselThumbnailClasses);
}

/** The name of a Part inside a Carousel that has classes of its own. */
export type CarouselPartType = keyof typeof partClasses;

const partClasses = {
    dots: "flex flex-wrap justify-center pt-3",
    thumbnailsBox: "min-w-0 pt-2",
    thumbnails: "flex scrollbar-none gap-2 p-1",
} as const;

/**
 * Gives the classes of one Part inside a Carousel.
 *
 * @example
 * carouselPartClassName("dots");
 * @see {@link carouselDefinition} The Definition of the Carousel.
 */
export function carouselPartClassName(part: CarouselPartType): string {
    return partClasses[part];
}
