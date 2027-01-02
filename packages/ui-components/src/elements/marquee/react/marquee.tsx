/** The styled Marquee: rounds of the same content that follow each other. */

import {
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn, isRtl } from "linen-ui";
import {
    marqueeClassName,
    marqueeProps,
    marqueeTrackClassName,
    type MarqueeGapType,
    type MarqueeOrientationType,
} from "../core/marquee-definition.js";

/** The Props of a Marquee: its own, and every one of a `div`. */
export type MarqueePropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The accessible name of the content.
     * @defaultValue `"Moving content"`
     */
    readonly label?: string | undefined;
    /**
     * The way it moves: `horizontal`, or `vertical` in a box with a height. A
     * column with no height is as high as its content.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: MarqueeOrientationType | undefined;
    /**
     * The space between two things: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly gap?: MarqueeGapType | undefined;
    /**
     * How far it moves in a second, in pixels. It stands still at 0.
     * @defaultValue `40`
     */
    readonly speed?: number | undefined;
    /**
     * Whether it moves towards the end of a row, or down in a column.
     * @defaultValue `false`
     */
    readonly reverse?: boolean | undefined;
    /**
     * Whether the content fades at the ends of the box.
     * @defaultValue `true`
     */
    readonly fade?: boolean | undefined;
    /**
     * Whether it stands still, such as by a Button beside it.
     * @defaultValue `false`
     */
    readonly paused?: boolean | undefined;
};

/**
 * Renders content that keeps moving, such as logos or quotes, over and over.
 *
 * It rests while the pointer or the focus is on something in it, and out of view.
 * The box takes focus too, and there the space bar stops it and lets it go on. A
 * screen reader and the keys get the content once, and a press works on all of it.
 * What the keys go to comes into view, also when it had left the box. A new speed
 * or way goes on from where the content is.
 * For a reader who asks for less motion it stands still, and the box scrolls.
 *
 * @example
 * <Marquee label="Built with">{logos}</Marquee>
 * <Marquee orientation="vertical" speed={20} className="h-80">{quotes}</Marquee>
 */
export function Marquee({
    label = marqueeProps.label.default,
    orientation = marqueeProps.orientation.default,
    gap = marqueeProps.gap.default,
    speed = marqueeProps.speed.default,
    reverse = marqueeProps.reverse.default,
    fade = marqueeProps.fade.default,
    paused = marqueeProps.paused.default,
    className,
    children,
    onKeyDown,
    ref,
    ...props
}: MarqueePropsType): ReactElement {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current as HTMLDivElement, []);
    const isRow = orientation === "horizontal";
    /** How many rounds follow the first, once that is measured. */
    const [copies, setCopies] = useState<number>();
    const following = useRef<HTMLDivElement>(null);
    /** Whether the space bar stopped it. */
    const [stopped, setStopped] = useState(false);
    const rests = paused || stopped;
    /** What the running effect asks, so that a stop does not start it over. */
    const resting = useRef(rests);
    const onRest = useRef<() => void>(undefined);
    /** What is on it, also while the effect starts over for a new size. */
    const held = useRef({ pointer: false, focus: false });
    /** How much of a round has left the box, from 0 to 1, for that start too. */
    const passed = useRef(0);

    useEffect(() => {
        const element = box.current as HTMLDivElement;
        const mover = element.firstElementChild as HTMLElement;
        const track = mover.firstElementChild as HTMLElement;
        const controller = new AbortController();
        const { signal } = controller;
        const calm = matchMedia("(prefers-reduced-motion: reduce)");
        let run: Animation | undefined;
        let isSeen = false;

        /** Lets the rounds move, or stand still. */
        const update = (): void => {
            if (
                speed === 0 ||
                resting.current ||
                held.current.pointer ||
                held.current.focus ||
                !isSeen
            ) {
                run?.pause();
            } else run?.play();
        };

        /** Ends the motion, and keeps where it was. */
        const stop = (): void => {
            const progress = run?.effect?.getComputedTiming().progress;
            if (typeof progress === "number") {
                passed.current = reverse ? 1 - progress : progress;
            }
            run?.cancel();
            run = undefined;
        };

        /** Moves the rounds by one of them and its gap, again and again. */
        const start = (): void => {
            // To a part of a pixel, or the content would jump as a round ends.
            const styles = getComputedStyle(track);
            const size = Number.parseFloat(
                isRow ? styles.width : styles.height,
            );
            // With no gap it is the word `normal`.
            const space = Number.parseFloat(styles.columnGap) || 0;
            const room = isRow ? element.clientWidth : element.clientHeight;
            stop();
            // While it is not drawn, its size is the word `auto`.
            if (!size) return;

            // One round leaves while the others fill the box.
            setCopies(calm.matches ? 0 : Math.ceil(room / size));
            if (calm.matches) return;

            const distance = size + space;
            const way = isRow && isRtl(element) ? distance : -distance;
            const end = isRow ? `${way}px 0` : `0 ${way}px`;
            // With no speed it rests, and so keeps its place.
            const duration = (distance / (speed || 1)) * 1000;
            run = mover.animate(
                { translate: reverse ? [end, "0 0"] : ["0 0", end] },
                { duration, iterations: Infinity },
            );
            run.currentTime =
                (reverse ? 1 - passed.current : passed.current) * duration;
            update();
        };

        /**
         * Brings what the keys went to into view. The box cannot scroll back to
         * what has left it, so the first round goes to its start before that.
         */
        const show = (target: Element): void => {
            if (run === undefined || !target.matches(":focus-visible")) return;
            const around = element.getBoundingClientRect();
            const at = target.getBoundingClientRect();
            if (
                at.left >= around.left &&
                at.right <= around.right &&
                at.top >= around.top &&
                at.bottom <= around.bottom
            ) {
                return;
            }

            const { duration } = (run.effect as AnimationEffect).getTiming();
            // At its very end a reversed round begins again, out of the box.
            run.currentTime = reverse ? (duration as number) - 0.01 : 0;
            target.scrollIntoView({
                block: "nearest",
                inline: "nearest",
                behavior: "instant",
            });
        };

        onRest.current = update;
        const sizes = new ResizeObserver(start);
        sizes.observe(element);
        sizes.observe(track);
        // A page that turns to right to left keeps every size.
        const turns = new MutationObserver(start);
        turns.observe(element.ownerDocument, {
            attributeFilter: ["dir"],
            subtree: true,
        });
        const view = new IntersectionObserver((entries) => {
            // It always has an entry, and the last one is how it is now.
            isSeen = (entries.at(-1) as IntersectionObserverEntry)
                .isIntersecting;
            update();
        });
        view.observe(element);
        calm.addEventListener("change", start, { signal });
        for (const [name, by, holds] of [
            ["pointerenter", "pointer", true],
            ["pointerleave", "pointer", false],
            ["focusin", "focus", true],
            ["focusout", "focus", false],
        ] as const) {
            element.addEventListener(
                name,
                ({ target }) => {
                    // The box itself has the space bar.
                    if (name === "focusin" && target === element) return;

                    // The browser scrolled the box to what had the focus.
                    if (name === "focusout" && !calm.matches) {
                        element.scrollTo(0, 0);
                    }
                    held.current[by] = holds;
                    update();
                    if (name === "focusin") show(target as Element);
                },
                { signal },
            );
        }

        return () => {
            controller.abort();
            sizes.disconnect();
            turns.disconnect();
            view.disconnect();
            stop();
        };
    }, [isRow, speed, reverse]);

    useEffect(() => {
        resting.current = rests;
        onRest.current?.();
    }, [rests]);

    // The keys get the content once, and the pointer gets it in every round.
    useEffect(() => {
        const rounds = following.current as HTMLDivElement;
        /** Takes what is in these rounds out of the way of the Tab key. */
        const skip = (): void => {
            for (const one of rounds.querySelectorAll<HTMLElement>("*")) {
                if (one.tabIndex >= 0) one.tabIndex = -1;
            }
        };
        skip();
        const changes = new MutationObserver(skip);
        changes.observe(rounds, {
            attributeFilter: ["href", "tabindex"],
            childList: true,
            subtree: true,
        });

        return () => {
            changes.disconnect();
        };
    }, []);

    /** Draws the content once. */
    const roundOf = (key: number): ReactElement => (
        <div
            data-slot="marquee-track"
            key={key}
            className={marqueeTrackClassName(orientation)}
        >
            {children}
        </div>
    );

    return (
        <div
            data-slot="marquee"
            data-paused={rests || undefined}
            role="group"
            aria-label={label}
            aria-keyshortcuts="Space"
            tabIndex={0}
            {...props}
            ref={box}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || event.key !== " ") return;
                if (event.target !== event.currentTarget) return;

                // The page would scroll too.
                event.preventDefault();
                if (!event.repeat) setStopped(!stopped);
            }}
            className={cn(
                marqueeClassName({ orientation, gap, fade }),
                className,
            )}
        >
            <div
                data-slot="marquee-mover"
                className={
                    isRow ? "relative flex min-w-max" : "relative self-start"
                }
            >
                {roundOf(0)}
                {/* They hang on the end of the first round and take no room, so
                the box does not grow with them and ask for more. */}
                <div
                    ref={following}
                    data-slot="marquee-copies"
                    className={cn(
                        "absolute flex gap-(--marquee-gap)",
                        isRow
                            ? "inset-y-0 start-full ms-(--marquee-gap)"
                            : "inset-x-0 top-full mt-(--marquee-gap) flex-col",
                    )}
                    aria-hidden="true"
                    // Until the page runs, the Tab key would stop in it.
                    inert={copies === undefined}
                    onMouseDown={(event) => {
                        // A press works, and the focus stays out of what a screen
                        // reader does not get.
                        event.preventDefault();
                    }}
                >
                    {Array.from({ length: copies ?? 1 }, (_, index) =>
                        roundOf(index),
                    )}
                </div>
            </div>
        </div>
    );
}
