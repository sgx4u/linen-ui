/**
 * The module of the Avatar: its Parts, arranged from a name and a picture. An
 * Avatar Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
    type AvatarFallbackPropsType,
    type AvatarImagePropsType,
    type AvatarPropsType,
} from "../../../elements/avatar/react/avatar.js";

/** The Props of an `AvatarModule`: those of an `Avatar`, and whose it is. */
export type AvatarModulePropsType = Omit<
    AvatarPropsType,
    "children" | "label"
> & {
    /**
     * Whose Avatar it is. It is the `alt` of the picture. Its initials stand in
     * for the picture, on a color it picks.
     */
    readonly name: string;
    /** The address of the picture. With none, only the fallback shows. */
    readonly src?: string | undefined;
    /**
     * What shows while there is no loaded picture. Words are drawn as their
     * initials. With none, the initials of `name`.
     */
    readonly fallback?: ReactNode;
    /**
     * Class names of the colors of the fallback, such as
     * `bg-tone-2-light text-tone-2-dark`. `name` picks one of them. With none,
     * the colors of the theme.
     */
    readonly colors?: readonly string[] | undefined;
    /** More Props for the picture. */
    readonly imageProps?: Partial<AvatarImagePropsType> | undefined;
    /** More Props for the box of the fallback. */
    readonly fallbackProps?: AvatarFallbackPropsType | undefined;
};

/**
 * Renders the picture of a person, or their initials, in a circle by default.
 *
 * The picture shows once it has loaded. The fallback shows until then, and for
 * good when there is no `src`, when it fails or when it can run script. A new
 * `src` starts from loading again. It is one image named by `name`, with or
 * without a picture. The same `name` always has the same color.
 *
 * @example
 * <AvatarModule name="Theme Designer" src="/theme-designer.jpg" />
 * @see {@link Avatar} Composes the Parts by hand.
 */
export function AvatarModule({
    name,
    src,
    fallback,
    colors,
    imageProps,
    fallbackProps,
    ...root
}: AvatarModulePropsType): ReactElement {
    return (
        <Avatar {...root} label={name}>
            <AvatarImage src={src} alt={name} {...imageProps} />
            <AvatarFallback colors={colors} {...fallbackProps}>
                {fallback ?? name}
            </AvatarFallback>
        </Avatar>
    );
}
