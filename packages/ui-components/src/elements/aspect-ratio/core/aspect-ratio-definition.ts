/**
 * The styled AspectRatio's Definition. The ratio is one of a fixed set of
 * names, and an image inside is cropped to cover the box, unless its own fit says
 * otherwise.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the AspectRatio's `ratio` Prop: the proportions of the box, where
 * `wide` is 21:9 and `portrait` is 3:4.
 */
export type AspectRatioRatioType = keyof typeof ratioClasses;

// `:where` makes `object-cover` weaker than the classes of an Image, so its own
// fit wins.
// The box cuts off what is outside it, so a focus ring is drawn inside, with
// `-outline-offset-2`.
const baseClasses = "w-full overflow-hidden [&_[data-slot=image-frame]]:size-full [&_a:focus-visible]:-outline-offset-2 [&_a:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:block [&_a:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:size-full [&_img]:size-full [:where(&_img)]:object-cover";

const ratioClasses = {
    square: "aspect-square",
    video: "aspect-video",
    wide: "aspect-21/9",
    portrait: "aspect-3/4",
} as const;

const aspectRatioClasses = {
    base: baseClasses,
    variants: { ratio: ratioClasses },
};

/** The Props of the AspectRatio: the source of their values and defaults. */
export const aspectRatioProps = {
    ratio: {
        type: "enum",
        values: Object.keys(ratioClasses) as AspectRatioRatioType[],
        default: "video",
    },
} as const;

/**
 * The AspectRatio: a box of fixed proportions around any content, where an
 * image inside is cropped to cover it, unless its own fit says otherwise. That
 * is an image directly in the box or in a Link: inside another element it has
 * no height to fill.
 */
export const aspectRatioDefinition: ComponentDefinitionType<
    typeof aspectRatioProps
> = /* @__PURE__ */ defineComponent({
    name: "AspectRatio",
    description: "Keeps its content in a box of fixed proportions.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: aspectRatioProps,
    classes: aspectRatioClasses,
});

/**
 * Gives the classes of an AspectRatio for one ratio.
 *
 * @example
 * aspectRatioClassName("video");
 * @see {@link aspectRatioDefinition} The Definition of the AspectRatio.
 */
export function aspectRatioClassName(ratio: AspectRatioRatioType): string {
    return classNameOf(aspectRatioClasses, { ratio });
}
