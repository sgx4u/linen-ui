/**
 * The styled AutoScroller: a ScrollArea that follows its end, and the Button
 * that goes back there.
 */

import {
    useEffect,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ReactElement,
} from "react";
import { ArrowDown } from "lucide-react";
import {
    autoScrollerButtonClassName,
    autoScrollerClassName,
    autoScrollerProps,
} from "../core/auto-scroller-definition.js";
import { Button } from "../../button/react/button.js";
import { watchOverflowEdges } from "../../scroll-area/core/scroll.js";
import {
    ScrollArea,
    type ScrollAreaPropsType,
} from "../../scroll-area/react/scroll-area.js";

/**
 * The Props of an `AutoScroller`: those of a ScrollArea that scrolls up and
 * down. `className` and `ref` are those of the region that scrolls.
 */
export type AutoScrollerPropsType = Omit<
    ScrollAreaPropsType,
    "orientation" | "follow" | "scrollPageAtEnd" | "scrollbarGap"
> & {
    /**
     * Stays at the end as content arrives. Scrolling up stops it, and going back
     * to the end starts it again.
     *
     * @defaultValue `true`
     */
    readonly follow?: boolean | undefined;
    /**
     * The accessible name of the button that goes to the end.
     *
     * @defaultValue `"Scroll to the end"`
     */
    readonly buttonLabel?: string | undefined;
    /**
     * The space between the content and the scrollbar: `xs`, `sm`, `md`, `lg` or
     * `xl`. A padding in `className` on that side takes its place.
     *
     * @defaultValue `"md"`
     */
    readonly scrollbarGap?: ScrollAreaPropsType["scrollbarGap"];
    /** Runs when the end comes into view, and when it leaves it. */
    readonly onEndChange?: ((isAtEnd: boolean) => void) | undefined;
    /**
     * Runs each time the end comes into view, such as to enable a button
     * below. Content that fits without scrolling is at its end at once, so render
     * the region when its content is there. One that is hidden, as in a closed
     * tab, waits until it is shown.
     */
    readonly onEndReached?: (() => void) | undefined;
};

/**
 * Renders a named region that stays at its end while content arrives, such as a
 * log or a conversation. While the reader is further up it stays where it is and
 * shows a button that goes to the end.
 *
 * It fills the element around it, or grows up to `height`.
 *
 * @example
 * <AutoScroller label="Build log" height={320}>
 *     {lines.map((line) => <p key={line.id}>{line.text}</p>)}
 * </AutoScroller>
 * @example
 * <AutoScroller label="Terms" follow={false} height={320} onEndReached={allow}>
 *     {terms}
 * </AutoScroller>
 * @see {@link ScrollArea} A region with no button, in any direction.
 */
export function AutoScroller({
    follow = autoScrollerProps.follow.default,
    buttonLabel = autoScrollerProps.buttonLabel.default,
    scrollbarGap = autoScrollerProps.scrollbarGap.default,
    onEndChange,
    onEndReached,
    height,
    ref,
    ...props
}: AutoScrollerPropsType): ReactElement {
    const region = useRef<HTMLDivElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => region.current as HTMLDivElement,
        [],
    );
    const [isAtEnd, setIsAtEnd] = useState(true);
    const [isInView, setIsInView] = useState(false);
    const isReached = isAtEnd && isInView;
    // Several scrolls can come before the next render, so the state is too late.
    const wasAtEnd = useRef(true);
    // What watches the region runs the functions of the latest render.
    const latest = useRef({ onEndChange, onEndReached });
    useLayoutEffect(() => {
        latest.current = { onEndChange, onEndReached };
    });

    useLayoutEffect(
        () =>
            watchOverflowEdges({
                region: region.current as HTMLDivElement,
                onChange: ({ bottom }) => {
                    if (wasAtEnd.current === !bottom) return;

                    wasAtEnd.current = !bottom;
                    setIsAtEnd(!bottom);
                    latest.current.onEndChange?.(!bottom);
                },
            }),
        [],
    );
    // A region that is not drawn has no sizes, and so seems to be at its end.
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            setIsInView(entries.at(-1)?.isIntersecting === true);
        });
        observer.observe(region.current as HTMLDivElement);

        return () => {
            observer.disconnect();
        };
    }, []);
    useEffect(() => {
        if (isReached) latest.current.onEndReached?.();
    }, [isReached]);

    return (
        <div
            data-slot="auto-scroller"
            className={autoScrollerClassName()}
            // The button stands at the end of the region, not of a taller place.
            style={{ maxHeight: height }}
        >
            <ScrollArea
                {...props}
                height={height}
                ref={region}
                orientation="vertical"
                follow={follow}
                scrollbarGap={scrollbarGap}
            />
            <Button
                variant="outline"
                size="icon-sm"
                aria-label={buttonLabel}
                className={autoScrollerButtonClassName(!isAtEnd)}
                onClick={() => {
                    const element = region.current as HTMLDivElement;
                    // The button goes away, so the focus moves to the region.
                    element.focus({ preventScroll: true });
                    element.scrollTo({
                        top: element.scrollHeight,
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                            .matches
                            ? "instant"
                            : "smooth",
                    });
                }}
            >
                <ArrowDown aria-hidden="true" />
            </Button>
        </div>
    );
}
