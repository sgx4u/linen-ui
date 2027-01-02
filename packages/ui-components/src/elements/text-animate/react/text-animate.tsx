/** The styled TextAnimate: a `span` for each piece of a text. */

import {
    useEffect,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn, isRtl } from "linen-ui";
import {
    canWrapInside,
    directionOf,
    splitText,
    textAnimateFocusClassName,
    textAnimateFrames,
    textAnimateProps,
    type TextAnimateByType,
    type TextAnimateEffectType,
} from "../core/text-animate-definition.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a TextAnimate: its own, and every one of a `span`. */
export type TextAnimatePropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children"
> & {
    /**
     * The text, or several that take turns in one place. The words of a text go
     * the way its first letter reads.
     */
    readonly text: string | readonly string[];
    /**
     * How a piece comes in: `fade`, `rise` from below, `drop` from above, `blur`,
     * `zoom`, or `type` letter by letter with a caret.
     * @defaultValue `"rise"`
     */
    readonly effect?: TextAnimateEffectType | undefined;
    /**
     * What one piece is: a `word` or a `character`. A word of letters that
     * join, as in Arabic, always comes in as one piece. `type` always goes by
     * character.
     * @defaultValue `"word"`
     */
    readonly by?: TextAnimateByType | undefined;
    /**
     * How long after one piece the next comes in, in milliseconds.
     * @defaultValue `60`
     */
    readonly speed?: number | undefined;
    /**
     * How long each of several texts stays, in milliseconds.
     * @defaultValue `2000`
     */
    readonly pause?: number | undefined;
    /**
     * Whether the first of several texts follows the last one.
     * @defaultValue `true`
     */
    readonly loop?: boolean | undefined;
    /**
     * Whether the text that is shown stays, such as by a Button beside it. The
     * space bar does nothing meanwhile.
     * @defaultValue `false`
     */
    readonly paused?: boolean | undefined;
};

/**
 * Renders a text that comes in piece by piece once it is in view. Several texts
 * take turns, and a blank one has none.
 *
 * It takes the look of the words around it, so put it in a heading or a
 * paragraph. A screen reader gets every text at once, as plain words. A reader who
 * asks for less motion sees the first text alone, and it stands still. Texts that
 * go on forever take focus, and there the space bar stops them and lets them go
 * on, unless the app holds `paused`. Paper gets the text whose turn it is, all of it.
 *
 * @example
 * <h1><TextAnimate text="Build pages people like to read" /></h1>
 * <p>For <TextAnimate effect="type" text={["docs", "apps", "blogs"]} /></p>
 */
export function TextAnimate({
    text,
    effect = textAnimateProps.effect.default,
    by = textAnimateProps.by.default,
    speed = textAnimateProps.speed.default,
    pause = textAnimateProps.pause.default,
    loop = textAnimateProps.loop.default,
    paused = textAnimateProps.paused.default,
    className,
    onKeyDown,
    ref,
    ...props
}: TextAnimatePropsType): ReactElement {
    const box = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => box.current as HTMLSpanElement, []);
    const [turn, setTurn] = useState(0);
    const texts = (typeof text === "string" ? [text] : text).filter(
        (one) => one.trim() !== "",
    );
    const count = texts.length;
    const index = turn % count;
    const shown = texts[index] ?? "";
    const isTyped = effect === "type";
    const isEndless = loop && count > 1;
    const id = useId();
    /** Whether the space bar stopped it. */
    const [stopped, setStopped] = useState(false);
    const rests = paused || stopped;
    /** What the running effect asks, so that a stop does not start it over. */
    const resting = useRef(rests);
    /** Takes the text away that had its time while it rested. */
    const waiting = useRef<() => void>(undefined);

    useLayoutEffect(() => {
        const element = box.current as HTMLSpanElement;
        const pieces = [
            ...element.querySelectorAll("[data-slot=text-animate-piece]"),
        ];
        if (
            pieces.length === 0 ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }

        const length = isTyped ? 1 : 500;
        const total = (pieces.length - 1) * speed + length;
        const from: Keyframe = {
            opacity: 0,
            ...(isTyped ? undefined : textAnimateFrames[effect]),
        };
        /** Gives the caret of a piece, on the side its word goes on. */
        const caretOf = (piece: Element): string =>
            `${isRtl(piece) ? "-" : ""}0.08em 0 0 currentColor`;
        // All end together, so they go back in the order of their delays.
        const runs = pieces.flatMap((piece, place) => {
            const delay = place * speed;
            const enter = piece.animate([from, {}], {
                duration: length,
                delay,
                endDelay: total - length - delay,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "both",
            });
            if (!isTyped || place === pieces.length - 1) return [enter];

            // The caret stands after the last letter there is.
            const caret = caretOf(piece);
            const mark = piece.animate(
                { boxShadow: [caret, caret] },
                { duration: speed, delay, endDelay: total - speed - delay },
            );

            return [enter, mark];
        });
        for (const run of runs) run.pause();

        let blink: Animation | undefined;
        let timer: number;
        /** Gives the place to the next text. */
        const next = (): void => {
            setTurn(turn + 1);
        };
        /** Takes the text away. */
        const leave = (): void => {
            blink?.cancel();
            if (isTyped) {
                for (const run of runs) {
                    run.updatePlaybackRate(-2);
                    run.play();
                }
                timer = window.setTimeout(next, total / 2);
            } else {
                runs.push(
                    element.animate(
                        { opacity: 0 },
                        { duration: 200, fill: "forwards" },
                    ),
                );
                timer = window.setTimeout(next, 200);
            }
        };
        const view = new IntersectionObserver((entries) => {
            if (!entries.at(-1)?.isIntersecting) return;

            view.disconnect();
            for (const run of runs) run.play();
            if (isTyped) {
                const end = pieces.at(-1) as Element;
                const caret = caretOf(end);
                blink = end.animate(
                    { boxShadow: [caret, caret, "none", "none"] },
                    { duration: 1000, delay: total, iterations: 5 },
                );
            }
            if (count > 1 && (loop || index < count - 1)) {
                timer = window.setTimeout(() => {
                    if (resting.current) waiting.current = leave;
                    else leave();
                }, total + pause);
            }
        });
        view.observe(element);
        /** Shows the whole text, for paper. */
        const show = (): void => {
            // Not `finish`, which leaves a text that goes back with no letter.
            for (const run of runs) run.cancel();
        };
        addEventListener("beforeprint", show);

        return () => {
            removeEventListener("beforeprint", show);
            view.disconnect();
            clearTimeout(timer);
            waiting.current = undefined;
            blink?.cancel();
            for (const run of runs) run.cancel();
        };
    }, [shown, turn, index, count, effect, isTyped, by, speed, pause, loop]);

    useEffect(() => {
        resting.current = rests;
        if (rests) return;

        waiting.current?.();
        waiting.current = undefined;
    }, [rests]);

    return (
        <span
            data-slot="text-animate"
            data-paused={rests || undefined}
            {...(isEndless && {
                role: "group",
                "aria-labelledby": id,
                "aria-keyshortcuts": paused ? undefined : "Space",
                tabIndex: 0,
            })}
            {...props}
            ref={box}
            className={cn(isEndless && textAnimateFocusClassName(), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || event.key !== " ") return;
                if (!isEndless) return;

                // The page would scroll too.
                event.preventDefault();
                if (!event.repeat && !paused) setStopped(!stopped);
            }}
        >
            <VisuallyHidden id={id}>{texts.join(", ")}</VisuallyHidden>
            <span aria-hidden="true" dir={directionOf(shown)}>
                {splitText({
                    text: shown,
                    by: isTyped ? "character" : by,
                }).map((pieces, word) =>
                    pieces[0]?.trim() === "" ? (
                        " "
                    ) : (
                        <span
                            key={`${turn} ${word}`}
                            dir={directionOf(pieces.join(""))}
                            className={cn(
                                "inline-block",
                                !canWrapInside(pieces.join("")) &&
                                    "whitespace-nowrap",
                            )}
                        >
                            {pieces.map((piece, place) => (
                                <span
                                    data-slot="text-animate-piece"
                                    key={place}
                                    className="inline-block"
                                >
                                    {piece}
                                </span>
                            ))}
                        </span>
                    ),
                )}
            </span>
        </span>
    );
}
