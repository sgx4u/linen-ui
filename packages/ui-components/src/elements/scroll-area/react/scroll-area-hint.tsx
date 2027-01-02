/** The button that fades one edge of a region and scrolls toward it. */

import {
    useEffect,
    useRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
} from "lucide-react";
import { cn } from "linen-ui";
import {
    scrollAreaHintClassName,
    type ScrollAreaEdgeType,
} from "../core/scroll-area-definition.js";
import { passWheelOn } from "../core/scroll.js";

/** The step a click on the fade of each edge takes, and its arrow. */
const hintMarks = {
    top: { x: 0, y: -1, Mark: ChevronUp },
    right: { x: 1, y: 0, Mark: ChevronRight },
    bottom: { x: 0, y: 1, Mark: ChevronDown },
    left: { x: -1, y: 0, Mark: ChevronLeft },
} as const;

/**
 * Renders the fade over one edge of a region that hides content there. A click
 * of the mouse on it scrolls the region toward that edge, and the mouse wheel
 * over it scrolls the region as it does beside it.
 *
 * On a touch screen it is only a sign: a finger goes through it, to scroll the
 * region or to press what lies under it. The keyboard scrolls the region itself,
 * so it takes no focus and a screen reader skips it.
 *
 * @example
 * <ScrollAreaHint edge="right" region={() => row.current} />
 * @see {@link ScrollArea} Draws one at each edge with `hints`.
 */
export function ScrollAreaHint({
    edge,
    region,
    className,
    style,
    behavior = "auto",
}: {
    /** The edge it is over. */
    readonly edge: ScrollAreaEdgeType;
    /** Gives the element that scrolls. */
    readonly region: () => HTMLElement | null;
    /** More classes, as for another place. */
    readonly className?: string | undefined;
    /** Styles of its own. */
    readonly style?: CSSProperties | undefined;
    /**
     * How a click scrolls.
     * @defaultValue `"auto"`
     */
    readonly behavior?: ScrollBehavior | undefined;
}): ReactElement {
    const { x, y, Mark } = hintMarks[edge];
    const hint = useRef<HTMLButtonElement>(null);
    useEffect(
        () =>
            passWheelOn({
                from: hint.current as HTMLButtonElement,
                region: () => region() as HTMLElement,
            }),
        [region],
    );

    return (
        <button
            ref={hint}
            data-slot="scroll-area-hint"
            type="button"
            className={cn(scrollAreaHintClassName(edge), className)}
            style={style}
            tabIndex={-1}
            aria-hidden="true"
            onMouseDown={(event) => {
                // Keeps focus where it is.
                event.preventDefault();
            }}
            onClick={() => {
                const box = region() as HTMLElement;
                box.scrollBy({
                    left: x * box.clientWidth * 0.8,
                    top: y * box.clientHeight * 0.8,
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                        ? "auto"
                        : behavior,
                });
            }}
        >
            <Mark className="size-4" />
        </button>
    );
}
