/**
 * The styled Text. Markup and classes only.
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
    textClassName,
    type TextColorType,
    type TextElementType,
    type TextVariantType,
    textProps,
} from "../core/text-definition.js";

/** The props of Text: its own, and every one of a `p`. */
export type TextPropsType = Omit<
    ComponentPropsWithRef<"p">,
    "color" | "ref"
> & {
    /**
     * The element: `h1` to `h6`, `p`, `span`, `pre` or `code`.
     *
     * @defaultValue `"p"`
     */
    readonly as?: TextElementType;
    /**
     * The look: `display`, `heading`, `title`, `subheading`, `subtitle`, `body`,
     * `small`, or `tag` for a word or two in capitals over a heading.
     *
     * @defaultValue `"body"`
     */
    readonly variant?: TextVariantType;
    /**
     * The color of the words: `primary`, `secondary`, `success`, `warn`, `danger`
     * or `muted`. With `default` it is that of the variant: `small` is muted, and
     * every other one has that of what is around it.
     * @defaultValue `"default"`
     */
    readonly color?: TextColorType;
    /** The words, used when there are no children. */
    readonly text?: string;
    /** The words, or words with inline elements. */
    readonly children?: ReactNode;
    /** The element that is drawn. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/**
 * Renders words as a heading, a paragraph or a span.
 *
 * `as` is the element and `variant` is the look. The look does not follow
 * `as`, so a heading can be small and a paragraph large. Children are the
 * words. `text` is used when there are no children, which is how a Node in
 * a Page document sets them; with neither, the element is empty.
 *
 * @example
 * <Text as="h2" variant="title" text="Orders" />
 * @see {@link TextFormat} Marks a few words inside a line.
 */
export function Text({
    as = textProps.as.default,
    variant = textProps.variant.default,
    color = textProps.color.default,
    text,
    children,
    className,
    ...props
}: TextPropsType): ReactElement {
    return createElement(
        as,
        {
            "data-slot": "text",
            ...props,
            className: cn(textClassName({ variant, color }), className),
        },
        children ?? text,
    );
}
