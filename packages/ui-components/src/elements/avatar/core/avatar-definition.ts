/**
 * The styled Avatar's Definition. The image Part needs
 * a name, which is the person's name used as its `alt`.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    getInitials,
    hashString,
    stripHiddenCharacters,
    take,
} from "@sgx4u/string";

/** A value of the Avatar's `size` Prop. */
export type AvatarSizeType = keyof typeof sizeClasses;
/** A value of the Avatar's `radius` Prop: how round the corners are. */
export type AvatarRadiusType = keyof typeof radiusClasses;

const baseClasses = "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-medium text-muted-foreground";

const sizeClasses = {
    xs: "h-6 w-6 text-xxs",
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
    xl: "h-16 w-16 text-xl",
} as const;

const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-3xl",
    "4xl": "rounded-4xl",
    full: "rounded-full",
} as const;

const imageClasses = "absolute inset-0 h-full w-full object-cover";

const fallbackClasses = "absolute inset-0 flex items-center justify-center leading-none font-semibold text-background";

/** The background a fallback has one of, with the color of its letters. */
const fallbackColorClasses = [
    "bg-tone-1-light text-tone-1-dark",
    "bg-tone-2-light text-tone-2-dark",
    "bg-tone-3-light text-tone-3-dark",
    "bg-tone-4-light text-tone-4-dark",
    "bg-tone-5-light text-tone-5-dark",
    "bg-tone-7-light text-tone-7-dark",
    "bg-tone-8-light text-tone-8-dark",
    "bg-tone-9-light text-tone-9-dark",
    "bg-tone-10-light text-tone-10-dark",
];

const avatarClasses = {
    base: baseClasses,
    variants: { size: sizeClasses, radius: radiusClasses },
};

/** The Props of the Avatar: the source of their values and defaults. */
export const avatarProps = {
    name: { type: "text", required: true },
    src: { type: "text", format: "url" },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as AvatarSizeType[],
        default: "md",
    },
    radius: {
        type: "enum",
        values: Object.keys(radiusClasses) as AvatarRadiusType[],
        default: "full",
    },
} as const;

/**
 * The Avatar: a person's picture over their initials. The `name` Prop is the
 * person's name, which names the image Part as its `alt`.
 */
export const avatarDefinition: ComponentDefinitionType<typeof avatarProps> =
    /* @__PURE__ */ defineComponent({
        name: "Avatar",
        description: "A person's picture, with their initials until it loads or when it fails.",
        pattern: "static",
        parts: {
            root: { element: "span" },
            image: { element: "img", nameRequired: true },
            fallback: { element: "span" },
        },
        children: [],
        props: avatarProps,
        classes: avatarClasses,
    });

/**
 * Gives the classes of the Avatar's root for one size and radius.
 *
 * @example
 * avatarClassName({ size: "md", radius: "full" });
 * @see {@link avatarDefinition} The Definition of the Avatar.
 * @see {@link avatarImageClassName} Gives the classes of its picture.
 */
export function avatarClassName(input: {
    /** The size to draw. */
    readonly size: AvatarSizeType;
    /** How round the corners are. */
    readonly radius: AvatarRadiusType;
}): string {
    return classNameOf(avatarClasses, input);
}

/**
 * Gives the classes of the Avatar's picture.
 *
 * It is transparent until `loaded` is `true`, so the initials show through it.
 *
 * @example
 * avatarImageClassName(false);
 * @see {@link avatarDefinition} The Definition of the Avatar.
 * @see {@link avatarClassName} Gives the classes of the Avatar's root
 * for one size.
 */
export function avatarImageClassName(loaded: boolean): string {
    return cn(imageClasses, !loaded && "opacity-0");
}

/**
 * Gives the classes of the Avatar's fallback, with a background picked by
 * `name`: the same name always has the same one.
 *
 * @example
 * avatarFallbackClassName({ name: "Theme Designer" });
 * @see {@link avatarInitials} Gives the words of the fallback.
 */
export function avatarFallbackClassName(input: {
    /** Whose Avatar it is. */
    readonly name: string;
    /** The classes to pick from, in place of the colors of the theme. */
    readonly colors?: readonly string[] | undefined;
}): string {
    const colors = input.colors?.length ? input.colors : fallbackColorClasses;

    return cn(fallbackClasses, colors[hashString(input.name) % colors.length]);
}

/**
 * Gives the initials of a name: the first letter of its first and of its last
 * word, or the first two letters of a single word.
 *
 * Punctuation before a word is left out, and all of it in a single word, unless
 * the name has nothing else.
 *
 * @example
 * avatarInitials("Release Notes Writer"); // "RW"
 * avatarInitials("Docs"); // "DO"
 * avatarInitials("j.doe"); // "JD"
 * @see {@link avatarFallbackClassName} Gives the classes of the fallback.
 */
export function avatarInitials(name: string): string {
    const text = stripHiddenCharacters(name).trim();
    const words = text.split(/\s+/);
    if (words.length === 1) {
        const letters = text.replace(/\p{P}+/gu, "");

        return take({ text: letters || text, count: 2 }).toUpperCase();
    }

    return words
        .filter((_word, index) => index === 0 || index === words.length - 1)
        .map((word) => getInitials({ text: word, maximumLength: 1 }))
        .join("");
}
