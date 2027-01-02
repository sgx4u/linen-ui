/**
 * The styled DateTimePicker's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";

const dateTimePickerClasses = {
    base: "flex flex-wrap items-center justify-center gap-4",
};

/** The Props of the DateTimePicker: the source of their values and defaults. */
export const dateTimePickerProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text", default: "Choose a day and a time" },
    defaultValue: { type: "text", format: "local-date-time" },
    min: { type: "text", format: "local-date-time" },
    max: { type: "text", format: "local-date-time" },
    locale: { type: "text", format: "locale", default: "en" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The DateTimePicker: a button with a day and a time, which opens a Calendar
 * and the hours and minutes.
 */
export const dateTimePickerDefinition: ComponentDefinitionType<
    typeof dateTimePickerProps
> = /* @__PURE__ */ defineComponent({
    name: "DateTimePicker",
    description: "Chooses a day and a time.",
    pattern: "static",
    parts: {
        root: { element: "button", role: "combobox", nameRequired: true },
    },
    props: dateTimePickerProps,
    classes: dateTimePickerClasses,
});

/**
 * Gives the classes of the box around the Calendar and the time.
 *
 * @example
 * dateTimePickerClassName();
 * @see {@link dateTimePickerDefinition} The Definition of the DateTimePicker.
 */
export function dateTimePickerClassName(): string {
    return classNameOf(dateTimePickerClasses);
}

const partClasses = {
    close: "mt-3 w-full",
    clear: "mt-3 w-full",
    typed: "mb-3 grid gap-1",
    // One line, so the layer keeps its height while the user types.
    typedDay: "truncate px-0.5 text-xs text-muted-foreground",
    typedDayFound: "font-medium text-foreground",
} as const;

/**
 * Gives the classes of one Part inside a picker of a day.
 *
 * @example
 * datePickerPartClassName("close");
 * @see {@link dateTimePickerDefinition} The Definition of the DateTimePicker.
 */
export function datePickerPartClassName(
    part: keyof typeof partClasses,
): string {
    return partClasses[part];
}
