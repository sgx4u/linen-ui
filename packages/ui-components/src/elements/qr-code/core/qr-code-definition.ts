/**
 * The QrCode's Definition: a text or a link as a QR code. It is dark on light in
 * both themes, because many scanners read no other.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the QrCode's `size` Prop. */
export type QrCodeSizeType = keyof typeof sizeClasses;
/** A value of the QrCode's `shape` Prop. */
export type QrCodeShapeType = "square" | "dots";
/** How much of a QrCode can be hidden or dirty. */
export type QrCodeErrorCorrectionType = "low" | "medium" | "quartile" | "high";

const sizeClasses = {
    xs: "w-24",
    sm: "w-32",
    md: "w-40",
    lg: "w-56",
    xl: "w-72",
} as const;

const qrCodeClasses = {
    base: "relative aspect-square max-w-full shrink-0 rounded-xl bg-light text-dark forced-color-adjust-none [&>svg]:block [&>svg]:size-full",
    variants: { size: sizeClasses },
};

/** The Props of the QrCode: the source of their values and defaults. */
export const qrCodeProps = {
    text: { type: "text", required: true },
    label: { type: "text", default: "QR code" },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as QrCodeSizeType[],
        default: "md",
    },
    shape: {
        type: "enum",
        values: ["square", "dots"] as readonly QrCodeShapeType[],
        default: "square",
    },
    // No default: it is another one when a logo stands in the code.
    errorCorrection: {
        type: "enum",
        values: [
            "low",
            "medium",
            "quartile",
            "high",
        ] as readonly QrCodeErrorCorrectionType[],
    },
} as const;

/** The QrCode: a text or a link for a camera to read. */
export const qrCodeDefinition: ComponentDefinitionType<typeof qrCodeProps> =
    /* @__PURE__ */ defineComponent({
        name: "QrCode",
        description: "A text or a link as a QR code.",
        pattern: "static",
        parts: { root: { element: "div", role: "img", nameRequired: true } },
        children: "any",
        props: qrCodeProps,
        nameProp: "label",
        classes: qrCodeClasses,
    });

/**
 * Gives the classes of a QrCode of one size.
 *
 * @example
 * qrCodeClassName("md");
 * @see {@link qrCodeDefinition} The Definition of the QrCode.
 */
export function qrCodeClassName(size: QrCodeSizeType): string {
    return classNameOf(qrCodeClasses, { size });
}
