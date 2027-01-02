/**
 * The styled Select's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";

/** An effect a Select can have, in its `effects` Prop. */
export type SelectEffectType = (typeof selectProps.effects.values)[number];

const selectClasses = {
    base: "flex w-full cursor-pointer items-center justify-between gap-2 text-start",
};

const optionLayerClasses = {
    base: "w-max min-w-(--anchor-width) rounded-xl p-0",
};

const optionListClasses = {
    base: "max-h-72 scroll-py-1 overflow-auto overscroll-contain p-1",
};

const optionGroupBoxClasses = {
    base: "not-first:mt-2",
};

const optionGroupClasses = {
    base: "sticky -top-1 z-1 bg-background px-2 py-1 text-xs font-medium text-muted-foreground",
};

const optionClasses = {
    base: "flex min-h-8 cursor-pointer items-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm select-none aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-muted-accent forced-colors:data-active:outline-2 forced-colors:data-active:-outline-offset-2 [[data-slot$=group-label]~&]:scroll-mt-7",
};

const optionEmptyClasses = {
    base: "py-6 text-center text-sm text-muted-foreground",
};

/** The Props of the Select: the source of their values and defaults. */
export const selectProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    placeholder: { type: "text", default: "Choose" },
    defaultValue: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    effects: { type: "text-list", values: ["stagger"] },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The Select: a button with the chosen option, which opens the list of all of
 * them.
 */
export const selectDefinition: ComponentDefinitionType<typeof selectProps> =
    /* @__PURE__ */ defineComponent({
        name: "Select",
        description: "Chooses one option of a list.",
        pattern: "static",
        parts: {
            root: { element: "button", role: "combobox", nameRequired: true },
            list: { element: "div", role: "listbox" },
            option: { element: "div", role: "option" },
        },
        props: selectProps,
        classes: selectClasses,
    });

/**
 * Gives the classes the button of a Select adds to those of an Input.
 *
 * @example
 * selectClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function selectClassName(): string {
    return classNameOf(selectClasses);
}

/**
 * Gives the classes the layer with the options adds to those of a Popover. It
 * is at least as wide as the field.
 *
 * @example
 * optionLayerClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function optionLayerClassName(): string {
    return classNameOf(optionLayerClasses);
}

/**
 * Gives the classes of the list of options.
 *
 * @example
 * optionListClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function optionListClassName(): string {
    return classNameOf(optionListClasses);
}

/**
 * Gives the classes of a group of options, which has space above it unless it is
 * the first.
 *
 * @example
 * optionGroupBoxClassName();
 * @see {@link optionGroupClassName} Gives the classes of the words above it.
 */
export function optionGroupBoxClassName(): string {
    return classNameOf(optionGroupBoxClasses);
}

/**
 * Gives the classes of the words above a group of options.
 *
 * @example
 * optionGroupClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function optionGroupClassName(): string {
    return classNameOf(optionGroupClasses);
}

/**
 * Gives the classes of one option. The one the keys are on is `data-active`.
 *
 * @example
 * optionClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function optionClassName(): string {
    return classNameOf(optionClasses);
}

/**
 * Gives the classes of the words shown when no option fits.
 *
 * @example
 * optionEmptyClassName();
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function optionEmptyClassName(): string {
    return classNameOf(optionEmptyClasses);
}

const selectPartClasses = {
    value: "min-w-0 flex-1 truncate",
    placeholder: "text-muted-foreground",
    arrow: "size-4 shrink-0 text-muted-foreground",
    // The space of the check, on an option without one.
    text: "min-w-0 flex-1 last:pe-6",
    label: "block truncate",
    description: "block text-xs text-muted-foreground",
    check: "ms-auto size-4 shrink-0",
} as const;

/**
 * Gives the classes of the pieces inside the field and inside an option.
 *
 * @example
 * selectPartClassName("value");
 * @see {@link selectDefinition} The Definition of the Select.
 */
export function selectPartClassName(
    part: keyof typeof selectPartClasses,
): string {
    return selectPartClasses[part];
}
