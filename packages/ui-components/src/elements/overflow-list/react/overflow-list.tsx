/**
 * The styled OverflowList: every item is in the line, and those for which there
 * is no room are hidden and drawn again in a Popover behind a count.
 */

import {
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type Key,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import { Slot } from "linen-ui/react";
import { overflowVisibleCount } from "../core/overflow-count.js";
import {
    overflowListClassName,
    overflowListPartClassName,
    overflowListProps,
    type OverflowListCollapseType,
    type OverflowListGapType,
} from "../core/overflow-list-definition.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../popover/react/popover.js";
import { type ButtonPropsType } from "../../button/react/button.js";

/** The words an `OverflowList` says by itself. */
export type OverflowListLabelsType = {
    /**
     * The name of the button that stands for the hidden items.
     * @defaultValue `` (count) => `Show ${count} more` ``
     */
    readonly more?: ((count: number) => string) | undefined;
    /**
     * The name of the layer that holds them.
     * @defaultValue `"More items"`
     */
    readonly panel?: string | undefined;
};

/** The Props of an `OverflowList`: its own, and every other one of a `div`. */
export type OverflowListPropsType<Item> = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /** What the line holds, in order. */
    readonly items: readonly Item[];
    /**
     * Draws one item. A hidden one is drawn again in the layer, so keep the
     * state of an item in the data and not in its component.
     */
    readonly renderItem: (item: Item, index: number) => ReactNode;
    /**
     * Gives the key of an item.
     * @defaultValue its place in `items`
     */
    readonly getKey?: ((item: Item, index: number) => Key) | undefined;
    /**
     * Draws the inside of the layer from the hidden items, in order. `close`
     * closes the layer. Without it, the layer lists what `renderItem` draws.
     */
    readonly renderOverflow?:
        ((items: readonly Item[], close: () => void) => ReactNode) | undefined;
    /**
     * Which items leave first: those at the `start` or at the `end`. The button
     * is on the same side.
     * @defaultValue `"end"`
     */
    readonly collapseFrom?: OverflowListCollapseType | undefined;
    /**
     * The fewest items that stay in the line, which then get narrower.
     * @defaultValue `0`
     */
    readonly minVisible?: number | undefined;
    /**
     * The space between two items: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly gap?: OverflowListGapType | undefined;
    /** More Props for the button that opens the layer. */
    readonly moreProps?: ButtonPropsType | undefined;
    /** The words it says by itself, for another language. */
    readonly labels?: OverflowListLabelsType | undefined;
};

/** How the line was last found to be. */
type FitType = {
    /** How many items are shown. */
    readonly visible: number;
    /** Whether even those are too wide, so they have to get narrower. */
    readonly cramped: boolean;
};

/**
 * Renders one line of as many items as fit, and a button with the number of the
 * others, which opens them in a layer. It measures again when its size or that
 * of an item changes.
 *
 * On the server, and before it is measured, every item is drawn and the line
 * cuts them off.
 *
 * @example
 * <OverflowList
 *     items={["React", "Tailwind CSS", "TypeScript"]}
 *     renderItem={(tag) => <Badge>{tag}</Badge>}
 * />
 * @see Breadcrumb, which hides the steps of a trail that do not fit.
 */
export function OverflowList<Item>({
    items,
    renderItem,
    getKey,
    renderOverflow,
    collapseFrom = overflowListProps.collapseFrom.default,
    minVisible = overflowListProps.minVisible.default,
    gap = overflowListProps.gap.default,
    moreProps,
    labels,
    className,
    ref,
    ...props
}: OverflowListPropsType<Item>): ReactElement {
    const line = useRef<HTMLElement>(null);
    const [fit, setFit] = useState<FitType | null>(null);
    const [open, setOpen] = useState(false);
    const measure = (): void => {
        const next = fitOf(
            line.current as HTMLElement,
            collapseFrom,
            minVisible,
        );
        if (next.visible !== fit?.visible || next.cramped !== fit.cramped) {
            setFit(next);
        }
    };
    const latest = useRef(measure);
    const sizes = useRef<ResizeObserver>(null);
    useLayoutEffect(() => {
        const node = line.current as HTMLElement;
        const observer = new ResizeObserver(() => {
            latest.current();
        });
        sizes.current = observer;
        observer.observe(node);
        // A line that is only as wide as its items learns of room from around it.
        if (node.parentElement) observer.observe(node.parentElement);

        return () => {
            observer.disconnect();
        };
    }, []);
    // After each render, because the items may be others.
    useLayoutEffect(() => {
        latest.current = measure;
        measure();
        // Watching one that is watched already does nothing.
        for (const child of (line.current as HTMLElement).children) {
            sizes.current?.observe(child);
        }
    });

    const count = items.length;
    const hiddenCount = count - (fit?.visible ?? count);
    // A layer that has nothing left to show does not come back by itself.
    if (open && hiddenCount === 0) setOpen(false);
    const fromStart = collapseFrom === "start";
    const first = fromStart ? hiddenCount : 0;
    const last = fromStart ? count : count - hiddenCount;
    const hidden = fromStart
        ? items.slice(0, hiddenCount)
        : items.slice(count - hiddenCount);
    const keyOf = (item: Item, index: number): Key =>
        getKey?.(item, index) ?? index;
    const close = (): void => {
        setOpen(false);
    };
    const more = (
        <div
            key="more"
            data-slot="overflow-list-more"
            hidden={hiddenCount === 0}
            className={overflowListPartClassName("more")}
        >
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    variant="outline"
                    size="sm"
                    aria-label={
                        labels?.more?.(hiddenCount) ??
                        `Show ${hiddenCount} more`
                    }
                    {...moreProps}
                >
                    <span className={overflowListPartClassName("count")}>
                        {/* Or right-to-left text draws the plus after the number. */}
                        <span
                            dir="ltr"
                            className="invisible"
                            aria-hidden="true"
                        >
                            +{count}
                        </span>
                        <span dir="ltr">+{hiddenCount}</span>
                    </span>
                </PopoverTrigger>
                <PopoverContent
                    aria-label={labels?.panel ?? "More items"}
                    align={fromStart ? "start" : "end"}
                    className={overflowListPartClassName("panel")}
                >
                    {renderOverflow?.(hidden, close) ?? (
                        <div className={overflowListPartClassName("list")}>
                            {hidden.map((item, place) => {
                                const index = fromStart ? place : last + place;

                                return (
                                    <div key={keyOf(item, index)}>
                                        {renderItem(item, index)}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );

    return (
        // Joins the ref of the caller with the one the line is measured by.
        <Slot ref={line}>
            <div
                data-slot="overflow-list"
                {...props}
                ref={ref}
                className={cn(
                    overflowListClassName({ gap }),
                    // Cuts off the right end of the server's line.
                    fit === null && fromStart && "justify-end",
                    className,
                )}
            >
                {fromStart && more}
                {items.map((item, index) => (
                    <div
                        key={keyOf(item, index)}
                        data-slot="overflow-list-item"
                        hidden={index < first || index >= last}
                        className={cn(
                            overflowListPartClassName("item"),
                            fit === null && "shrink-0",
                            fit?.cramped && "overflow-hidden",
                        )}
                    >
                        {renderItem(item, index)}
                    </div>
                ))}
                {!fromStart && more}
            </div>
        </Slot>
    );
}

/**
 * Measures the line as if every item were in it, before the browser draws, and
 * leaves it as it was.
 */
function fitOf(
    line: HTMLElement,
    collapseFrom: OverflowListCollapseType,
    minVisible: number,
): FitType {
    const items = [
        ...line.querySelectorAll<HTMLElement>(":scope > [data-slot=overflow-list-item]"),
    ];
    const more = line.querySelector<HTMLElement>(":scope > [data-slot=overflow-list-more]") as HTMLElement;
    const all = [...items, more];
    const were = all.map((element) => element.hidden);
    for (const element of all) {
        element.hidden = false;
        element.style.flexShrink = "0";
    }
    const style = getComputedStyle(line);
    const gap = parseFloat(style.columnGap) || 0;
    const room =
        line.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
    // The width before any `scale`, as that of the line is: a Dialog grows as it
    // opens. A line that is not drawn has none, and all of its items stay.
    const widthOf = (element: HTMLElement): number =>
        parseFloat(getComputedStyle(element).width);
    const widths = items.map(widthOf);
    const moreWidth = widthOf(more);
    for (const [index, element] of all.entries()) {
        element.hidden = were[index] === true;
        element.style.flexShrink = "";
    }
    if (collapseFrom === "start") widths.reverse();
    const visible = overflowVisibleCount({
        widths,
        gap,
        more: moreWidth,
        room,
        minVisible,
    });
    const used = widths
        .slice(0, visible)
        .reduce(
            (sum, width) => sum + width + gap,
            visible < widths.length ? moreWidth : -gap,
        );

    return { visible, cramped: used > room + 0.5 };
}
