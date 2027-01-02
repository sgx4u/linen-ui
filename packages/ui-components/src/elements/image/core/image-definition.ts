/**
 * The styled Image's Definition. Its one Part needs a
 * name, which the conformance suite reads from `alt`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType, PropsOfType } from "linen-ui";

/** A value of the Image's `fit` Prop: how the picture fills its box. */
export type ImageFitType = keyof typeof fitClasses;

/**
 * A value of the Image's `loading` Prop: when the browser fetches the picture.
 */
export type ImageLoadingType = NonNullable<
    PropsOfType<typeof imageDefinition>["loading"]
>;

// A Stack or a Card would stretch a small picture with no size here. The class
// of a width beats the `width` of an `img`, so that comes in a variable.
// `aspect`: without a ratio here WebKit keeps the full height of a picture that
// shrinks. The picture's own ratio wins; this one, for a picture with none, is
// wide so the box of a broken one stays as high as its words.
const baseClasses = "block aspect-[auto_8/1] h-fit w-[var(--image-width,fit-content)] max-w-full bg-cover bg-center";

const fitClasses = {
    cover: "object-cover",
    contain: "object-contain",
} as const;

/** The picture on top fades in, and the small one under it fades out. */
const fadeClasses = "transition-opacity duration-1000 ease-in-out motion-reduce:transition-none";

const smallFitClasses = {
    cover: "bg-cover",
    contain: "bg-contain bg-no-repeat",
} as const;

const imageClasses = { base: baseClasses, variants: { fit: fitClasses } };

/** The Props of the Image: the source of their values and defaults. */
export const imageProps = {
    src: { type: "text", format: "url", required: true },
    alt: { type: "text", required: true },
    placeholder: { type: "text", format: "url" },
    fit: {
        type: "enum",
        values: Object.keys(fitClasses) as ImageFitType[],
        default: "cover",
    },
    loading: { type: "enum", values: ["lazy", "eager"], default: "lazy" },
} as const;

/**
 * The Image: a picture named by its `alt` Prop. A `placeholder` URL is what
 * shows until the full picture loads.
 *
 * @decision An Image keeps its own size and only shrinks to fit, because a small
 * logo in a Stack or a Card would be stretched. An AspectRatio makes it fill a
 * box.
 */
export const imageDefinition: ComponentDefinitionType<typeof imageProps> =
    /* @__PURE__ */ defineComponent({
        name: "Image",
        description: "A picture with a text alternative.",
        pattern: "static",
        parts: {
            root: { element: "img", nameRequired: true },
        },
        children: [],
        props: imageProps,
        nameProp: "alt",
        classes: imageClasses,
    });

/**
 * Gives the classes of an Image without a `placeholder`, for one fit.
 *
 * @example
 * imageClassName("cover");
 * @see {@link imageDefinition} The Definition of the Image.
 */
export function imageClassName(fit: ImageFitType): string {
    return classNameOf(imageClasses, { fit });
}

/** A piece of an Image with a `placeholder`. */
export type ImagePartType = "frame" | "small" | "full";

/**
 * Gives the classes of one piece of an Image with a `placeholder`: the box around
 * it, the small picture, and the full one over it.
 *
 * The small one waits a moment before it fades out, so the page behind does not
 * show through while both are half there.
 *
 * @example
 * imagePartClassName({ part: "full", fit: "cover", loaded: false });
 * @see {@link imageDefinition} The Definition of the Image.
 */
export function imagePartClassName(input: {
    /** The piece to draw. */
    readonly part: ImagePartType;
    /** How the picture fills its box. */
    readonly fit: ImageFitType;
    /** Whether the full picture is there. */
    readonly loaded: boolean;
}): string {
    const { part, fit, loaded } = input;

    return {
        frame: `relative isolate block h-fit w-[var(--image-width,fit-content)] max-w-full overflow-hidden ${fitClasses[fit]}`,
        small: `absolute inset-0 bg-center ${smallFitClasses[fit]} ${loaded ? `opacity-0 delay-300 ${fadeClasses}` : ""}`,
        full: `relative block aspect-[auto_8/1] size-full max-w-full [object-fit:inherit] [object-position:inherit] ${loaded ? fadeClasses : "opacity-0"}`,
    }[part].trim();
}
