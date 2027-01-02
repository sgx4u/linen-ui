/**
 * The styled Virtualizer. It measures what scrolls and places the items;
 * which items, and where, is the arithmetic of the core.
 */

import {
    isValidElement,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn, scrollOffsetOfIndex, visibleWindow } from "linen-ui";
import {
    virtualizerClassName,
    virtualizerProps,
} from "../core/virtualizer-definition.js";

/** What the `ref` of a Virtualizer receives. */
export type VirtualizerHandleType = {
    /**
     * Scrolls an item to the start, center or end of the view, `start`
     * when `align` is left out. It goes no further than the ends of the
     * list.
     */
    readonly scrollToIndex: (
        index: number,
        align?: "start" | "center" | "end",
    ) => void;
};

/**
 * The props of Virtualizer: its own, and those of a `div` except `ref` and
 * `children`.
 */
export type VirtualizerPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "ref" | "children"
> & {
    /** How many items the list has. */
    readonly count: number;
    /** The height of every item, in pixels. It is more than 0. */
    readonly itemSize: number;
    /**
     * How many more items are drawn on each side of the view.
     *
     * @defaultValue `2`
     */
    readonly overscan?: number;
    /**
     * Draws the item at an index, counted from 0. By the `key` of what it gives,
     * an item stays the same one when another before it leaves or comes.
     */
    readonly children: (index: number) => ReactNode;
    /** Receives the handle that scrolls to an item. */
    readonly ref?: Ref<VirtualizerHandleType>;
};

/** Gives what an item is known by: the key it was given, or its index. */
function keyOf(item: ReactNode, index: number): string | number {
    return (isValidElement(item) ? item.key : null) ?? index;
}

/**
 * Renders a box that scrolls and fills the element around it, with only
 * the items near the view. That element needs a height of its own, or the box
 * grows to the whole list and every item is drawn.
 *
 * A screen reader gets a list, with the number of each item and of them all. A
 * `role` of yours, such as `grid`, leaves the roles of the items to you. It has
 * no accessible name of its own, so give `aria-label`.
 * With a `count` of 0 nothing is drawn. The server knows no view, so it
 * draws the first `overscan` items. Browsers limit the height of a box: the end
 * of a list of more than about 17 million pixels, `count` times `itemSize`,
 * cannot be reached in every one.
 *
 * @example
 * <Virtualizer count={10000} itemSize={32}>
 *     {(index) => <span>Row {index}</span>}
 * </Virtualizer>
 */
export function Virtualizer({
    count,
    itemSize,
    overscan = virtualizerProps.overscan.default,
    children,
    ref,
    role,
    className,
    ...props
}: VirtualizerPropsType): ReactElement {
    const scroller = useRef<HTMLDivElement>(null);
    const [view, setView] = useState({ scrollOffset: 0, viewSize: 0 });
    // The item that had the focus last stays when it is scrolled out of view.
    const [held, setHeld] = useState<{
        readonly index: number;
        readonly key: string | number;
    }>();
    const { start, end } = visibleWindow({
        count,
        itemSize,
        overscan,
        ...view,
    });

    useLayoutEffect(() => {
        const node = scroller.current as HTMLDivElement;
        /** Keeps the scroll offset and view height of the box in state. */
        const read = (): void => {
            setView({
                scrollOffset: node.scrollTop,
                viewSize: node.clientHeight,
            });
        };
        const sizes = new ResizeObserver(read);
        read();
        sizes.observe(node);
        node.addEventListener("scroll", read);

        return () => {
            sizes.disconnect();
            node.removeEventListener("scroll", read);
        };
    }, []);

    useImperativeHandle(
        ref,
        () => ({
            scrollToIndex(index, align = "start") {
                const node = scroller.current as HTMLDivElement;
                node.scrollTop = scrollOffsetOfIndex({
                    index,
                    count,
                    itemSize,
                    align,
                    viewSize: node.clientHeight,
                });
            },
        }),
        [count, itemSize],
    );

    /** Tells whether the item that had the focus last is at an index. */
    const isHeld = (index: number): boolean =>
        index < count && keyOf(children(index), index) === held?.key;
    if (held !== undefined && !isHeld(held.index)) {
        // Items before it left or came, or it left itself.
        let index = 0;
        while (index < count && !isHeld(index)) index += 1;
        setHeld(index < count ? { ...held, index } : undefined);
    }

    const places = Array.from({ length: end - start }, (_, at) => start + at);
    if (held !== undefined && held.index < count) {
        if (held.index < start) places.unshift(held.index);
        if (held.index >= end) places.push(held.index);
    }
    const items = places.map((index) => {
        const item = children(index);

        return { index, item, key: keyOf(item, index) };
    });

    const isList = role === undefined;

    return (
        // Safari gives a box that scrolls no tab stop of its own.
        <div
            data-slot="virtualizer"
            tabIndex={0}
            // A name is what makes a box that scrolls worth a stop.
            role={
                role ??
                (props["aria-label"] === undefined &&
                props["aria-labelledby"] === undefined
                    ? undefined
                    : "region")
            }
            {...props}
            ref={scroller}
            className={cn(virtualizerClassName(), className)}
        >
            <div
                data-slot="virtualizer-content"
                role={isList && items.length > 0 ? "list" : undefined}
                className="relative"
                style={{ height: count * itemSize }}
            >
                {items.map(({ index, item, key }) => (
                    <div
                        key={key}
                        data-slot="virtualizer-item"
                        {...(isList && {
                            role: "listitem",
                            "aria-posinset": index + 1,
                            "aria-setsize": count,
                        })}
                        className="absolute inset-x-0"
                        style={{ top: index * itemSize, height: itemSize }}
                        onFocus={() => {
                            setHeld({ index, key });
                        }}
                    >
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
}
