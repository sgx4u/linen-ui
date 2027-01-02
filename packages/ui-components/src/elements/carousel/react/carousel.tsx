/**
 * The Parts of the styled Carousel: the root, the row of slides, and what moves
 * them. The row is the browser's own scrolling, so touch, the wheel and the arrow
 * keys need no code here.
 */

import {
    Children,
    createContext,
    isValidElement,
    useContext,
    useEffect,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Pause,
    Play,
} from "lucide-react";
import { cn, isRtl } from "linen-ui";
import { dragScroll } from "../core/drag-scroll.js";
import { restingStart, startRowAt } from "../core/loop-slides.js";
import {
    carouselArrowClassName,
    carouselClassName,
    carouselDotClassName,
    carouselPartClassName,
    carouselProps,
    carouselSlideClassName,
    carouselThumbnailClassName,
    carouselTrackClassName,
} from "../core/carousel-definition.js";
import type { CarouselOrientationType } from "../core/carousel-definition.js";
import { isDrawn, useValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    FocusableButtonType,
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { ScrollArea } from "../../scroll-area/react/scroll-area.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import {
    CarouselContext,
    lastPlace,
    useCarousel,
    type CarouselWayType,
} from "./carousel-context.js";

/** The Props of a `Carousel`, and every other one of a `section`. */
export type CarouselPropsType = ComponentPropsWithRef<"section"> & {
    /** The accessible name: what the slides are. */
    readonly label: string;
    /** How many slides the `CarouselContent` holds. */
    readonly count: number;
    /**
     * The way the slides go. A vertical one needs a height, from `className`.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: CarouselOrientationType | undefined;
    /**
     * Whether the first slide follows the last one, so the row goes on the same
     * way without an end. Each slide then has a dot, also with more in view.
     * @defaultValue `false`
     */
    readonly loop?: boolean | undefined;
    /**
     * How many slides are in view. `1.2` shows the edge of the next one.
     * @defaultValue `1`
     */
    readonly perView?: number | undefined;
    /**
     * The space between two slides, in pixels.
     * @defaultValue `16`
     */
    readonly gap?: number | undefined;
    /**
     * Goes to the next slide by itself after this many milliseconds. It waits
     * while the pointer or the focus is inside, and does not run for a user who
     * asks for less motion. Give it a `CarouselPlay`, which pauses it.
     */
    readonly autoPlay?: number | undefined;
    /** The index of the current slide. Giving it controls the Carousel. */
    readonly index?: number | undefined;
    /**
     * The index of the slide to start with.
     * @defaultValue `0`
     */
    readonly defaultIndex?: number | undefined;
    /** Runs with the index of the slide that comes to rest first in the row. */
    readonly onIndexChange?: ((index: number) => void) | undefined;
};

/** The Props of a `CarouselContent`: those of a `div`. */
export type CarouselContentPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `CarouselItem`: those of a `div`. */
export type CarouselItemPropsType = ComponentPropsWithRef<"div">;

/** The Props of `CarouselPrevious` and `CarouselNext`: those of a Button. */
export type CarouselButtonPropsType = Omit<
    ButtonPropsType,
    "variant" | "focusableWhenDisabled"
> &
    OutlineButtonType &
    FocusableButtonType;

/** The Props of `CarouselArrows`. */
export type CarouselArrowsPropsType = {
    /**
     * The names of the two buttons.
     * @defaultValue `{ previous: "Previous slide", next: "Next slide" }`
     */
    readonly labels?: Readonly<Record<"previous" | "next", string>> | undefined;
};

/** The Props of `CarouselDots`, and every other one of a `div`. */
export type CarouselDotsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * Gives the name of a dot from the number of its slide.
     * @defaultValue `(slide) => "Go to slide " + slide`
     */
    readonly dotLabel?: ((slide: number) => string) | undefined;
};

/** The Props of `CarouselThumbnails`. */
export type CarouselThumbnailsPropsType = Omit<
    CarouselDotsPropsType,
    "role" | "aria-label"
> & {
    /** What each button shows, one for each slide. */
    readonly thumbnails: readonly ReactNode[];
    /**
     * The accessible name of the row, which scrolls.
     * @defaultValue `"Thumbnails"`
     */
    readonly label?: string | undefined;
};

/** The Props of a `CarouselPlay`: those of a Button. */
export type CarouselPlayPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    OutlineButtonType &
    SmallButtonType & {
        /**
         * The names of the button.
         * @defaultValue `{ pause: "Pause", play: "Play" }`
         */
        readonly labels?:
            Readonly<Record<"pause" | "play", string>> | undefined;
    };

/** The words of the arrows in English. */
const english = { previous: "Previous slide", next: "Next slide" };

/** The place of a slide in the row, which `CarouselContent` gives each child. */
const SlideContext = createContext<number | null>(null);

/** Gives the name of a dot in English. */
function goToSlide(slide: number): string {
    return `Go to slide ${slide}`;
}

/** Gives how far each slide is from the start of the row, in pixels. */
function distances(
    track: HTMLElement,
    orientation: CarouselOrientationType,
): readonly number[] {
    const box = track.getBoundingClientRect();
    const rtl = isRtl(track);

    return Array.from(track.children, (slide) => {
        const place = slide.getBoundingClientRect();
        if (orientation === "vertical") return place.top - box.top;

        return rtl ? place.right - box.right : place.left - box.left;
    });
}

/** Gives how far the row is scrolled and how far it can be, in pixels. */
function scrolled(
    track: HTMLElement,
    orientation: CarouselOrientationType,
): { readonly at: number; readonly most: number } {
    return orientation === "vertical"
        ? {
              at: track.scrollTop,
              most: track.scrollHeight - track.clientHeight,
          }
        : {
              // It is negative in a row that reads right to left.
              at: Math.abs(track.scrollLeft),
              most: track.scrollWidth - track.clientWidth,
          };
}

/** Gives the index of the first slide that the end of the row shows in full. */
function lastStop(
    track: HTMLElement,
    orientation: CarouselOrientationType,
): number {
    const { most } = scrolled(track, orientation);
    // The place in the layout, which a layer that grows as it opens does not scale.
    const places = (Array.from(track.children) as HTMLElement[]).map((slide) =>
        orientation === "vertical" ? slide.offsetTop : slide.offsetLeft,
    );
    const first = places[0] ?? 0;
    // A slide is at the same distance from the first one wherever the row is. A
    // row that goes round only needs to know whether it can scroll at all. These
    // are whole pixels, so two of them can be off by one each.
    const stop = places.findIndex(
        (place) => Math.abs(place - first) >= most - 2,
    );

    return stop === -1 ? places.length - 1 : stop;
}

/**
 * Makes the row ready to go to a slide round its end: the slide comes to stand on
 * the side the row goes to. A row that has it there already stays as it is.
 */
function makeWay(input: {
    /** The row of slides. */
    readonly track: HTMLElement;
    /** The way the slides go. */
    readonly orientation: CarouselOrientationType;
    /** The index of the slide to go to. */
    readonly index: number;
    /** The way to go, or `null` for the way the slide already is. */
    readonly way: CarouselWayType | null;
}): void {
    const { track, orientation, index, way } = input;
    const rtl = orientation === "horizontal" && isRtl(track);
    /** Whether the row can go to the slide the way it is asked to. */
    const ready = (): boolean => {
        const away = distances(track, orientation)[index] ?? 0;
        const distance = rtl ? -away : away;
        if (way === "previous") return distance < 0;

        const { at, most } = scrolled(track, orientation);

        return distance <= most - at + 1 && (way === null || distance > 0);
    };
    if (ready()) return;

    const current = nearest(distances(track, orientation));
    if (way !== "previous") startRowAt(track, current, current);
    // A slide that is still out of reach comes first in the row.
    if (!ready()) startRowAt(track, index, current);
}

/** Gives the index of the slide nearest to the start of the row. */
function nearest(away: readonly number[]): number {
    const lengths = away.map(Math.abs);

    return lengths.indexOf(Math.min(...lengths));
}

/** Whether the user asks for less motion. */
function lessMotion(): boolean {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Holds which slide is current, and the autoplay. Your handlers of the pointer
 * and the focus run as well as those that make the autoplay wait.
 *
 * @example
 * <Carousel label="Rooms" count={2} autoPlay={5000}>
 *     <CarouselContent>
 *         <CarouselItem>Hall</CarouselItem>
 *         <CarouselItem>Kitchen</CarouselItem>
 *     </CarouselContent>
 *     <CarouselPrevious />
 *     <CarouselNext />
 *     <CarouselDots />
 *     <CarouselPlay />
 * </Carousel>
 * @see CarouselModule, the whole of it from a few Props.
 * @see {@link CarouselThumbnails} Shows a small picture of each slide, in place of the dots.
 */
export function Carousel({
    label,
    count,
    orientation = carouselProps.orientation.default,
    loop = carouselProps.loop.default,
    perView = carouselProps.perView.default,
    gap = 16,
    autoPlay,
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    className,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
}: CarouselPropsType): ReactElement {
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    useEffect(() => {
        /** Lets the autoplay go on. */
        const leave = (): void => {
            setFocused(false);
        };
        // React gives no `onBlur` when what has the focus is removed, and what a
        // slide opens in a Portal is not inside the section. The `onBlur` below is
        // for a shadow root, where the document hears no move of the focus.
        document.addEventListener("focusout", leave);

        return () => {
            document.removeEventListener("focusout", leave);
        };
    }, []);
    const [index, setIndex] = useValue({
        value: indexProp,
        defaultValue: defaultIndex,
        onChange: onIndexChange,
    });
    const [measured, setLast] = useState<number>();
    // Until the row is measured again, fewer slides have a last place too.
    const place =
        measured === undefined
            ? lastPlace(count, perView)
            : Math.min(measured, lastPlace(count, 1));
    // A row that goes round can start with every slide, unless all are in view.
    const last = loop && place > 0 ? count - 1 : place;
    const wayRef = useRef<CarouselWayType>(null);
    const playing = autoPlay !== undefined && !paused && !hovered && !focused;

    /** Goes one slide on, or back, and round the end. */
    const step = (way: CarouselWayType): void => {
        // A row with no slides yet keeps the index it starts with.
        if (last < 0) return;

        wayRef.current = way;
        if (way === "next") setIndex(index >= last ? 0 : index + 1);
        else setIndex(index <= 0 ? last : index - 1);
    };
    // The timer goes on from the slide of the latest render.
    const latestStep = useRef(step);
    useLayoutEffect(() => {
        latestStep.current = step;
    });
    useEffect(() => {
        if (!playing) return undefined;

        const interval = setInterval(() => {
            if (!lessMotion()) latestStep.current("next");
        }, autoPlay);

        return () => {
            clearInterval(interval);
        };
    }, [autoPlay, index, playing]);

    return (
        <CarouselContext
            value={{
                label,
                orientation,
                loop,
                index,
                last,
                setLast,
                goTo: (slide) => {
                    wayRef.current = null;
                    setIndex(slide);
                },
                step,
                wayRef,
                count,
                perView,
                gap,
                autoPlay: autoPlay !== undefined,
                playing,
                paused,
                setPaused,
            }}
        >
            <section
                data-slot="carousel"
                data-state={
                    autoPlay === undefined
                        ? undefined
                        : playing
                          ? "playing"
                          : "paused"
                }
                aria-label={label}
                aria-roledescription="carousel"
                {...props}
                className={cn(carouselClassName(), className)}
                onPointerEnter={(event) => {
                    onPointerEnter?.(event);
                    setHovered(true);
                }}
                onPointerLeave={(event) => {
                    onPointerLeave?.(event);
                    setHovered(false);
                }}
                onFocus={(event) => {
                    onFocus?.(event);
                    setFocused(true);
                }}
                onBlur={(event) => {
                    onBlur?.(event);
                    setFocused(false);
                }}
            />
        </CarouselContext>
    );
}

/**
 * Renders the row of slides, which scrolls by touch, by the wheel, by dragging
 * with the mouse, and by the arrow keys while it has focus.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselContent>
 *     <CarouselItem>Hall</CarouselItem>
 * </CarouselContent>
 * @see {@link CarouselItem}
 */
export function CarouselContent({
    className,
    style,
    onScroll,
    children,
    ref,
    ...props
}: CarouselContentPropsType): ReactElement {
    const {
        label,
        orientation,
        index,
        last,
        setLast,
        goTo,
        gap,
        count,
        perView,
        loop,
        wayRef,
        playing,
    } = useCarousel("CarouselContent");
    const loops = loop && last > 0;
    const [first] = useState(index);
    const [moved, setMoved] = useState(false);
    if (index !== first && !moved) setMoved(true);
    const track = useRef<HTMLDivElement>(null);
    // What waits for the row to rest: a timer, and then a frame.
    const waiting = useRef({ timer: 0, frame: 0 });
    /** Whether the row was sent to a slide and has not come to rest since. */
    const gliding = useRef(false);
    // Counts the slides taken by a scroll. A parent that keeps its own index does
    // not change it, and the row goes back to that slide all the same.
    const [asked, setAsked] = useState(0);
    useImperativeHandle(ref, () => track.current as HTMLDivElement, []);

    /** Stops waiting for the row to rest. */
    const stopWaiting = (): void => {
        clearTimeout(waiting.current.timer);
        cancelAnimationFrame(waiting.current.frame);
    };
    /** Gives the slide the row is at. The last ones may not reach its start. */
    const slideAt = (row: HTMLElement): number => {
        const { at, most } = scrolled(row, orientation);

        return !loops && at >= most - 1
            ? last
            : nearest(distances(row, orientation));
    };
    /** Scrolls the row to the slide. */
    const show = (behavior: ScrollBehavior): void => {
        const row = track.current as HTMLDivElement;
        const way = wayRef.current;
        wayRef.current = null;
        if (loops && nearest(distances(row, orientation)) !== index) {
            makeWay({ track: row, orientation, index, way });
        }
        const distance = distances(row, orientation)[index];
        if (distance === undefined) return;
        // A row that glides away from the slide is still at it at first.
        if (slideAt(row) === index && !gliding.current) return;

        // The row moves on, so where the glide before ends does not matter.
        stopWaiting();
        gliding.current = true;
        row.scrollBy({
            [orientation === "vertical" ? "top" : "left"]: distance,
            behavior: lessMotion() ? "instant" : behavior,
        });
    };

    /** Puts hidden slides on both sides of the one the row rests on. */
    const settle = (slide: number): void => {
        startRowAt(
            track.current as HTMLDivElement,
            loops ? restingStart({ index: slide, count, perView }) : 0,
            slide,
        );
    };
    // An effect runs the functions of the latest render.
    const latest = useRef({
        index,
        goTo,
        show,
        settle,
        slideAt,
        stopWaiting,
    });
    useLayoutEffect(() => {
        latest.current = {
            index,
            goTo,
            show,
            settle,
            slideAt,
            stopWaiting,
        };
    });
    /** Whether the row had a size. One that is not drawn cannot scroll. */
    const drawn = useRef(true);

    useEffect(() => {
        latest.current.settle(latest.current.index);
    }, [count, loops, perView]);
    useEffect(() => {
        const row = track.current as HTMLDivElement;
        const watch = new ResizeObserver(() => {
            const wasDrawn = drawn.current;
            drawn.current = row.offsetWidth > 0;
            if (!drawn.current) return;

            setLast(lastStop(row, orientation));
            if (wasDrawn) return;

            // The index may have changed while the row could not scroll.
            latest.current.settle(latest.current.index);
            latest.current.show("instant");
        });
        /** Watches the slides there are. One that is watched stays so. */
        const look = (): void => {
            for (const box of [row, ...row.children]) watch.observe(box);
        };
        look();
        // Slides can come without a render of the row.
        const changes = new MutationObserver(look);
        changes.observe(row, { childList: true });

        return () => {
            changes.disconnect();
            watch.disconnect();
        };
    }, [orientation, setLast]);
    const lastBefore = useRef(last);
    useEffect(() => {
        const isLess = last < lastBefore.current;
        lastBefore.current = last;
        // A row with no slides yet keeps the index it starts with.
        if (isLess && last >= 0 && latest.current.index > last) {
            latest.current.goTo(last);
        }
    }, [last]);
    useEffect(() => {
        // The observer may not tell of a row that starts with no size.
        drawn.current = (track.current as HTMLDivElement).offsetWidth > 0;

        return dragScroll(track.current as HTMLDivElement);
    }, []);
    useEffect(() => {
        // A row that turns the other way starts at its first slide.
        latest.current.show("instant");
    }, [orientation]);
    useEffect(() => {
        latest.current.show("smooth");
    }, [asked, index]);
    useEffect(
        () => () => {
            latest.current.stopWaiting();
        },
        [],
    );

    return (
        <>
            <div
                data-slot="carousel-content"
                role="group"
                aria-label={label}
                // A row that scrolls must be reachable by the keyboard.
                tabIndex={0}
                {...props}
                ref={track}
                className={cn(carouselTrackClassName(orientation), className)}
                style={{ gap, ...style }}
                onScroll={(event) => {
                    onScroll?.(event);
                    const row = event.currentTarget;
                    stopWaiting();
                    /** Waits for a moment without a scroll. */
                    const wait = (): void => {
                        waiting.current.timer = window.setTimeout(() => {
                            // A busy page tells of a scroll late, but before the
                            // next frame.
                            waiting.current.frame = requestAnimationFrame(rest);
                        }, 120);
                    };
                    /** Takes the slide the row rests on. */
                    const rest = (): void => {
                        // Hidden meanwhile, it rests nowhere.
                        if (row.offsetWidth === 0) return;

                        // The mouse still holds it.
                        if (row.style.scrollSnapType === "none") {
                            wait();

                            return;
                        }
                        gliding.current = false;
                        // The slides may have changed since the scroll.
                        const now = latest.current;
                        const slide = now.slideAt(row);
                        if (slide !== now.index) {
                            now.goTo(slide);
                            setAsked((count) => count + 1);
                        }
                        if (loops) now.settle(slide);
                    };
                    wait();
                }}
            >
                {Children.toArray(children).map((child, position) => (
                    // By its own key a slide stays when one before it leaves.
                    <SlideContext
                        key={isValidElement(child) ? child.key : position}
                        value={position}
                    >
                        {child}
                    </SlideContext>
                ))}
            </div>
            {/* The slides do not change as the row moves, so nothing else would
            tell a screen reader. A row that moves by itself says nothing. */}
            <VisuallyHidden role="status">
                {moved && !playing ? `${index + 1} / ${count}` : ""}
            </VisuallyHidden>
        </>
    );
}

/**
 * Renders one slide, named by its place, such as `1 / 3`.
 *
 * @throws {Error} When it is not inside a `Carousel`, or not a direct child
 * of its `CarouselContent`.
 * @example
 * <CarouselItem className="p-4">Hall</CarouselItem>
 * @see {@link CarouselContent}
 */
export function CarouselItem({
    className,
    style,
    ...props
}: CarouselItemPropsType): ReactElement {
    const { index, count, perView, gap } = useCarousel("CarouselItem");
    const position = useContext(SlideContext);
    if (position === null) {
        throw new Error("CarouselItem must be inside a CarouselContent.");
    }

    return (
        <div
            data-slot="carousel-item"
            data-current={position === index || undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} / ${count}`}
            {...props}
            className={cn(carouselSlideClassName(), className)}
            style={{
                flexBasis: `calc((100% - ${gap * (Math.ceil(perView) - 1)}px) / ${perView})`,
                ...style,
            }}
        />
    );
}

/**
 * Renders the button to the slide before. At the first slide it is disabled,
 * unless the Carousel loops. Its own `onClick` runs first. Words of its own name
 * it, and an icon alone is named Previous slide.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselPrevious />
 * @see {@link CarouselNext}
 */
export function CarouselPrevious({
    className,
    disabled = false,
    onClick,
    children,
    label,
    ...props
}: CarouselButtonPropsType): ReactElement {
    const { orientation, loop, index, step } = useCarousel("CarouselPrevious");
    const vertical = orientation === "vertical";
    const Back = vertical ? ChevronUp : ChevronLeft;
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="carousel-previous"
            variant="outline"
            focusableWhenDisabled
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, english.previous, label)
            }
            disabled={disabled || (!loop && index <= 0)}
            className={cn(
                carouselArrowClassName(vertical ? "top" : "start"),
                className,
            )}
            onClick={(event) => {
                const done = onClick?.(event);
                step("previous");

                return done;
            }}
        >
            {hasWords ? (
                words
            ) : (
                <Back
                    className={vertical ? "size-4" : "size-4 rtl:rotate-180"}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders the button to the slide after. At the last place it is disabled, unless
 * the Carousel loops. Its own `onClick` runs first. Words of its own name it, and
 * an icon alone is named Next slide.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselNext />
 * @see {@link CarouselPrevious}
 */
export function CarouselNext({
    className,
    disabled = false,
    onClick,
    children,
    label,
    ...props
}: CarouselButtonPropsType): ReactElement {
    const { orientation, loop, index, last, step } =
        useCarousel("CarouselNext");
    const vertical = orientation === "vertical";
    const Forward = vertical ? ChevronDown : ChevronRight;
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="carousel-next"
            variant="outline"
            focusableWhenDisabled
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, english.next, label)
            }
            disabled={disabled || (!loop && index >= last)}
            className={cn(
                carouselArrowClassName(vertical ? "bottom" : "end"),
                className,
            )}
            onClick={(event) => {
                const done = onClick?.(event);
                step("next");

                return done;
            }}
        >
            {hasWords ? (
                words
            ) : (
                <Forward
                    className={vertical ? "size-4" : "size-4 rtl:rotate-180"}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders both buttons, `CarouselPrevious` and `CarouselNext`.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselArrows />
 * @see CarouselModule
 */
export function CarouselArrows({
    labels = english,
}: CarouselArrowsPropsType): ReactElement {
    return (
        <>
            <CarouselPrevious aria-label={labels.previous} />
            <CarouselNext aria-label={labels.next} />
        </>
    );
}

/**
 * Renders a dot for each slide the row can stop at.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselDots dotLabel={(slide) => `Room ${slide}`} />
 * @see CarouselModule
 */
export function CarouselDots({
    dotLabel = goToSlide,
    className,
    ...props
}: CarouselDotsPropsType): ReactElement {
    const { index, last, goTo } = useCarousel("CarouselDots");

    return (
        <div
            data-slot="carousel-dots"
            {...props}
            className={cn(carouselPartClassName("dots"), className)}
        >
            {Array.from({ length: last + 1 }, (_, slide) => (
                <button
                    data-slot="carousel-dot"
                    key={slide}
                    type="button"
                    aria-label={dotLabel(slide + 1)}
                    aria-current={slide === index}
                    className={carouselDotClassName()}
                    onClick={() => {
                        goTo(slide);
                    }}
                />
            ))}
        </div>
    );
}

/**
 * Renders a button with a small picture for each slide, in a row that scrolls. It has
 * no scrollbar: an edge that hides some of them fades. A click of the mouse on it
 * scrolls toward it, and a finger goes through it.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselThumbnails
 *     thumbnails={rooms.map((room) => <img src={room.small} alt="" />)}
 * />
 * @see CarouselModule
 */
export function CarouselThumbnails({
    thumbnails,
    label = "Thumbnails",
    dotLabel = goToSlide,
    className,
    ...props
}: CarouselThumbnailsPropsType): ReactElement {
    const { index, last, goTo } = useCarousel("CarouselThumbnails");
    const current = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const button = current.current;
        const row = button?.parentElement;
        if (!button || !row) return;

        // Not `scrollIntoView`, which would scroll the page to an autoplay.
        const thumbnail = button.getBoundingClientRect();
        const box = row.getBoundingClientRect();
        row.scrollBy({
            left:
                thumbnail.left + thumbnail.width / 2 - box.left - box.width / 2,
            behavior: lessMotion() ? "instant" : "smooth",
        });
    }, [index]);

    return (
        <div className={carouselPartClassName("thumbnailsBox")}>
            <ScrollArea
                data-slot="carousel-thumbnails"
                orientation="horizontal"
                hints
                // The buttons take the focus, and bring themselves into view.
                tabIndex={-1}
                {...props}
                label={label}
                className={cn(carouselPartClassName("thumbnails"), className)}
            >
                {thumbnails.map((thumbnail, slide) => (
                    <button
                        data-slot="carousel-thumbnail"
                        // The pictures have no id of their own.
                        key={slide}
                        ref={slide === index ? current : undefined}
                        type="button"
                        aria-label={dotLabel(slide + 1)}
                        aria-current={slide === index}
                        className={carouselThumbnailClassName()}
                        onClick={() => {
                            goTo(Math.min(slide, last));
                        }}
                    >
                        {thumbnail}
                    </button>
                ))}
            </ScrollArea>
        </div>
    );
}

/**
 * Renders the button that pauses the autoplay and lets it go on. It is not drawn
 * without `autoPlay`. Its own `onClick` runs first. Words of its own name it, and
 * an icon alone is named by `labels`.
 *
 * @throws {Error} When it is not inside a `Carousel`.
 * @example
 * <CarouselPlay />
 * @see {@link Carousel}
 */
export function CarouselPlay({
    labels = { pause: "Pause", play: "Play" },
    className,
    onClick,
    children,
    label,
    ...props
}: CarouselPlayPropsType): ReactElement | null {
    const { autoPlay, paused, setPaused } = useCarousel("CarouselPlay");
    if (!autoPlay) return null;

    const Picture = paused ? Play : Pause;
    const name = paused ? labels.play : labels.pause;
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="carousel-play"
            data-state={paused ? "paused" : "playing"}
            size="sm"
            variant="outline"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name, label)}
            className={cn(carouselArrowClassName("corner"), className)}
            onClick={(event) => {
                const done = onClick?.(event);
                setPaused(!paused);

                return done;
            }}
        >
            {hasWords ? (
                words
            ) : (
                <Picture className="size-4" aria-hidden="true" />
            )}
        </Button>
    );
}
