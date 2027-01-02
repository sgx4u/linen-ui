/**
 * What makes the browser check that a control with no field of its own has a
 * value.
 */

import type { ReactElement } from "react";

/**
 * Renders an unseen field that the browser checks when its form is sent, for a
 * control whose value is in hidden inputs, which take no `required`. It is not
 * sent, and no screen reader reads it: the control has `aria-required`.
 *
 * @example
 * {required && (
 *     <RequiredValue value={value} onFocus={() => button?.focus()} />
 * )}
 */
export function RequiredValue({
    value,
    form,
    disabled,
    onFocus,
}: {
    /** The value of the control, or an empty string. */
    readonly value: string;
    /** The id of the form it belongs to, when it is outside of it. */
    readonly form?: string | undefined;
    /** Whether the control is disabled, so that nothing is checked. */
    readonly disabled?: boolean | undefined;
    /** Gives focus to the control, when the browser finds no value. */
    readonly onFocus: () => void;
}): ReactElement {
    return (
        <input
            data-slot="required-value"
            aria-hidden="true"
            tabIndex={-1}
            required
            form={form}
            disabled={disabled}
            value={value}
            onChange={() => {}}
            onFocus={onFocus}
            className="pointer-events-none sr-only"
        />
    );
}
