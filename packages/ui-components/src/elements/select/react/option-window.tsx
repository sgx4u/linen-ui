/**
 * Drawing only the options of a long list that are near the view. The others are
 * empty space of their height.
 */

import {
    cloneElement,
    isValidElement,
    useLayoutEffect,
    useRef,
    useState,
    type ElementType,
    type ReactElement,
    type ReactNode,
} from "react";
import { fromServer } from "linen-ui/react";
import type { OptionType } from "./option-list.js";

/** How many options a list draws at once. A longer one draws those in view. */
export const longList = 100;

/** How many options are drawn on each side of the view. */
const overscan = 12;

/** The options that are drawn, by index. */
export type OptionWindowType = {
    /** The first of them. */
    readonly start: number;
    /** The one after the last. */
    readonly end: number;
    /** The height of one option, in pixels. */
    readonly size: number;
};

/** Renders the space of options that are not drawn. */
export function OptionSpace({
    from,
    count,
    size,
}: {
    /** The index of the first of them. */
    readonly from: number;
    /** How many there are. */
    readonly count: number;
    /** The height of one, in pixels. */
    readonly size: number;
}): ReactElement {
    return (
        <div
            data-slot="option-space"
            data-from={from}
            aria-hidden="true"
            style={{ height: count * size }}
        />
    );
}

/** Whether the options written among the children, or their space, are drawn. */
export function holdsSpace(children: ReactNode): boolean {
    if (Array.isArray(children)) return children.some(holdsSpace);
    const child = fromServer(children);
    if (!isValidElement<{ readonly children?: ReactNode }>(child)) return false;

    return child.type === OptionSpace || holdsSpace(child.props.children);
}

/**
 * Follows which options of a list are in view, while the list is long.
 *
 * Until it scrolls they are those around the active one, because a list opens
 * with that one in view.
 *
 * @example
 * const view = useOptionWindow(box, options.length, active);
 */
export function useOptionWindow(
    box: HTMLElement | null,
    count: number,
    active: number,
): OptionWindowType | undefined {
    const long = count > longList;
    const [seen, setSeen] = useState<OptionWindowType>();
    /** How far the active option is from the top of the view. */
    const gap = useRef(0);
    useLayoutEffect(() => {
        if (box === null || !long) return undefined;

        const read = (): void => {
            gap.current = topOfActive(box) - box.scrollTop;
            setSeen((before) => {
                const now = windowOf(box);

                return before?.start === now.start &&
                    before.end === now.end &&
                    before.size === now.size
                    ? before
                    : now;
            });
        };
        box.addEventListener("scroll", read);

        return () => {
            box.removeEventListener("scroll", read);
            setSeen(undefined);
        };
    }, [box, long]);

    const known = seen !== undefined;
    useLayoutEffect(() => {
        // The space above grows once the real height of an option is known, and
        // not every browser keeps what is in view in its place then. Later the
        // active option can be far from the view, so it does not lead there.
        if (box !== null && known) {
            box.scrollTo({ top: topOfActive(box) - gap.current });
        }
    }, [box, known]);

    if (!long) return undefined;
    const first = Math.max(0, active);

    return (
        seen ?? {
            start: Math.max(0, first - 2 * overscan),
            end: first + 2 * overscan,
            size: 32,
        }
    );
}

/** Gives where the active option is in the list, or 0 when there is none. */
function topOfActive(box: HTMLElement): number {
    return box.querySelector<HTMLElement>("[data-active]")?.offsetTop ?? 0;
}

/**
 * Reads which options are in view from where the drawn ones and the spaces are.
 * One option at least is always drawn, because the longest one stays.
 */
function windowOf(box: HTMLElement): OptionWindowType {
    const view = box.getBoundingClientRect();
    // The list is drawn smaller while its layer opens.
    const scale = view.height / box.offsetHeight;
    const drawn = [
        ...box.querySelectorAll<HTMLElement>("[data-slot=option-item], [data-slot=option-space]"),
    ];
    const option = drawn.find(({ dataset }) => dataset["from"] === undefined);
    const size = (option as HTMLElement).offsetHeight;
    /** The index of what is at this height of the window. */
    const indexAt = (height: number): number => {
        const at = (drawn
            .filter((one) => one.getBoundingClientRect().top <= height)
            .at(-1) ?? drawn[0]) as HTMLElement;
        const { from } = at.dataset;
        if (from === undefined) return Number(at.id.split("-").at(-1));
        const inside = (height - at.getBoundingClientRect().top) / scale;

        return Number(from) + Math.max(0, Math.floor(inside / size));
    };

    return {
        start: Math.max(0, indexAt(view.top) - overscan),
        end: indexAt(view.bottom) + overscan + 1,
        size,
    };
}

/**
 * Gives the children of a list without the options that are far from the view,
 * and with space in their place. The active option stays, because the field names
 * it, and so does the one with the longest words, which gives the list its width.
 *
 * @example
 * optionsInWindow({ children, item: SelectItem, options, active, view });
 */
export function optionsInWindow(input: {
    /** What is written in the list. */
    readonly children: ReactNode;
    /** The Component of an option. */
    readonly item: ElementType;
    /** The options that are offered. */
    readonly options: readonly OptionType[];
    /** The index of the active one. */
    readonly active: number;
    /** Those near the view. */
    readonly view: OptionWindowType;
}): ReactNode {
    const { item, options, active, view } = input;
    const indexes = new Map(options.map(({ value }, index) => [value, index]));
    const longest = options.reduce(
        (best, { label }, index) =>
            label.length > (options[best] as OptionType).label.length
                ? index
                : best,
        0,
    );
    const stays = (index: number): boolean =>
        (index >= view.start && index < view.end) ||
        index === active ||
        index === longest;

    /** Goes through some children, and puts each run of far options together. */
    const walk = (nodes: ReactNode): ReactNode => {
        if (!Array.isArray(nodes)) return walkAll([nodes])[0];

        return walkAll(nodes as ReactNode[]);
    };
    const walkAll = (nodes: readonly ReactNode[]): ReactNode[] => {
        const kept: ReactNode[] = [];
        let from = -1;
        let count = 0;
        const endRun = (): void => {
            if (count > 0) {
                kept.push(
                    <OptionSpace
                        key={`space-${String(from)}`}
                        from={from}
                        count={count}
                        size={view.size}
                    />,
                );
            }
            count = 0;
        };
        for (const [place, node] of nodes.entries()) {
            const child = Array.isArray(node) ? node : fromServer(node);
            if (Array.isArray(child)) {
                endRun();
                kept.push(walkAll(child as ReactNode[]));
                continue;
            }
            if (
                !isValidElement<{
                    readonly value?: string;
                    readonly children?: ReactNode;
                }>(child)
            ) {
                endRun();
                kept.push(child as ReactNode);
                continue;
            }

            const key = child.key ?? `at-${String(place)}`;
            if (fromServer(child.type) !== item) {
                endRun();
                const inside = child.props.children;
                kept.push(
                    inside === undefined || typeof inside === "string"
                        ? cloneElement(child, { key })
                        : cloneElement(child, { key }, walk(inside)),
                );
                continue;
            }
            const index = indexes.get(child.props.value as string);
            // A search left it out.
            if (index === undefined) continue;
            if (stays(index)) {
                endRun();
                kept.push(cloneElement(child, { key }));
                continue;
            }
            if (count === 0) from = index;
            count += 1;
        }
        endRun();

        return kept;
    };

    return walk(input.children);
}
