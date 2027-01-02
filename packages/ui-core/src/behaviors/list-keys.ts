/**
 * The keys of a list of controls, such as a menu or a row of tabs: which item
 * an arrow key goes to, and which one the typed letters name.
 */

import { isDrawn } from "./focusable.js";

/** What `indexOfKey` reads. */
export type ListKeyInputType = {
    /** The `key` of the event, such as `ArrowDown`. */
    readonly key: string;
    /** The index of the item the user is on, or -1 when there is none. */
    readonly current: number;
    /** How many items there are. */
    readonly count: number;
    /**
     * Which arrows move: up and down for `vertical`, left and right for
     * `horizontal`, and all four for `both`.
     *
     * @defaultValue `"vertical"`
     */
    readonly orientation?: "vertical" | "horizontal" | "both";
    /**
     * Whether the item after the last one is the first.
     *
     * @defaultValue `true`
     */
    readonly loop?: boolean;
    /**
     * Whether the page reads right to left, so the left arrow goes on.
     *
     * @defaultValue `false`
     */
    readonly rightToLeft?: boolean;
};

/**
 * Gives the index an arrow key, Home or End goes to, or `undefined` when the
 * key does not move in the list or the list is empty.
 *
 * With no current item, a key that goes on starts at the first item and one
 * that goes back at the last.
 *
 * @example
 * indexOfKey({ key: "ArrowDown", current: 2, count: 3 }); // 0
 * indexOfKey({ key: "Enter", current: 2, count: 3 }); // undefined
 * @see {@link focusByKey} Moves the focus too.
 */
export function indexOfKey({
    key,
    current,
    count,
    orientation = "vertical",
    loop = true,
    rightToLeft = false,
}: ListKeyInputType): number | undefined {
    if (count === 0) return undefined;
    if (key === "Home") return 0;
    if (key === "End") return count - 1;

    const steps: Record<string, number> = {
        ...(orientation === "horizontal" ? {} : { ArrowDown: 1, ArrowUp: -1 }),
        ...(orientation === "vertical"
            ? {}
            : {
                  ArrowRight: rightToLeft ? -1 : 1,
                  ArrowLeft: rightToLeft ? 1 : -1,
              }),
    };
    const step = steps[key];
    if (step === undefined) return undefined;
    if (current < 0) return step > 0 ? 0 : count - 1;

    const next = current + step;

    return loop
        ? (next + count) % count
        : Math.max(0, Math.min(count - 1, next));
}

/**
 * Moves focus between `items` when the event is an arrow key, Home or End, and
 * stops the page from scrolling by that key.
 *
 * An item that is disabled, by the attribute or by `aria-disabled`, is passed
 * over, and so is one that is hidden. Keys held with Ctrl, Alt or Meta are the browser's own and do nothing.
 *
 * @returns The item that has focus now, which is the same one at an end that does
 * not loop, or `undefined` when the key is not for the list.
 * @example
 * menu.addEventListener("keydown", (event) => {
 *     focusByKey(event, menu.querySelectorAll("[role=menuitem]"));
 * });
 * @see {@link indexOfKey} Gives the index alone.
 */
export function focusByKey(
    event: Pick<
        KeyboardEvent,
        "key" | "altKey" | "ctrlKey" | "metaKey" | "preventDefault"
    >,
    items: Iterable<HTMLElement>,
    options: Pick<ListKeyInputType, "orientation" | "loop"> = {},
): HTMLElement | undefined {
    if (event.altKey || event.ctrlKey || event.metaKey) return undefined;

    const enabled = [...items].filter(
        (item) =>
            !item.matches(":disabled, [aria-disabled=true]") && isDrawn(item),
    );
    const [first] = enabled;
    if (first === undefined) return undefined;

    const index = indexOfKey({
        ...options,
        key: event.key,
        current: enabled.indexOf(
            (first.getRootNode() as Document).activeElement as HTMLElement,
        ),
        count: enabled.length,
        rightToLeft: getComputedStyle(first).direction === "rtl",
    });
    if (index === undefined) return undefined;

    const next = enabled[index] as HTMLElement;
    event.preventDefault();
    next.focus();

    return next;
}

/** How long the typed letters stay one word, in milliseconds. */
const typingPause = 500;

/**
 * Makes a reader of the letters typed in a list. It gives the index of the item
 * they name, or `undefined` when the key types no character or no item fits.
 *
 * Letters typed within half a second are one word, compared with the start of
 * each label, with no regard to upper case. The same letter again goes to the
 * next item that starts with it. A space counts only inside a word, since it
 * chooses an item otherwise.
 *
 * @example
 * const indexOfTyping = createTypeahead();
 * list.addEventListener("keydown", (event) => {
 *     indexOfTyping({ event, labels: ["Copy", "Cut", "Paste"], current: 0 });
 * });
 * @see {@link focusByKey} Handles the arrow keys.
 */
export function createTypeahead(): (input: {
    /** The key press. */
    readonly event: Pick<
        KeyboardEvent,
        "key" | "altKey" | "ctrlKey" | "metaKey" | "timeStamp"
    >;
    /** The words of each item, in order. */
    readonly labels: readonly string[];
    /** The index of the item the user is on, or -1. */
    readonly current: number;
}) => number | undefined {
    let typed = "";
    let last = -Infinity;

    return ({ event, labels, current }) => {
        const { key, timeStamp } = event;
        if (event.altKey || event.ctrlKey || event.metaKey) return undefined;
        if (timeStamp - last > typingPause) typed = "";
        if ([...key].length !== 1 || (key === " " && typed === "")) {
            return undefined;
        }

        last = timeStamp;
        typed += key.toLowerCase();
        const same = [...typed].every((letter) => letter === typed[0]);
        const word = same ? (typed[0] as string) : typed;
        // The same letter goes on from the current item; a word may still be it.
        const start = Math.max(0, same ? current + 1 : current);
        const order = labels.map((_, index) => (start + index) % labels.length);

        return order.find((index) =>
            labels[index]?.trim().toLowerCase().startsWith(word),
        );
    };
}
