/**
 * The styled Form's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const formClasses = {
    base: "flex w-full flex-col gap-4",
};

/** The Props of the Form: the source of their values and defaults. */
export const formProps = {
    label: { type: "text" },
    action: { type: "text", format: "url" },
    method: { type: "enum", values: ["post", "get"], default: "post" },
} as const;

/**
 * The Form: Fields that are checked and sent together.
 */
export const formDefinition: ComponentDefinitionType<typeof formProps> =
    /* @__PURE__ */ defineComponent({
        name: "Form",
        description: "Fields that are checked and sent together.",
        pattern: "static",
        parts: {
            root: { element: "form" },
        },
        children: "any",
        props: formProps,
        classes: formClasses,
    });

/**
 * Gives the classes of a Form.
 *
 * @example
 * formClassName();
 * @see {@link formDefinition} The Definition of the Form.
 */
export function formClassName(): string {
    return classNameOf(formClasses);
}
