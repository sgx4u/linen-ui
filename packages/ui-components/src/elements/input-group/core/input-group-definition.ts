/**
 * The styled InputGroup's Definition. The group has the look of an Input, and
 * the field inside has none.
 */

import { cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    inputClassName,
    inputProps,
} from "../../input/core/input-definition.js";
import type {
    InputSizeType,
    InputStateType,
    InputVariantType,
} from "../../input/core/input-definition.js";

/** Where an addon of an InputGroup is. */
export type InputGroupPlaceType = "start" | "end" | "top" | "bottom";

const inputGroupClasses = {
    // A button in it is less round than the group, unless the group is a pill.
    base: "relative flex flex-wrap items-center p-0 not-[.rounded-full]:[--button-corner:calc(var(--radius-md)/2)] has-focus-visible:border-primary has-focus-visible:ring-3 has-focus-visible:ring-ring has-focus-visible:outline-hidden has-aria-invalid:border-danger has-aria-invalid:ring-danger-light has-aria-invalid:inset-ring-danger has-[>:is(input,textarea):disabled]:opacity-50",
};

/** The focus of a group in a state keeps the color of the state. */
const inputGroupStateClasses: Record<InputStateType, string> = {
    none: "",
    success: "has-focus-visible:border-success has-focus-visible:ring-success-light has-focus-visible:inset-ring-success",
    warn: "has-focus-visible:border-warn has-focus-visible:ring-warn-light has-focus-visible:inset-ring-warn",
    danger: "has-focus-visible:border-danger has-focus-visible:ring-danger-light has-focus-visible:inset-ring-danger",
};

/** The Props of the InputGroup: the source of their values and defaults. */
export const inputGroupProps = {
    label: inputProps.label as typeof inputProps.label,
    before: { type: "text" },
    after: { type: "text" },
    name: { type: "text" },
    type: inputProps.type as typeof inputProps.type,
    placeholder: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The InputGroup: a field with a word, an icon or a button beside it, drawn as
 * one field. In a Page document what stands beside it is text.
 */
export const inputGroupDefinition: ComponentDefinitionType<
    typeof inputGroupProps
> = /* @__PURE__ */ defineComponent({
    name: "InputGroup",
    description: "A field with words before or after it, such as a unit.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        addon: { element: "div" },
        input: { element: "input" },
        textarea: { element: "textarea" },
    },
    children: [],
    props: inputGroupProps,
    nameProp: "label",
    classes: inputGroupClasses,
});

/**
 * Gives the classes of an InputGroup: those of an Input, and a ring that goes
 * around the group when the field inside has focus, or a control beside it by the
 * keys.
 *
 * @example
 * inputGroupClassName({ variant: "outline", size: "md", state: "none" });
 * @see {@link inputGroupDefinition} The Definition of the InputGroup.
 */
export function inputGroupClassName(input: {
    /** The Variant to draw. */
    readonly variant: InputVariantType;
    /** The size to draw. */
    readonly size: InputSizeType;
    /** The state to draw. */
    readonly state: InputStateType;
}): string {
    return cn(
        inputClassName(input),
        inputGroupClasses.base,
        input.variant === "border" &&
            "has-focus-visible:ring-0 has-focus-visible:inset-ring-1 has-focus-visible:inset-ring-primary",
        inputGroupStateClasses[input.state],
    );
}

/**
 * Gives the classes of an addon for the place it is in. One at the top or the
 * bottom takes a line of its own. Its words are as large as those of the group.
 *
 * @example
 * inputGroupAddonClassName("start");
 * @see {@link inputGroupClassName} Gives the classes of the group.
 */
export function inputGroupAddonClassName(place: InputGroupPlaceType): string {
    const places = {
        start: "order-1 ps-2.5",
        end: "order-3 pe-2.5",
        top: "order-first w-full px-2.5 pt-2",
        bottom: "order-last w-full px-2.5 pb-2",
    };

    return `flex cursor-text items-center gap-1.5 font-medium text-muted-foreground select-none ${places[place]}`;
}

/**
 * Gives the classes that take the look of a field away from the one inside a
 * group. The group draws its border and its focus ring. The least height is not
 * among them, because a field of several lines has one for its `rows`.
 *
 * @example
 * inputGroupFieldClassName();
 * @see {@link inputGroupClassName} Gives the classes of the group.
 */
export function inputGroupFieldClassName(): string {
    return "order-2 w-0 min-w-0 flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:outline-0 disabled:opacity-100";
}
