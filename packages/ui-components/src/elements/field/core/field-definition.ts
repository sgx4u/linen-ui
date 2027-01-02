/**
 * The styled Field's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** What the words under a field are: a `hint`, or an `error` in its value. */
export type FieldMessageKindType = keyof typeof fieldMessageKindClasses;

const fieldClasses = {
    base: "flex w-full flex-col gap-1.5",
};

const fieldMessageKindClasses = {
    hint: "text-muted-foreground",
    error: "text-danger-dark",
} as const;

const fieldMessageClasses = {
    base: "m-0 text-sm",
    variants: { kind: fieldMessageKindClasses },
};

const fieldProps = {
    label: { type: "text", required: true },
    hint: { type: "text" },
    error: { type: "text" },
    required: { type: "boolean", default: false },
} as const;

/**
 * The Field: a control with its Label, a hint and an error. A control with a
 * `label` draws its Label itself, so a Field is for a hint or an error.
 */
export const fieldDefinition: ComponentDefinitionType<typeof fieldProps> =
    /* @__PURE__ */ defineComponent({
        name: "Field",
        description: "A control with its label, a hint and what is wrong with it.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            label: { element: "label" },
            message: { element: "p", role: "alert" },
        },
        children: "any",
        props: fieldProps,
        classes: fieldClasses,
    });

/**
 * Gives the classes of the box around a field, its Label and its messages.
 *
 * @example
 * fieldClassName();
 * @see {@link fieldDefinition} The Definition of the Field.
 */
export function fieldClassName(): string {
    return classNameOf(fieldClasses);
}

/**
 * Gives the classes of the words under a field.
 *
 * @example
 * fieldMessageClassName("hint");
 * @see {@link fieldDefinition} The Definition of the Field.
 */
export function fieldMessageClassName(kind: FieldMessageKindType): string {
    return classNameOf(fieldMessageClasses, { kind });
}

/**
 * Gives the classes of the mark after the words of a Label for a value that is
 * needed.
 *
 * @example
 * fieldRequiredClassName();
 * @see {@link fieldDefinition} The Definition of the Field.
 */
export function fieldRequiredClassName(): string {
    return "text-danger-dark";
}
