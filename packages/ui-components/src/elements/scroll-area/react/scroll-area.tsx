/**
 * The styled ScrollArea. Markup, classes and the wiring of the
 * scroll Behaviors.
 */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    followScrollEnd,
    scrollAcrossByWheel,
    watchOverflowEdges,
    type OverflowEdgesType,
} from "../core/scroll.js";
import {
    scrollAreaClassName,
    type ScrollAreaEdgeType,
    type ScrollAreaOrientationType,
    type ScrollAreaScrollbarGapType,
    scrollAreaProps,
} from "../core/scroll-area-definition.js";
import { ScrollAreaHint } from "./scroll-area-hint.js";

/**
 * The props of ScrollArea, and every other one of the `div` that scrolls, which
 * gets `className` too. The children are the content that scrolls.
 */
export type ScrollAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label"
> & {
    /** The accessible name of the region. */
    readonly label: string;
    /**
     * The direction that scrolls: `vertical`, `horizontal` or `both`. Where
     * nothing scrolls up and down, the mouse wheel scrolls sideways.
     *
     * @defaultValue `"both"`
     */
    readonly orientation?: ScrollAreaOrientationType;
    /**
     * Stays at the end as content arrives. Scrolling up stops it, and
     * scrolling back to the end starts it again.
     *
     * @defaultValue `false`
     */
    readonly follow?: boolean;
    /**
     * Fades each edge of a direction that scrolls and hides content there. A
     * click of the mouse on it scrolls toward it, and a finger goes through it.
     *
     * @defaultValue `false`
     */
    readonly hints?: boolean;
    /**
     * Eases a jump, such as one to an anchor, unless the reader asks for
     * reduced motion.
     *
     * @defaultValue `false`
     */
    readonly smooth?: boolean;
    /**
     * Whether the mouse wheel scrolls the page once an area that scrolls
     * sideways is at its end. Left out, the page stays still.
     *
     * @defaultValue `false`
     */
    readonly scrollPageAtEnd?: boolean;
    /**
     * The space between the content and the scrollbar: `xs`, `sm`, `md`, `lg` or
     * `xl`. Left out, there is none. A padding in `className` on that side takes
     * its place.
     */
    readonly scrollbarGap?: ScrollAreaScrollbarGapType | undefined;
    /** The most height it takes, in pixels, before its content scrolls. */
    readonly height?: number | undefined;
};

/** Each edge, and the direction it belongs to. */
const hintEdges = [
    { edge: "top", axis: "vertical" },
    { edge: "right", axis: "horizontal" },
    { edge: "bottom", axis: "vertical" },
    { edge: "left", axis: "horizontal" },
] as const;

/**
 * Renders a named region that scrolls and takes focus, so the arrow keys
 * scroll it.
 *
 * It fills the element around it, or grows up to `height`. With no children the region is empty.
 *
 * @example
 * <ScrollArea label="Log" orientation="vertical" follow>
 *     <pre>Server started</pre>
 * </ScrollArea>
 */
export function ScrollArea({
    label,
    orientation = scrollAreaProps.orientation.default,
    follow = false,
    hints = false,
    smooth = false,
    scrollPageAtEnd = false,
    scrollbarGap,
    height,
    className,
    style,
    tabIndex = 0,
    ref,
    ...props
}: ScrollAreaPropsType): ReactElement {
    const region = useRef<HTMLDivElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => region.current as HTMLDivElement,
        [],
    );

    useLayoutEffect(
        () =>
            follow
                ? followScrollEnd(region.current as HTMLDivElement)
                : undefined,
        [follow],
    );
    useLayoutEffect(
        () =>
            orientation === "vertical"
                ? undefined
                : scrollAcrossByWheel({
                      region: region.current as HTMLDivElement,
                      pageAtEnd: scrollPageAtEnd,
                  }),
        [orientation, scrollPageAtEnd],
    );

    return (
        <div
            data-slot="scroll-area-wrapper"
            className="relative isolate size-full min-h-0 min-w-0"
            // The hints stand at the end of the region, not of a taller place.
            style={{ maxHeight: height }}
        >
            <div
                data-slot="scroll-area"
                {...props}
                ref={region}
                className={cn(
                    scrollAreaClassName({
                        orientation,
                        smooth,
                        scrollbarGap,
                    }),
                    className,
                )}
                style={{ maxHeight: height, ...style }}
                role="region"
                aria-label={label}
                tabIndex={tabIndex}
            />
            {hints && (
                <ScrollAreaHints region={region} orientation={orientation} />
            )}
        </div>
    );
}

/**
 * Renders the fades over the edges of a region that hide content. They leave the
 * scrollbars free.
 *
 * It goes after the region, in a box with a position that is as large as the
 * region. Give the region the class `peer`, so its focus ring stays in view.
 *
 * @example
 * <div className="relative">
 *     <div ref={region} className="peer overflow-x-auto">{table}</div>
 *     <ScrollAreaHints region={region} orientation="horizontal" />
 * </div>
 * @see {@link ScrollArea} A region that has them with `hints`.
 */
export function ScrollAreaHints({
    region,
    orientation,
    style,
    hintProps,
    behavior,
}: {
    /** The ref of the region whose edges are watched and scrolled. */
    readonly region: { readonly current: HTMLDivElement | null };
    /** The direction that scrolls: only its edges can have a fade. */
    readonly orientation: ScrollAreaOrientationType;
    /** Styles of the box around them, such as a margin that moves them inward. */
    readonly style?: CSSProperties | undefined;
    /** Gives more Props of the fade at one edge, as the classes of a longer one. */
    readonly hintProps?:
        | ((edge: ScrollAreaEdgeType) => { readonly className: string })
        | undefined;
    /**
     * How a click scrolls.
     * @defaultValue `"auto"`
     */
    readonly behavior?: ScrollBehavior | undefined;
}): ReactElement {
    const [edges, setEdges] = useState<Partial<OverflowEdgesType>>({});
    const [inset, setInset] = useState("0");

    useLayoutEffect(
        () =>
            watchOverflowEdges({
                region: region.current as HTMLDivElement,
                onChange(next) {
                    setEdges(next);
                    setInset(insetOf(region.current as HTMLDivElement));
                },
            }),
        [region],
    );

    return (
        <div
            data-slot="scroll-area-hints"
            // The border moves the hints off the focus ring of the region, which is
            // two pixels, while it shows.
            className="pointer-events-none absolute border-transparent *:pointer-events-auto peer-focus-visible:border-2"
            style={{ inset, ...style }}
        >
            {hintEdges.map(({ edge, axis }) =>
                edges[edge] === true &&
                (orientation === "both" || orientation === axis) ? (
                    <ScrollAreaHint
                        key={edge}
                        {...hintProps?.(edge)}
                        edge={edge}
                        region={() => region.current}
                        behavior={behavior}
                    />
                ) : null,
            )}
        </div>
    );
}

/**
 * The CSS `inset` that leaves out the scrollbars of `region`, which are not
 * always at the right: with a right-to-left text the upright one is at the left.
 */
function insetOf(region: HTMLElement): string {
    const { clientLeft, clientTop, clientWidth, clientHeight } = region;
    const right = region.offsetWidth - clientLeft - clientWidth;
    const bottom = region.offsetHeight - clientTop - clientHeight;

    return [clientTop, right, bottom, clientLeft]
        .map((size) => `${String(size)}px`)
        .join(" ");
}
