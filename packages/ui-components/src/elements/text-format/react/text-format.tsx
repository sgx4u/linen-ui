/**
 * The styled TextFormat. Markup and classes only.
 */

import {
    createElement,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    textFormatClassName,
    textFormatElement,
    type TextFormatKindType,
    textFormatProps,
} from "../core/text-format-definition.js";

/** The props of TextFormat: its own, and every one of a `span`. */
export type TextFormatPropsType = Omit<ComponentPropsWithRef<"span">, "ref"> & {
    /**
     * The format: `bold`, `italic`, `underline`, `strikethrough`,
     * `strong`, `mark`, `small`, `subscript`, `superscript`, `delete`,
     * `insert` or `emphasis`.
     *
     * @defaultValue `"bold"`
     */
    readonly as?: TextFormatKindType;
    /** The words, used when there are no children. */
    readonly text?: string;
    /** The words that are marked. */
    readonly children?: ReactNode;
    /** The element that is drawn. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/**
 * Marks a few words inside a line.
 *
 * Each format is drawn as its own inline element: `bold` is a `b`,
 * `emphasis` an `em`, `delete` a `del`. The words are the children, or
 * `text` when there are none; with neither, the element is empty. It adds
 * no accessible name.
 *
 * @example
 * <TextFormat as="mark" text="New" />
 * @see {@link Text} A heading, a paragraph or a span.
 */
export function TextFormat({
    as = textFormatProps.as.default,
    text,
    children,
    className,
    ...props
}: TextFormatPropsType): ReactElement {
    return createElement(
        textFormatElement(as),
        {
            "data-slot": "text-format",
            ...props,
            className: cn(textFormatClassName(as), className),
        },
        children ?? text,
    );
}
