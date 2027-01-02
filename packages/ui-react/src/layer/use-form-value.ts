/** The value of a form control, which a reset of its form takes back. */

import type { RefCallback } from "react";
import { useFormReset } from "./use-form-reset.js";
import { useValue } from "./use-value.js";

/**
 * Holds the value of a control as `useValue` does, and takes it back to
 * `defaultValue` when the form around it is reset. A value of the parent stays:
 * the parent hears `onReset` of its form.
 *
 * @returns The value, the function that asks for another, and the `ref` for the
 * field, or for a box that has one in it.
 * @example
 * const [value, setValue, resets] = useFormValue({
 *     value: props.value,
 *     defaultValue: "",
 *     onChange: props.onValueChange,
 * });
 *
 * return <input ref={resets} type="hidden" name={props.name} value={value} />;
 * @see {@link useValue} For a value that no form has, such as what is open.
 */
export function useFormValue<Value>(input: {
    /** The value of the parent, or `undefined` when it holds none. */
    readonly value: Value | undefined;
    /** The value to start with when the parent holds none. */
    readonly defaultValue: Value;
    /** Runs with each value that is asked for. */
    readonly onChange?: ((value: Value) => void) | undefined;
    /** Runs on a reset too, to drop what is typed and not taken yet. */
    readonly onReset?: (() => void) | undefined;
}): readonly [
    value: Value,
    ask: (next: Value) => void,
    resets: RefCallback<HTMLElement>,
] {
    const [value, ask] = useValue(input);
    const resets = useFormReset(() => {
        input.onReset?.();
        if (input.value === undefined) ask(input.defaultValue);
    });

    return [value, ask, resets];
}
