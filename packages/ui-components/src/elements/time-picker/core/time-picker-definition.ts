/**
 * The styled TimePicker's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";

// The band behind the row in the middle is one for all the columns.
const timePickerClasses = {
    base: "relative isolate flex w-max before:absolute before:inset-x-0 before:top-16 before:-z-1 before:h-8 before:rounded-md before:bg-muted-light forced-colors:before:border",
};

// The first and the last number reach the middle too. The ends fade out, so the
// focus outline is on the box around the column.
const timeColumnClasses = {
    base: "relative h-40 w-14 snap-y snap-mandatory scrollbar-none overflow-y-auto overscroll-contain mask-[linear-gradient(transparent,black_40%,black_60%,transparent)] py-16 outline-hidden",
};

const timeOptionClasses = {
    base: "flex h-8 cursor-pointer snap-center items-center justify-center text-sm text-muted-foreground tabular-nums select-none hover:text-foreground aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-selected:font-semibold aria-selected:text-foreground forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText]",
};

/** The Props of the TimePicker: the source of their values and defaults. */
export const timePickerProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text", default: "Choose a time" },
    defaultValue: { type: "text", format: "time" },
    min: { type: "text", format: "time" },
    max: { type: "text", format: "time" },
    hour12: { type: "boolean", default: false },
    seconds: { type: "boolean", default: false },
    minuteStep: { type: "number", min: 1, max: 60, whole: true },
    view: { type: "enum", values: ["wheel", "stepper"], default: "wheel" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The TimePicker: a field to type a time in, with a button that opens the hours
 * and the minutes to choose from.
 */
export const timePickerDefinition: ComponentDefinitionType<
    typeof timePickerProps
> = /* @__PURE__ */ defineComponent({
    name: "TimePicker",
    description: "Chooses a time of day.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group", nameRequired: true },
        column: { element: "div", role: "listbox" },
        option: { element: "div", role: "option" },
    },
    props: timePickerProps,
    classes: timePickerClasses,
});

/**
 * Gives the classes of the box around the columns of a time.
 *
 * @example
 * timePickerClassName();
 * @see {@link timePickerDefinition} The Definition of the TimePicker.
 */
export function timePickerClassName(): string {
    return classNameOf(timePickerClasses);
}

/**
 * Gives the classes of one column, such as the hours.
 *
 * @example
 * timeColumnClassName();
 * @see {@link timePickerDefinition} The Definition of the TimePicker.
 */
export function timeColumnClassName(): string {
    return classNameOf(timeColumnClasses);
}

/**
 * Gives the classes of one hour, minute or second.
 *
 * @example
 * timeOptionClassName();
 * @see {@link timePickerDefinition} The Definition of the TimePicker.
 */
export function timeOptionClassName(): string {
    return classNameOf(timeOptionClasses);
}

const partClasses = {
    trigger: "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
    text: "min-w-0 flex-1 truncate",
    placeholder: "text-muted-foreground",
    content: "min-w-0 p-2",
} as const;

/**
 * Gives the classes of one Part of the button of a picker and of its layer.
 *
 * @example
 * pickerPartClassName("content");
 * @see {@link timePickerDefinition} The Definition of the TimePicker.
 */
export function pickerPartClassName(part: keyof typeof partClasses): string {
    return partClasses[part];
}

const timePartClasses = {
    field: "group/time cursor-text flex-nowrap gap-1 ps-2.5 pe-1.5 has-disabled:opacity-50",
    segments: "flex flex-1 items-center",
    // A field that has no time shows its placeholder until focus is in it.
    empty: "opacity-0 group-focus-within/time:opacity-100",
    placeholder: "pointer-events-none absolute inset-s-3 max-w-[calc(100%-3.25rem)] truncate text-muted-foreground group-focus-within/time:hidden",
    segment: "box-content w-[2ch] cursor-pointer rounded-[calc(var(--radius-md)/2)] bg-transparent px-0.5 text-center tabular-nums caret-transparent outline-hidden selection:bg-transparent placeholder:text-muted-foreground focus:bg-primary focus:text-primary-foreground focus:selection:text-primary-foreground focus:placeholder:text-primary-foreground forced-colors:focus:outline-2",
    half: "ms-1 w-auto",
    column: "relative rounded-md has-focus-visible:after:pointer-events-none has-focus-visible:after:absolute has-focus-visible:after:inset-x-0.5 has-focus-visible:after:top-16 has-focus-visible:after:h-8 has-focus-visible:after:rounded-md has-focus-visible:after:border-2 has-focus-visible:after:border-primary",
    stepper: "flex w-max items-center",
    step: "flex flex-col items-center gap-0.5",
    digits: "rounded-md px-1.5 py-0.5 text-2xl font-semibold",
    halfDigits: "ms-0 min-w-9 text-lg leading-8",
    colon: "text-2xl font-semibold text-muted-foreground",
} as const;

/**
 * Gives the classes of one Part of the field a time is typed in, of the box of
 * a column and of the TimeStepper.
 *
 * @example
 * timePartClassName("segment");
 * @see {@link timePickerDefinition} The Definition of the TimePicker.
 */
export function timePartClassName(part: keyof typeof timePartClasses): string {
    return timePartClasses[part];
}
