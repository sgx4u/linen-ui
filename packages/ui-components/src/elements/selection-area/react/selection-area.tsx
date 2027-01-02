/**
 * The styled SelectionArea and its item. Markup, classes and the
 * wiring of the Area selection Behavior.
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
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { usePointerFocus } from "linen-ui/react";
import { bindAreaSelection } from "../core/area-selection.js";
import {
    selectionAreaBoxClassName,
    selectionAreaClassName,
    selectionAreaItemClassName,
} from "../core/selection-area-definition.js";

/**
 * The props of SelectionArea, and every other one of its `div`. The children are
 * SelectionAreaItems, with anything around them.
 */
export type SelectionAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-multiselectable" | "aria-activedescendant"
> & {
    /** The accessible name of the listbox. */
    readonly label: string;
    /** The ids of the picked items. */
    readonly picked: readonly string[];
    /**
     * Called with the next picked ids: those of no item on the page first,
     * then the rest in the order of the page.
     */
    readonly onPickedChange: (picked: readonly string[]) => void;
    /**
     * Whether nothing can be picked. A screen reader can still read the items.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/**
 * The props of SelectionAreaItem, and every other one of its `div`. The children
 * are the content of the item, which also names it.
 */
export type SelectionAreaItemPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "id" | "role" | "aria-selected"
> & {
    /** What `picked` holds for this item. It is unique in its area. */
    readonly id: string;
};

/** What a SelectionArea shares with its items. `null` is outside of one. */
const SelectionContext = createContext<{
    /** The prefix that makes an item's DOM id unique on the page. */
    readonly areaId: string;
    /** The ids of the picked items, as a set: every item looks itself up. */
    readonly picked: ReadonlySet<string>;
    /** The item the keys act on, or `undefined` before there is one. */
    readonly current: string | undefined;
    /** Told the id of the current item while that item is on the page. */
    readonly setDrawn: (id: string | undefined) => void;
} | null>(null);

/**
 * Renders a listbox of which many items can be picked: by a press, by a
 * range with Shift, by a rectangle that a mouse or pen drags from empty
 * space, or by the keys. The rectangle shows while it is dragged.
 *
 * The app keeps the picked ids: `picked` says what is selected, and nothing
 * changes until the app passes new ids after `onPickedChange`. `aria-activedescendant`
 * names the item the keys act on.
 *
 * A listbox holds options and groups only. Put items that belong together in an
 * element with `role="group"` and a name. Put a control beside the area: one
 * inside keeps its own presses and keys, but a screen reader may leave it out.
 * With no item to pick, draw words in place of the area.
 *
 * @decision While that item is off the page no item is named, because the id
 * would lead a screen reader to nothing.
 * @decision Enter presses the current item, as Space does.
 * @example
 * const [picked, setPicked] = useState<readonly string[]>([]);
 *
 * <SelectionArea label="Files" picked={picked} onPickedChange={setPicked}>
 *     <SelectionAreaItem id="a">Report</SelectionAreaItem>
 * </SelectionArea>
 * @see {@link SelectionAreaItem} One item that can be picked.
 */
export function SelectionArea({
    label,
    picked,
    onPickedChange,
    disabled = false,
    "aria-label": ariaLabel = label,
    className,
    tabIndex = 0,
    ref,
    children,
    ...props
}: SelectionAreaPropsType): ReactElement {
    usePointerFocus();
    const region = useRef<HTMLDivElement>(null);
    const box = useRef<HTMLDivElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => region.current as HTMLDivElement,
        [],
    );
    const areaId = useId();
    const [current, setCurrent] = useState<string>();
    const [drawn, setDrawn] = useState<string>();
    // Read through a ref, so a change does not end the drag that made it.
    const latest = useRef({ picked, onPickedChange });
    useLayoutEffect(() => {
        latest.current = { picked, onPickedChange };
    });

    useLayoutEffect(
        () =>
            // It reads `aria-disabled` itself, and keeps its place meanwhile.
            bindAreaSelection({
                region: region.current as HTMLDivElement,
                box: box.current as HTMLDivElement,
                picked: () => latest.current.picked,
                onPick(ids) {
                    latest.current.onPickedChange(ids);
                },
                onCurrent: setCurrent,
            }),
        [],
    );

    return (
        <SelectionContext
            value={{ areaId, picked: new Set(picked), current, setDrawn }}
        >
            <div
                data-slot="selection-area"
                // A drag here is not one of a Carousel or a Drawer around it.
                data-swipe="off"
                {...props}
                ref={region}
                className={cn(selectionAreaClassName(), className)}
                role="listbox"
                aria-multiselectable="true"
                aria-label={ariaLabel}
                aria-activedescendant={
                    drawn === undefined ? undefined : areaId + drawn
                }
                aria-disabled={disabled || undefined}
                tabIndex={disabled ? -1 : tabIndex}
            >
                {children}
                <div
                    data-slot="selection-area-box"
                    ref={box}
                    className={selectionAreaBoxClassName()}
                    aria-hidden="true"
                    hidden
                />
            </div>
        </SelectionContext>
    );
}

/**
 * Renders one item of a SelectionArea as an `option`.
 *
 * Its content is its accessible name, and `aria-selected` says whether
 * `id` is picked. Place it inside a SelectionArea; outside one it is never
 * selected.
 *
 * @example
 * <SelectionAreaItem id="a">Report</SelectionAreaItem>
 * @see {@link SelectionArea} The listbox that holds the items.
 */
export function SelectionAreaItem({
    id,
    className,
    ...props
}: SelectionAreaItemPropsType): ReactElement {
    const area = useContext(SelectionContext);
    const isCurrent = area?.current === id;
    const setDrawn = area?.setDrawn;

    useLayoutEffect(() => {
        if (!isCurrent) return undefined;

        setDrawn?.(id);

        return () => {
            setDrawn?.(undefined);
        };
    }, [id, isCurrent, setDrawn]);

    return (
        <div
            data-slot="selection-area-item"
            {...props}
            id={(area?.areaId ?? "") + id}
            className={cn(selectionAreaItemClassName(), className)}
            data-area-item={id}
            data-current={isCurrent || undefined}
            role="option"
            aria-selected={area?.picked.has(id) ?? false}
        />
    );
}
