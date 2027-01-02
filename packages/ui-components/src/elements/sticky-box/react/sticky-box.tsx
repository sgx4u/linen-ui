/**
 * The styled StickyBox. Markup, classes and the wiring of Stuck.
 */

import {
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import { watchStuck } from "../core/watch-stuck.js";
import {
    stickyBoxClassName,
    type StickyBoxEdgeType,
    stickyBoxProps,
} from "../core/sticky-box-definition.js";

/** The props of StickyBox: its own, and every one of a `div`, the box. */
export type StickyBoxPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The edge the box is held at: `top` or `bottom`.
     *
     * @defaultValue `"top"`
     */
    readonly edge?: StickyBoxEdgeType;
    /**
     * Called with the first reading, which may be `false`, and then each
     * time the box is held at its edge or let go.
     */
    readonly onStuckChange?: (stuck: boolean) => void;
    /** The content of the box. */
    readonly children?: ReactNode;
};

/**
 * Renders a box that stays at the top or the bottom of what scrolls
 * around it.
 *
 * It has no background, so give its content one to cover what scrolls behind.
 * It has no role or accessible name. With `onStuckChange`, it also has
 * `data-stuck` while it is held there, for a shadow or a border, and a
 * hidden mark one pixel high beside it, on the side of `edge`. The mark is
 * an item of a Stack or a Grid around it, so give those one child that
 * holds both.
 *
 * @example
 * <StickyBox edge="top">
 *     <h2 className="bg-background">Inbox</h2>
 * </StickyBox>
 */
export function StickyBox({
    edge = stickyBoxProps.edge.default,
    onStuckChange,
    className,
    ...props
}: StickyBoxPropsType): ReactElement {
    const sentinel = useRef<HTMLDivElement>(null);
    const [isStuck, setIsStuck] = useState(false);
    const latest = useRef(onStuckChange);
    useLayoutEffect(() => {
        latest.current = onStuckChange;
    });

    const watched = onStuckChange !== undefined;
    useLayoutEffect(() => {
        if (!watched) return undefined;

        const mark = sentinel.current as HTMLDivElement;

        return watchStuck({
            sentinel: mark,
            edge,
            offset: offsetOf(mark, edge),
            onChange(next) {
                setIsStuck(next);
                latest.current?.(next);
            },
        });
    }, [edge, watched]);

    // One pixel high and pulled back, so it takes no room in a block.
    const mark = watched && (
        <div
            ref={sentinel}
            aria-hidden="true"
            className={edge === "top" ? "-mb-px h-px" : "-mt-px h-px"}
        />
    );

    return (
        <>
            {edge === "top" && mark}
            <div
                data-slot="sticky-box"
                {...props}
                data-stuck={(watched && isStuck) || undefined}
                className={cn(stickyBoxClassName(edge), className)}
            />
            {edge === "bottom" && mark}
        </>
    );
}

/**
 * Gives how far inside the edge the mark is when the box beside it gets held: the
 * place the classes of the app hold the box at, less the margin between the two.
 */
function offsetOf(mark: HTMLElement, edge: StickyBoxEdgeType): number {
    const box = (
        edge === "top" ? mark.nextElementSibling : mark.previousElementSibling
    ) as Element;
    const style = getComputedStyle(box);
    const [held, margin] = [edge, `margin-${edge}`].map(
        // A box without a place of its own has `auto`.
        (name) => Number.parseFloat(style.getPropertyValue(name)) || 0,
    ) as [number, number];

    return held - margin;
}
