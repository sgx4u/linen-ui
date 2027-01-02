/**
 * The module of the Sortable: its items, from a list of words. A Sortable Node in
 * a Page document renders through it.
 */

import { isEqualArray } from "@sgx4u/array";
import { useState, type ReactElement } from "react";
import { Slot, useFormReset } from "linen-ui/react";
import {
    Sortable,
    SortableHandle,
    SortableItem,
    type SortablePropsType,
} from "../../../elements/sortable/react/sortable.js";

/** The Props of a `SortableModule`: those of a `Sortable`, and its items. */
export type SortableModulePropsType = Omit<
    SortablePropsType,
    "children" | "values" | "defaultValues" | "list"
> & {
    /**
     * The words of the items, in their order. One that is given twice is one
     * item.
     */
    readonly options: readonly string[];
    /** The name the words are sent under in a form, in their order. */
    readonly name?: string | undefined;
    /**
     * The accessible name of the handle of an item, from its words.
     * @defaultValue `(value) => `Move ${value}``
     */
    readonly moveLabel?: ((value: string) => string) | undefined;
    /**
     * How it stands: `none` or `danger`, which a `FieldControl` gives with an
     * error. It is in `data-status`, for a style of your own.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
};

/**
 * Renders a list whose items are put in another order by dragging them or with
 * the keys.
 *
 * A new order of `options` shows while the visitor has moved nothing. After a
 * move the order of the visitor stays, and an item that is added comes last,
 * until `options` has that same order or the form around it is reset.
 *
 * @example
 * <SortableModule label="Sections" options={["Introduction", "Installation"]} />
 * @see {@link Sortable} Draws items of yours.
 */
export function SortableModule({
    options,
    name,
    moveLabel = (value) => `Move ${value}`,
    onValuesChange,
    state = "none",
    ...props
}: SortableModulePropsType): ReactElement {
    const given = [...new Set(options)];
    /** The order of the visitor, or `undefined` when nothing is moved. */
    const [moved, setMoved] = useState<readonly string[]>();
    const resets = useFormReset(() => {
        setMoved(undefined);
        onValuesChange?.(given);
    });
    // The order is of the visitor, and what is in the list is of the parent.
    const shown = [
        ...new Set([
            ...(moved ?? []).filter((value) => given.includes(value)),
            ...given,
        ]),
    ];
    // An item that is away for now keeps its place, so it has to be back first.
    if (
        moved?.every((value) => given.includes(value)) === true &&
        isEqualArray({ first: shown, second: given })
    ) {
        setMoved(undefined);
    }

    return (
        <Slot ref={resets}>
            <Sortable
                data-status={state}
                {...props}
                values={shown}
                onValuesChange={(values) => {
                    setMoved(values);
                    onValuesChange?.(values);
                }}
            >
                {(values) =>
                    values.map((value) => (
                        <SortableItem
                            key={value}
                            value={value}
                            className="flex items-center gap-2 border bg-card p-1.5 ps-3 text-sm"
                        >
                            <span className="min-w-0 flex-1 wrap-anywhere">
                                {value}
                            </span>
                            <SortableHandle label={moveLabel(value)} />
                            {name !== undefined && props.disabled !== true && (
                                <input
                                    type="hidden"
                                    name={name}
                                    value={value}
                                />
                            )}
                        </SortableItem>
                    ))
                }
            </Sortable>
        </Slot>
    );
}
