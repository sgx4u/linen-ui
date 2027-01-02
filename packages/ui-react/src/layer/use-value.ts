/** The state of a control that its parent may hold instead. */

import { useState } from "react";

/**
 * Holds a value that is either the parent's or the Component's own, and returns
 * it with the function that asks for another.
 *
 * With `value` given, it is the parent's: asking only calls `onChange`. Without
 * it, the Component keeps the value itself, from `defaultValue` on, and calls
 * `onChange` too. Asking for the value it has does nothing.
 *
 * @returns The value, and the function that asks for another.
 * @example
 * const [open, setOpen] = useValue({
 *     value: props.open,
 *     defaultValue: false,
 *     onChange: props.onOpenChange,
 * });
 */
export function useValue<Value>(input: {
    /** The value of the parent, or `undefined` when it holds none. */
    readonly value: Value | undefined;
    /** The value to start with when the parent holds none. */
    readonly defaultValue: Value;
    /** Runs with each value that is asked for. */
    readonly onChange?: ((value: Value) => void) | undefined;
}): readonly [value: Value, ask: (next: Value) => void] {
    const [own, setOwn] = useState(input.defaultValue);
    const { value = own } = input;

    return [
        value,
        (next) => {
            if (Object.is(next, value)) return;

            if (input.value === undefined) setOwn(() => next);
            input.onChange?.(next);
        },
    ];
}
