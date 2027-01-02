/** The Reveal: a `div` whose content comes in as it is scrolled into view. */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { isRtl } from "linen-ui";
import {
    revealFrames,
    revealProps,
    type RevealEffectType,
} from "../core/reveal-definition.js";

/**
 * How far a box is out of view before it goes back. In a constant, because the
 * types of TypeScript 5 do not have `scrollMargin`.
 */
const wellOutOfView = { rootMargin: "64px", scrollMargin: "64px" };

/** The Props of a Reveal: its own, and every one of a `div`. */
export type RevealPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How the content comes in: `fade` alone, or with a move `up`, `down`, from
     * the `start` or the `end`, a `zoom`, or a `blur` that clears.
     * @defaultValue `"up"`
     */
    readonly effect?: RevealEffectType | undefined;
    /**
     * How long it waits once it is in view, in milliseconds.
     * @defaultValue `0`
     */
    readonly delay?: number | undefined;
    /**
     * How long it takes, in milliseconds.
     * @defaultValue `600`
     */
    readonly duration?: number | undefined;
    /**
     * How long after one child the next comes in, in milliseconds. With `0` the
     * content comes in as one.
     * @defaultValue `0`
     */
    readonly stagger?: number | undefined;
    /**
     * Whether it comes in once. Otherwise it does each time it is scrolled back
     * into view.
     * @defaultValue `true`
     */
    readonly once?: boolean | undefined;
};

/** Never calls back, because a page is drawn from the server only once. */
const neverChanges = (): (() => void) => () => undefined;

/**
 * Gives the elements a child draws: itself, or those in the `div` without a box
 * that a renderer puts around a Node.
 */
function drawnBy(child: Element): readonly Element[] {
    return child.hasAttribute("data-ui-node")
        ? [...child.children].flatMap(drawnBy)
        : [child];
}

/**
 * Renders content that comes in with a soft motion as it is scrolled into view.
 *
 * The content is in the page and readable from the start, also without
 * JavaScript, on paper, and for a reader who asks for less motion. What the page
 * from the server already shows stays as it is, so nothing flashes.
 *
 * @example
 * <Reveal><Card>Built for your theme</Card></Reveal>
 * <Reveal effect="zoom" stagger={80} className="grid grid-cols-3 gap-4">
 *     {cards}
 * </Reveal>
 */
export function Reveal({
    effect = revealProps.effect.default,
    delay = revealProps.delay.default,
    duration = revealProps.duration.default,
    stagger = revealProps.stagger.default,
    once = revealProps.once.default,
    ref,
    ...props
}: RevealPropsType): ReactElement {
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => box.current as HTMLDivElement, []);
    const isHydrating = useSyncExternalStore(
        neverChanges,
        () => false,
        () => true,
    );
    const [isFromServer] = useState(isHydrating);

    useLayoutEffect(() => {
        const element = box.current as HTMLDivElement;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const { top, bottom } = element.getBoundingClientRect();
        let isShown = isFromServer && top < innerHeight && bottom > 0;
        if (isShown && once) return;

        const from: Keyframe = { opacity: 0, ...revealFrames[effect] };
        if ((effect === "start" || effect === "end") && isRtl(element)) {
            Object.assign(
                from,
                revealFrames[effect === "start" ? "end" : "start"],
            );
        }
        const parts =
            stagger > 0 ? [...element.children].map(drawnBy) : [[element]];
        const runs = parts.flatMap((part, index) =>
            part.map((drawn) => {
                const run = drawn.animate([from, {}], {
                    duration,
                    delay: delay + index * stagger,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    fill: "backwards",
                });
                run.pause();

                return run;
            }),
        );

        /** Shows everything at once, such as on paper. */
        const finish = (): void => {
            for (const run of runs) run.finish();
        };
        if (isShown) finish();
        const view = new IntersectionObserver((entries) => {
            if (isShown || !entries.at(-1)?.isIntersecting) return;

            isShown = true;
            for (const run of runs) run.play();
            if (once) view.disconnect();
        });
        view.observe(element);
        // The box moves while it comes in, so it goes back only well out of view.
        // Otherwise it could move itself in and out for ever.
        const away = new IntersectionObserver((entries) => {
            if (entries.at(-1)?.isIntersecting) return;

            isShown = false;
            for (const run of runs) {
                run.pause();
                run.currentTime = 0;
            }
        }, wellOutOfView);
        if (!once) away.observe(element);
        addEventListener("beforeprint", finish);

        return () => {
            removeEventListener("beforeprint", finish);
            view.disconnect();
            away.disconnect();
            for (const run of runs) run.cancel();
        };
    }, [effect, delay, duration, stagger, once, isFromServer]);

    return <div data-slot="reveal" {...props} ref={box} />;
}
