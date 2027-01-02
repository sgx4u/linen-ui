/**
 * The styled Sortable, its items and the group that lets items move between
 * lists. Markup, classes, the keys and the wiring of the drag.
 */

import {
    createContext,
    useContext,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { GripVertical } from "lucide-react";
import { cn, isRtl } from "linen-ui";
import { isDrawn, Slot, useFormValue, usePointerFocus } from "linen-ui/react";
import {
    canMove,
    dragSortableItem,
    glideFrom,
    handleOf,
    itemsOf,
    readPlaces,
    readSortable,
} from "../core/sortable-drag.js";
import {
    sortableClassName,
    sortableHandleClassName,
    sortableItemClassName,
    sortableProps,
    type SortableGapType,
    type SortableOrientationType,
} from "../core/sortable-definition.js";
import {
    moveSortableItem,
    type SortableValuesType,
} from "../core/sortable-order.js";
import { Button } from "../../button/react/button.js";
import { nameFor } from "../../button/react/name-for.js";
import type {
    GhostButtonType,
    SmallIconButtonType,
} from "../../button/react/button-defaults.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** Where a moved item is, for the words that say it. */
export type SortablePlaceType = {
    /** Its place in its list, from 1. */
    readonly position: number;
    /** How many items its list has. */
    readonly total: number;
    /** The name of its list, in a SortableGroup only. */
    readonly list: string | undefined;
};

/** The words of a Sortable that only a screen reader gets. */
export type SortableLabelsType = {
    /** Describes how the keys move an item. */
    readonly instructions: string;
    /** Says that an item is lifted with the keys or the pointer. */
    readonly lifted: (place: SortablePlaceType) => string;
    /** Says where the keys moved the item. */
    readonly moved: (place: SortablePlaceType) => string;
    /** Says where the item was dropped. */
    readonly dropped: (place: SortablePlaceType) => string;
    /** Says that the item is back where it was. */
    readonly canceled: string;
};

/** Words where an item is. */
function at({ position, total, list }: SortablePlaceType): string {
    const place = `${String(position)} of ${String(total)}`;

    return list === undefined ? place : `${place} in ${list}`;
}

const english: SortableLabelsType = {
    instructions: "Press Space or Enter to lift, the arrows to move, Space or Enter to drop, Escape to cancel.",
    lifted: (place) => `Lifted, ${at(place)}`,
    moved: (place) => `Moved to ${at(place)}`,
    dropped: (place) => `Dropped at ${at(place)}`,
    canceled: "Move canceled",
};

/** What the lists under one root share. `null` is outside of one. */
type SortableStoreType = {
    readonly values: SortableValuesType;
    readonly disabled: boolean;
    readonly isGroup: boolean;
    /** The value of the item the keys hold. */
    readonly lifted: string | undefined;
    readonly instructionsId: string;
    readonly onKeyDown: (
        event: KeyboardEvent<HTMLElement>,
        value: string,
    ) => void;
    readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
    readonly onBlur: (item: HTMLElement, value: string) => void;
    /** Lifts the item, or drops it when it is lifted. */
    readonly toggle: (item: HTMLElement, value: string) => void;
};

const SortableContext = createContext<SortableStoreType | null>(null);

/** Gives the store of the root, or throws outside of one. */
function useSortableStore(part: string): SortableStoreType {
    const store = useContext(SortableContext);
    if (store === null) {
        throw new Error(`${part} must be inside a Sortable.`);
    }

    return store;
}

/**
 * Gives the values of one list of the SortableGroup or Sortable around. The list
 * of a Sortable outside of a group has the name `""`.
 *
 * @returns The values in their order. A list the root has no values for is empty.
 * @example
 * const count = useSortableValues("done").length;
 * @see {@link SortableGroup} The root that holds several lists.
 */
export function useSortableValues(list: string): readonly string[] {
    return useSortableStore("useSortableValues").values[list] ?? [];
}

/** Gives the element that holds the focus of an item. */
function grabOf(item: HTMLElement): HTMLElement {
    return handleOf(item) ?? item;
}

/** Gives the item of a value under a root, also in a list that is disabled. */
function findItem(root: HTMLElement, value: string): HTMLElement | undefined {
    return [...root.querySelectorAll<HTMLElement>("[data-sortable-item]")].find(
        (item) =>
            item.dataset["sortableItem"] === value &&
            item.closest("[data-sortable-root]") === root,
    );
}

/** Holds the state of the lists under one root and what moves their items. */
function useSortable({
    values,
    ask,
    disabled,
    isGroup,
    labels,
    rootRef,
}: {
    readonly values: SortableValuesType;
    readonly ask: (values: SortableValuesType) => void;
    readonly disabled: boolean;
    readonly isGroup: boolean;
    readonly labels: Partial<SortableLabelsType> | undefined;
    readonly rootRef: RefObject<HTMLElement | null>;
}): { readonly store: SortableStoreType; readonly hidden: ReactElement } {
    usePointerFocus();
    const words = { ...english, ...labels };
    const instructionsId = useId();
    const [message, setMessage] = useState("");
    const [lifted, setLifted] = useState<{
        readonly value: string;
        /** The list it was lifted from. */
        readonly list: string;
        /** Its place among the items of that list that can move. */
        readonly index: number;
    }>();
    const cancel = useRef<() => void>(undefined);
    // A drag outlives the render that started it.
    const latest = useRef({ values, ask });
    useLayoutEffect(() => {
        latest.current = { values, ask };
    });

    useLayoutEffect(() => {
        const root = rootRef.current as HTMLElement;
        const stop = new AbortController();
        // A finger that drags must not scroll the page as well.
        root.addEventListener(
            "touchmove",
            (event) => {
                if (root.hasAttribute("data-dragging")) event.preventDefault();
            },
            { passive: false, signal: stop.signal },
        );

        return () => {
            stop.abort();
            cancel.current?.();
        };
    }, [rootRef]);

    useLayoutEffect(() => {
        if (lifted === undefined) return undefined;

        const root = rootRef.current as HTMLElement;
        /** Drops it when the app took it away, or disabled its list. */
        const look = (): void => {
            const { values: now } = readSortable(root);
            if (!Object.values(now).flat().includes(lifted.value)) {
                setLifted(undefined);
            }
        };
        look();
        const changes = new MutationObserver(look);
        changes.observe(root, {
            subtree: true,
            childList: true,
            attributeFilter: ["data-sortable-disabled"],
        });

        return () => {
            changes.disconnect();
        };
    }, [lifted, values, rootRef]);

    /** Says where an item is. */
    const say = (
        word: (place: SortablePlaceType) => string,
        item: HTMLElement | undefined,
    ): void => {
        const list = item?.parentElement;
        if (!item || !list) return;

        const items = itemsOf(list);
        setMessage(
            word({
                position: items.indexOf(item) + 1,
                total: items.length,
                // A list always has its `label` as its name.
                list: isGroup ? (list.ariaLabel as string) : undefined,
            }),
        );
    };

    /** Changes the values at once, and lets the items slide to their places. */
    const commit = (
        root: HTMLElement,
        next: SortableValuesType,
        value: string,
    ): void => {
        const places = readPlaces(readSortable(root).lists);
        flushSync(() => {
            latest.current.ask({ ...latest.current.values, ...next });
        });
        const item = findItem(root, value);
        if (item) grabOf(item).focus();
        glideFrom(readSortable(root).lists, places);
    };

    /** Lifts an item for the keys, or drops it. */
    const toggle = (item: HTMLElement, value: string): void => {
        if (lifted?.value === value) {
            setLifted(undefined);
            say(words.dropped, item);

            return;
        }
        const root = item.closest("[data-sortable-root]") as HTMLElement;
        if (!canMove(item)) return;

        const list = (item.parentElement as HTMLElement).dataset[
            "sortableList"
        ] as string;
        const { values: now, fixed } = readSortable(root);
        const index = (now[list] as readonly string[])
            .filter((one) => !fixed.has(one))
            .indexOf(value);
        setLifted({ value, list, index });
        say(words.lifted, item);
    };

    /** Moves the lifted item a step for one of the arrow keys, Home or End. */
    const step = (event: KeyboardEvent<HTMLElement>, value: string): void => {
        const item = event.currentTarget;
        const list = item.parentElement as HTMLElement;
        // It may have been disabled after the lift.
        if (!canMove(item)) return;

        const root = item.closest<HTMLElement>("[data-sortable-root]") as HTMLElement;
        const { lists, values: now, fixed } = readSortable(root);
        const name = list.dataset["sortableList"] as string;
        const movable = (now[name] as readonly string[]).filter(
            (one) => !fixed.has(one),
        );
        const index = movable.indexOf(value);
        const orientation = list.dataset["orientation"];
        const sign = isRtl(list) ? -1 : 1;
        const items = itemsOf(list);
        const columns = items.filter(
            (one) => one.offsetTop === items[0]?.offsetTop,
        ).length;
        const across = { ArrowLeft: -sign, ArrowRight: sign }[event.key] ?? 0;
        const down = { ArrowUp: -1, ArrowDown: 1 }[event.key] ?? 0;
        let to =
            orientation === "vertical"
                ? index + down
                : orientation === "horizontal"
                  ? index + across
                  : index + across + down * columns;
        let listStep =
            orientation === "vertical"
                ? across
                : orientation === "horizontal"
                  ? down
                  : 0;
        // Past the first or last row of a grid is the list before or after. Over a
        // last row that is too short, it is the end of this list first.
        const isLastRow =
            Math.floor(index / columns) ===
            Math.floor((movable.length - 1) / columns);
        if (
            orientation === "grid" &&
            (to < 0 || (to >= movable.length && isLastRow))
        ) {
            listStep = down;
        }
        if (event.key === "Home") to = 0;
        if (event.key === "End") to = movable.length - 1;

        const next = lists[lists.indexOf(list) + listStep];
        const target =
            listStep !== 0 && next
                ? (next.dataset["sortableList"] as string)
                : name;
        const moved = moveSortableItem({
            values: now,
            value,
            list: target,
            index: target === name ? to : index,
            fixed,
        });
        if (moved === now) return;

        commit(root, moved, value);
        say(words.moved, findItem(root, value));
    };

    const store: SortableStoreType = {
        values,
        disabled,
        isGroup,
        lifted: lifted?.value,
        instructionsId,
        toggle,
        onPointerDown(event) {
            const item = event.currentTarget;
            const root = item.closest("[data-sortable-root]") as HTMLElement;
            const value = item.dataset["sortableItem"] as string;

            cancel.current = dragSortableItem({
                root,
                item,
                event: event.nativeEvent,
                onStart() {
                    setLifted(undefined);
                    say(words.lifted, item);
                },
                onDrop(next) {
                    flushSync(() => {
                        latest.current.ask({
                            ...latest.current.values,
                            ...next,
                        });
                    });
                },
                onEnd(isDropped) {
                    if (isDropped) say(words.dropped, findItem(root, value));
                    else setMessage(words.canceled);
                },
            });
        },
        onKeyDown(event, value) {
            const item = event.currentTarget;
            if (event.target !== grabOf(item)) return;

            if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                if (!event.repeat) toggle(item, value);

                return;
            }
            if (lifted?.value !== value) return;

            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setLifted(undefined);
                if (!canMove(item)) return;

                const root = item.closest("[data-sortable-root]") as HTMLElement;
                const { values: now, fixed } = readSortable(root);
                // Its first list may be gone.
                if (now[lifted.list]) {
                    const back = moveSortableItem({
                        ...lifted,
                        values: now,
                        fixed,
                    });
                    if (back !== now) commit(root, back, value);
                }
                setMessage(words.canceled);
            } else if (
                !(event.altKey || event.ctrlKey || event.metaKey) &&
                /^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(event.key)
            ) {
                event.preventDefault();
                step(event, value);
            }
        },
        onBlur(item, value) {
            if (lifted?.value !== value) return;

            const root = item.closest<HTMLElement>("[data-sortable-root]") as HTMLElement;
            // A move takes the item out and puts it back, with the focus.
            queueMicrotask(() => {
                const now = findItem(root, value);
                if (now?.contains(document.activeElement)) return;

                setLifted(undefined);
                say(words.dropped, now);
            });
        },
    };

    return {
        store,
        hidden: (
            <>
                <VisuallyHidden
                    data-slot="sortable-instructions"
                    id={instructionsId}
                    hidden
                >
                    {words.instructions}
                </VisuallyHidden>
                <VisuallyHidden data-slot="sortable-status" role="status">
                    {message}
                </VisuallyHidden>
            </>
        ),
    };
}

/** The children of a list: elements, or a function of its values. */
export type SortableChildrenType =
    ReactNode | ((values: readonly string[]) => ReactNode);

/**
 * The props of Sortable, and every other one of its `ul`. The children are
 * SortableItems in the order of the values.
 */
export type SortablePropsType = Omit<
    ComponentPropsWithRef<"ul">,
    "children"
> & {
    /** The accessible name of the list. */
    readonly label: string;
    /**
     * The values of the items in their order. The app draws the items in this
     * order. In a SortableGroup the group holds them.
     */
    readonly values?: readonly string[] | undefined;
    /**
     * The values to start with when the app holds none. Give `children` as a
     * function then, so the items are drawn in the order.
     */
    readonly defaultValues?: readonly string[] | undefined;
    /**
     * Runs with the new order, after a drop or a step of the keys, and on a reset
     * of its form.
     */
    readonly onValuesChange?: ((values: readonly string[]) => void) | undefined;
    /**
     * The name of this list in the values of its SortableGroup. Outside of a
     * group it is not used.
     */
    readonly list?: string | undefined;
    /**
     * How the items are laid out: `vertical`, `horizontal`, which wraps, or
     * `grid`.
     *
     * @defaultValue `"vertical"`
     */
    readonly orientation?: SortableOrientationType | undefined;
    /**
     * The space between the items: `xs`, `sm`, `md`, `lg` or `xl`.
     *
     * @defaultValue `"md"`
     */
    readonly gap?: SortableGapType | undefined;
    /**
     * Whether no item moves, in or out.
     *
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** Words only a screen reader gets. In a group, the group holds them. */
    readonly labels?: Partial<SortableLabelsType> | undefined;
    /** The items, or a function that draws them from the values. */
    readonly children?: SortableChildrenType;
};

/**
 * Renders a list whose items are reordered by dragging them or with the keys.
 *
 * The pointer drags an item, or its SortableHandle when it has one. A finger
 * drags a handle at once, and holds an item without one for a moment first. With
 * the keys, Space or Enter lifts the focused item or handle, the arrows move it,
 * Space or Enter drops it, and Escape puts it back. A live region says where it
 * is. The values change on a drop, and on each step of the keys. In a disabled
 * `fieldset` no item moves. A Sortable inside an item is a list of its own, also
 * in a SortableGroup.
 *
 * @example
 * const [order, setOrder] = useState<readonly string[]>(["intro", "usage"]);
 *
 * <Sortable label="Sections" values={order} onValuesChange={setOrder}>
 *     {order.map((id) => (
 *         <SortableItem key={id} value={id}>{id}</SortableItem>
 *     ))}
 * </Sortable>
 * @see {@link SortableGroup} Lets items move between lists.
 */
export function Sortable(props: SortablePropsType): ReactElement {
    const store = useContext(SortableContext);
    const isInItem = useContext(ItemContext) !== null;

    return store?.isGroup && !isInItem ? (
        <SortableList {...props} store={store} />
    ) : (
        <SortableAlone {...props} />
    );
}

/** Renders a Sortable that is the root of itself. */
function SortableAlone({
    values,
    defaultValues,
    onValuesChange,
    disabled = sortableProps.disabled.default,
    labels,
    ref,
    ...props
}: SortablePropsType): ReactElement {
    const root = useRef<HTMLUListElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => root.current as HTMLUListElement,
        [],
    );
    const [own, ask, resets] = useFormValue<SortableValuesType>({
        value: values === undefined ? undefined : { "": values },
        defaultValue: { "": defaultValues ?? [] },
        onChange: (next) => onValuesChange?.(next[""] as readonly string[]),
    });
    const { store, hidden } = useSortable({
        values: own,
        ask,
        disabled,
        isGroup: false,
        labels,
        rootRef: root,
    });

    return (
        <SortableContext value={store}>
            <Slot ref={resets}>
                <SortableList
                    {...props}
                    list=""
                    ref={root}
                    store={store}
                    data-sortable-root=""
                />
            </Slot>
            {hidden}
        </SortableContext>
    );
}

/** Renders the `ul` of one list. */
function SortableList({
    label,
    list = "",
    orientation = sortableProps.orientation.default,
    gap = sortableProps.gap.default,
    disabled = sortableProps.disabled.default,
    "aria-label": ariaLabel = label,
    className,
    children,
    store,
    values: _values,
    defaultValues: _defaultValues,
    onValuesChange: _onValuesChange,
    labels: _labels,
    ...props
}: SortablePropsType & {
    readonly store: SortableStoreType;
}): ReactElement {
    const isDisabled = disabled || store.disabled;

    return (
        <ul
            data-slot="sortable"
            {...props}
            className={cn(sortableClassName({ orientation, gap }), className)}
            aria-label={ariaLabel}
            data-sortable-list={list}
            data-orientation={orientation}
            data-sortable-disabled={isDisabled ? "" : undefined}
        >
            {/* In a group, one list may be disabled alone. */}
            <SortableContext value={{ ...store, disabled: isDisabled }}>
                {typeof children === "function"
                    ? children(store.values[list] ?? [])
                    : children}
            </SortableContext>
        </ul>
    );
}

/**
 * The props of SortableGroup, and every other one of its `div`. The children are
 * Sortables with a `list` prop, with anything around them.
 */
export type SortableGroupPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The values of the items of each list, by the name of the list. The app
     * draws the items of each list in this order.
     */
    readonly values?: SortableValuesType | undefined;
    /** The values to start with when the app holds none. */
    readonly defaultValues?: SortableValuesType | undefined;
    /**
     * Runs with the values of every list, after a drop or a step of the keys, and
     * on a reset of its form.
     */
    readonly onValuesChange?:
        ((values: SortableValuesType) => void) | undefined;
    /**
     * Whether no item moves.
     *
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** Words only a screen reader gets. */
    readonly labels?: Partial<SortableLabelsType> | undefined;
};

/**
 * Renders a `div` around several Sortables whose items move between them.
 *
 * Each Sortable in it has a `list` prop, its name in `values`. An item is dragged
 * to another list, an empty one too, and the arrows across a vertical list move
 * a lifted item to the list beside it.
 *
 * @example
 * <SortableGroup defaultValues={{ todo: ["write"], done: [] }}>
 *     {["todo", "done"].map((list) => (
 *         <Sortable key={list} list={list} label={list}>
 *             {(values) =>
 *                 values.map((id) => (
 *                     <SortableItem key={id} value={id}>{id}</SortableItem>
 *                 ))
 *             }
 *         </Sortable>
 *     ))}
 * </SortableGroup>
 * @see {@link Sortable} One list.
 */
export function SortableGroup({
    values,
    defaultValues = {},
    onValuesChange,
    disabled = sortableProps.disabled.default,
    labels,
    children,
    ref,
    ...props
}: SortableGroupPropsType): ReactElement {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref ?? null, () => root.current as HTMLDivElement, []);
    const [own, ask, resets] = useFormValue<SortableValuesType>({
        value: values,
        defaultValue: defaultValues,
        onChange: onValuesChange,
    });
    const { store, hidden } = useSortable({
        values: own,
        ask,
        disabled,
        isGroup: true,
        labels,
        rootRef: root,
    });

    return (
        <SortableContext value={store}>
            <Slot ref={resets}>
                <div
                    data-slot="sortable-group"
                    {...props}
                    ref={root}
                    data-sortable-root=""
                >
                    {/* The group may be in an item, and its lists are not. */}
                    <ItemContext value={null}>{children}</ItemContext>
                    {hidden}
                </div>
            </Slot>
        </SortableContext>
    );
}

/** What an item shares with its handle. */
const ItemContext = createContext<{
    readonly value: string;
    readonly disabled: boolean;
    readonly setHasHandle: (has: boolean) => void;
} | null>(null);

/** The props of SortableItem, and every other one of its `li`. */
export type SortableItemPropsType = Omit<
    ComponentPropsWithRef<"li">,
    "value"
> & {
    /** What the values hold for this item. It is unique under its root. */
    readonly value: string;
    /**
     * Whether it keeps its place: it is not dragged, and the others move around
     * it.
     *
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/**
 * Renders one item of a Sortable as an `li`. Without a SortableHandle inside it,
 * the whole item is dragged and takes focus. Controls inside it keep their own
 * presses and keys.
 *
 * @example
 * <SortableItem value="intro">Introduction</SortableItem>
 * @see {@link SortableHandle} The only place that drags an item that has one.
 */
export function SortableItem({
    value,
    disabled = false,
    className,
    onPointerDown,
    onKeyDown,
    onBlur,
    ...props
}: SortableItemPropsType): ReactElement {
    const store = useSortableStore("SortableItem");
    const [hasHandle, setHasHandle] = useState(false);
    const isGrab = !hasHandle && !disabled && !store.disabled;

    return (
        <ItemContext value={{ value, disabled, setHasHandle }}>
            <li
                data-slot="sortable-item"
                tabIndex={isGrab ? 0 : undefined}
                aria-describedby={isGrab ? store.instructionsId : undefined}
                // A Drawer around it does not move with the item.
                data-swipe={isGrab ? "off" : undefined}
                {...props}
                className={cn(sortableItemClassName(), className)}
                data-sortable-item={value}
                data-sortable-fixed={disabled ? "" : undefined}
                data-sortable-grab={isGrab ? "" : undefined}
                data-state={store.lifted === value ? "lifted" : undefined}
                onPointerDown={(event) => {
                    onPointerDown?.(event);
                    store.onPointerDown(event);
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    store.onKeyDown(event, value);
                }}
                onBlur={(event) => {
                    onBlur?.(event);
                    store.onBlur(event.currentTarget, value);
                }}
            />
        </ItemContext>
    );
}

/** The props of SortableHandle, and most of those of its Button. */
export type SortableHandlePropsType = Omit<
    ComponentPropsWithRef<typeof Button>,
    "asChild" | "variant" | "size" | "label" | "aria-label"
> &
    GhostButtonType &
    SmallIconButtonType & {
        /**
         * The accessible name of the button, with the name of the item in it.
         *
         * @defaultValue `"Move"`, or the words of its own children
         */
        readonly label?: string | undefined;
    };

/**
 * Renders the button that drags its SortableItem, with a grip unless it has
 * other children. With it, only it drags the item and takes the keys.
 *
 * @example
 * <SortableItem value="intro">
 *     <SortableHandle label="Move Introduction" />
 *     Introduction
 * </SortableItem>
 * @see {@link SortableItem} The item it moves.
 */
export function SortableHandle({
    label,
    variant = "ghost",
    size = "icon-sm",
    className,
    children,
    disabled,
    onClickCapture,
    ...props
}: SortableHandlePropsType): ReactElement {
    const store = useSortableStore("SortableHandle");
    const item = useContext(ItemContext);
    if (item === null) {
        throw new Error("SortableHandle must be inside a SortableItem.");
    }
    const { setHasHandle } = item;
    useLayoutEffect(() => {
        setHasHandle(true);

        return () => {
            setHasHandle(false);
        };
    }, [setHasHandle]);
    const isDisabled = disabled || item.disabled || store.disabled;

    return (
        <Button
            data-slot="sortable-handle"
            aria-describedby={store.instructionsId}
            data-swipe={isDisabled ? undefined : "off"}
            {...props}
            variant={variant}
            size={size}
            disabled={isDisabled}
            className={cn(sortableHandleClassName(), className)}
            aria-label={label?.trim() ? label : nameFor(children, "Move")}
            data-sortable-handle=""
            onClickCapture={(event) => {
                onClickCapture?.(event);
                // A screen reader presses it with no key and no pointer.
                const li = event.currentTarget.closest("li") as HTMLLIElement;
                if (event.detail === 0) store.toggle(li, item.value);
            }}
        >
            {isDrawn(children) ? children : <GripVertical aria-hidden="true" />}
        </Button>
    );
}
