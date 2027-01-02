/**
 * The styled Label's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    textColorClassName,
    textProps,
} from "../../text/core/text-definition.js";
import type { TextColorType } from "../../text/core/text-definition.js";

/** A value of the Label's `size` Prop. */
export type LabelSizeType = keyof typeof sizeClasses;

/**
 * In a table cell the Label keeps words whole, because the cell would squash it
 * into letters.
 */
const baseClasses = "font-medium wrap-anywhere text-foreground in-[td,th]:wrap-break-word";

const sizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
} as const;

const labelClasses = { base: baseClasses, variants: { size: sizeClasses } };

/** The Props of the Label: the source of their values and defaults. */
export const labelProps = {
    text: { type: "text", required: true },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as LabelSizeType[],
        default: "md",
    },
    color: textProps.color as typeof textProps.color,
} as const;

/**
 * What a `label` may hold on a page: words and small pictures. A press on a
 * label acts on a control inside it, so its words would press a Button.
 */
const labelChildren = ["Avatar", "Badge", "Icon", "Image", "Text"];

/**
 * The Label: a `label` element that names a field. Its children may only be
 * Components that hold no control.
 */
export const labelDefinition: ComponentDefinitionType<typeof labelProps> =
    /* @__PURE__ */ defineComponent({
        name: "Label",
        description: "Names a field.",
        pattern: "static",
        parts: {
            root: { element: "label" },
        },
        children: labelChildren,
        props: labelProps,
        classes: labelClasses,
    });

/**
 * Gives the classes of a Label for one size and color.
 *
 * @example
 * labelClassName({ size: "md", color: "default" });
 * @see {@link labelDefinition} The Definition of the Label.
 */
export function labelClassName(input: {
    /** The size to draw. */
    readonly size: LabelSizeType;
    /** The color of the words. */
    readonly color: TextColorType;
}): string {
    return cn(
        classNameOf(labelClasses, { size: input.size }),
        textColorClassName(input.color),
    );
}
