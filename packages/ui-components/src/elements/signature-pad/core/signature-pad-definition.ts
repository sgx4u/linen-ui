/** The styled SignaturePad's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { signaturePenWidths } from "./signature-path.js";

const signaturePadClasses = {
    base: "relative flex w-full min-w-0 flex-col gap-2",
};

/** The Props of the SignaturePad: the source of their values and defaults. */
export const signaturePadProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultValue: { type: "text" },
    penColor: { type: "text" },
    penSize: {
        type: "enum",
        values: Object.keys(
            signaturePenWidths,
        ) as (keyof typeof signaturePenWidths)[],
        default: "md",
    },
    disabled: { type: "boolean", default: false },
    readOnly: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
} as const;

/** The SignaturePad: a form field to sign by drawing. */
export const signaturePadDefinition: ComponentDefinitionType<
    typeof signaturePadProps
> = /* @__PURE__ */ defineComponent({
    name: "SignaturePad",
    description: "A form field to sign by drawing.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        area: { element: "div", role: "application", nameRequired: true },
    },
    children: [],
    props: signaturePadProps,
    nameProp: "label",
    classes: signaturePadClasses,
});

/**
 * Gives the classes of the box around the Parts.
 *
 * @example
 * signaturePadClassName();
 * @see {@link signaturePadDefinition} The Definition of the SignaturePad.
 */
export function signaturePadClassName(): string {
    return classNameOf(signaturePadClasses);
}

/**
 * Gives the classes of the surface that is drawn on. It is three times as wide as
 * high, and takes no scroll from a finger.
 *
 * @example
 * signaturePadAreaClassName();
 * @see {@link signaturePadDefinition} The Definition of the SignaturePad.
 */
export function signaturePadAreaClassName(): string {
    return "relative aspect-[3/1] w-full cursor-crosshair touch-none overflow-hidden rounded-md border bg-background select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default data-[status=danger]:border-danger";
}
