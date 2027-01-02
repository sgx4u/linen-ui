/**
 * The classes of the LoadingButton. The Button has those of its own Definition, so
 * the ones here place the Loader and the tick.
 */

import { classNameOf, cn } from "linen-ui";

/** A value of the `loaderPosition` Prop. */
export type LoaderPositionType = keyof typeof loaderPositionClasses;

// `replace` covers the hidden words, which keep the width of the Button.
const loaderPositionClasses = {
    start: "",
    end: "",
    replace: "absolute",
} as const;

/** The values of the `loaderPosition` Prop. */
export const loaderPositions: readonly LoaderPositionType[] = Object.keys(
    loaderPositionClasses,
) as LoaderPositionType[];

const loadingButtonClasses = {
    base: "inline-flex",
    variants: { loaderPosition: loaderPositionClasses },
};

/**
 * Gives the classes of the box around the Loader or the tick of a LoadingButton.
 *
 * @example
 * loadingButtonLoaderClassName("start");
 * @see {@link loadingButtonWordsClassName} Gives those of the words it covers.
 */
export function loadingButtonLoaderClassName(
    loaderPosition: LoaderPositionType,
): string {
    return classNameOf(loadingButtonClasses, { loaderPosition });
}

/**
 * Gives the classes of the words of a LoadingButton while the Loader or the tick
 * is in their place: they cannot be seen, and a screen reader still reads them.
 *
 * @example
 * loadingButtonWordsClassName();
 * @see {@link loadingButtonLoaderClassName} Gives those of the Loader.
 */
export function loadingButtonWordsClassName(): string {
    return "inline-flex items-center gap-1.5 opacity-0";
}

/**
 * Gives the classes of the tick of a LoadingButton. It is as big as the Loader, so
 * the words stay where they are, and grows in.
 *
 * @example
 * loadingButtonTickClassName();
 * @see {@link loadingButtonLoaderClassName} Gives those of the box around it.
 */
export function loadingButtonTickClassName(): string {
    return "size-[1em] transition-[opacity,scale] duration-normal ease-spring motion-reduce:transition-none starting:scale-0 starting:opacity-0";
}

/**
 * Gives the classes of the boxes of a LoadingButton with an icon: `box` is around
 * all of them, `icon` is the icon, `done` the tick over it and `loader` the Loader
 * over it. The icon and the tick are always there, and one fades and springs into
 * the other, both ways. `moving` is an icon that moves in place of a Loader.
 *
 * @example
 * loadingButtonIconClassName("icon", true);
 * @see {@link loadingButtonLoaderClassName} Gives those without an icon.
 */
export function loadingButtonIconClassName(
    part: "box" | "icon" | "done" | "loader" | "moving",
    shown = true,
): string {
    const change = "transition-[opacity,scale,filter] duration-slow ease-spring motion-reduce:transition-none";
    const state = shown ? "" : "scale-50 opacity-0 blur-xs";

    return cn(
        {
            box: "relative inline-flex",
            icon: `inline-flex ${change}`,
            done: `absolute inset-0 inline-flex [&>*]:size-full ${change}`,
            loader: `absolute inset-0 inline-flex [&>*]:size-full ${change} starting:scale-50 starting:opacity-0`,
            // Without motion it is dim, so that the wait can still be seen.
            moving: `inline-flex ${change} motion-reduce:opacity-50`,
        }[part],
        state,
    );
}
