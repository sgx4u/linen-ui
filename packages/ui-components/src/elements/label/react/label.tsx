/**
 * The styled Label. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    labelClassName,
    labelProps,
    type LabelSizeType,
} from "../core/label-definition.js";
import { type TextColorType } from "../../text/core/text-definition.js";
import { textBefore } from "linen-ui/react";

/** The props of Label: its own, and every one of a `label`. */
export type LabelPropsType = Omit<
    ComponentPropsWithRef<"label">,
    "color" | "htmlFor"
> & {
    /** The id of the field the Label names. */
    readonly htmlFor?: string;
    /** The words of the Label, before its children. */
    readonly text?: string;
    /**
     * The size of the words: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly size?: LabelSizeType;
    /**
     * The color of the words: `primary`, `secondary`, `success`, `warn`, `danger`
     * or `muted`. With `default` it is the text color of the page, `foreground`.
     * @defaultValue `"default"`
     */
    readonly color?: TextColorType;
    /** The rest of the content, such as a field. */
    readonly children?: ReactNode;
};

/**
 * Renders the label of a field. `htmlFor` is the id of the field it
 * names, and a press on the label then moves focus to that field. A
 * field placed inside the label is named by it without an id.
 * The words are `text`, and the children come after them. With neither, the
 * `label` element is empty and gives a field no name.
 *
 * @example
 * <Label htmlFor="email" text="Email" />
 */
export function Label({
    text,
    size = labelProps.size.default,
    color = labelProps.color.default,
    htmlFor,
    className,
    children,
    ...props
}: LabelPropsType): ReactElement {
    return (
        <label
            data-slot="label"
            {...props}
            className={cn(labelClassName({ size, color }), className)}
            htmlFor={htmlFor}
        >
            {textBefore(text, children)}
        </label>
    );
}
