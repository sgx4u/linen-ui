/**
 * The module of the Carousel: its Parts, arranged from a few Props. A Carousel
 * Node in a Page document renders through it.
 */

import {
    Children,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from "react";
import { carouselProps } from "../../../elements/carousel/core/carousel-definition.js";
import { lastPlace } from "../../../elements/carousel/react/carousel-context.js";
import {
    CarouselArrows,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselPlay,
    Carousel,
    type CarouselContentPropsType,
    type CarouselItemPropsType,
    type CarouselPlayPropsType,
    type CarouselPropsType,
} from "../../../elements/carousel/react/carousel.js";

/** The Props of a `CarouselModule`: those of a `Carousel`, and its Parts. */
export type CarouselModulePropsType = Omit<
    CarouselPropsType,
    "count" | "children"
> & {
    /** The slides, in order: each child is one. */
    readonly children?: ReactNode;
    /** Props for the `CarouselContent`. */
    readonly contentProps?: CarouselContentPropsType | undefined;
    /** Props for each `CarouselItem`. */
    readonly itemProps?: CarouselItemPropsType | undefined;
    /** Props for the `CarouselPlay`, such as its `labels`. */
    readonly playProps?: CarouselPlayPropsType | undefined;
    /**
     * What moves the slides, such as `CarouselThumbnails`, or `null` for
     * nothing. Left out, they are the arrows and the dots, when there is more
     * than one place to stop at.
     */
    readonly controls?: ReactNode;
};

/**
 * Renders slides in a row that scrolls, and stops at the start of one.
 *
 * It scrolls by touch, by the wheel, by dragging with the mouse, and by the arrow
 * keys while the row has focus.
 *
 * @example
 * <CarouselModule label="Rooms">
 *     <Image src="/hall.jpg" alt="The hall" />
 *     <Image src="/kitchen.jpg" alt="The kitchen" />
 * </CarouselModule>
 * @see {@link Carousel} Composes the Parts by hand.
 * @see CarouselThumbnails, for a small picture of each slide.
 */
export function CarouselModule({
    children,
    perView = carouselProps.perView.default,
    controls,
    contentProps,
    itemProps,
    playProps,
    ...root
}: CarouselModulePropsType): ReactElement {
    const slides = Children.toArray(children);

    return (
        <Carousel {...root} count={slides.length} perView={perView}>
            <CarouselContent {...contentProps}>
                {slides.map((slide, position) => (
                    // By its own key a slide stays when one before it leaves.
                    <CarouselItem
                        key={isValidElement(slide) ? slide.key : position}
                        {...itemProps}
                    >
                        {slide}
                    </CarouselItem>
                ))}
            </CarouselContent>
            {controls === undefined && lastPlace(slides.length, perView) > 0 ? (
                <>
                    <CarouselArrows />
                    <CarouselDots />
                </>
            ) : (
                controls
            )}
            <CarouselPlay {...playProps} />
        </Carousel>
    );
}
