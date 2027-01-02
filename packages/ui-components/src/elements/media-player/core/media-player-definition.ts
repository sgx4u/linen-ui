/** The styled MediaPlayer's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the MediaPlayer's `kind` Prop. */
export type MediaPlayerKindType = keyof typeof kindClasses;

const kindClasses = {
    video: "overflow-hidden rounded-xl bg-dark [&:fullscreen]:rounded-none",
    audio: "rounded-xl border bg-card p-2",
} as const;

const mediaPlayerClasses = {
    base: "group/player @container relative w-full min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    variants: { kind: kindClasses },
};

/** The Props of the MediaPlayer: the source of their values and defaults. */
export const mediaPlayerProps = {
    label: { type: "text", required: true },
    kind: {
        type: "enum",
        values: Object.keys(kindClasses) as MediaPlayerKindType[],
        default: "video",
    },
    src: { type: "text", format: "url" },
    poster: { type: "text", format: "url" },
    captions: { type: "text", format: "url" },
} as const;

/** The MediaPlayer: a video or a sound with controls of our own. */
export const mediaPlayerDefinition: ComponentDefinitionType<
    typeof mediaPlayerProps
> = /* @__PURE__ */ defineComponent({
    name: "MediaPlayer",
    description: "A video or a sound with its controls.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group", nameRequired: true },
        media: { element: "video" },
        controls: { element: "div" },
    },
    children: "any",
    props: mediaPlayerProps,
    nameProp: "label",
    classes: mediaPlayerClasses,
});

/**
 * Gives the classes of the box around the media and its controls.
 *
 * @example
 * mediaPlayerClassName("video");
 * @see {@link mediaPlayerDefinition} The Definition of the MediaPlayer.
 */
export function mediaPlayerClassName(kind: MediaPlayerKindType): string {
    return classNameOf(mediaPlayerClasses, { kind });
}

/**
 * Gives the classes of the `video`. In full screen it fills the window, and its
 * captions stand above the controls while those show.
 *
 * @example
 * mediaPlayerVideoClassName();
 * @see {@link mediaPlayerDefinition} The Definition of the MediaPlayer.
 */
export function mediaPlayerVideoClassName(): string {
    return "block aspect-video w-full object-contain in-[:fullscreen]:aspect-auto in-[:fullscreen]:h-full [&::-webkit-media-text-track-container]:-translate-y-20 group-data-idle/player:[&::-webkit-media-text-track-container]:translate-y-0";
}

/**
 * Gives the classes of the bar of controls. Over a video it lies on a dark
 * fade, and leaves while the video plays and the pointer rests. It stays while
 * the keys are in it or one of its menus is open. The fade reaches above the
 * bar, and what is under it there can be pressed.
 *
 * @example
 * mediaPlayerControlsClassName("video");
 * @see {@link mediaPlayerDefinition} The Definition of the MediaPlayer.
 */
export function mediaPlayerControlsClassName(
    kind: MediaPlayerKindType,
): string {
    return kind === "video"
        ? "absolute inset-x-0 bottom-0 isolate flex flex-wrap items-center gap-x-1 px-2 pb-2 text-light transition-opacity duration-normal ease-appear group-data-idle/player:pointer-events-none group-data-idle/player:opacity-0 before:pointer-events-none before:absolute before:inset-x-0 before:-top-8 before:bottom-0 before:-z-10 before:bg-linear-to-t before:from-overlay before:via-overlay before:to-transparent has-focus-visible:pointer-events-auto has-focus-visible:opacity-100 has-aria-expanded:pointer-events-auto has-aria-expanded:opacity-100 motion-reduce:transition-none"
        : "flex items-center gap-1";
}

/**
 * Gives the classes of an icon button of the bar.
 *
 * @example
 * mediaPlayerButtonClassName("audio");
 * @see {@link mediaPlayerDefinition} The Definition of the MediaPlayer.
 */
export function mediaPlayerButtonClassName(kind: MediaPlayerKindType): string {
    return kind === "video"
        ? "shrink-0 text-light hover:bg-light hover:text-dark"
        : "shrink-0";
}

/**
 * Gives the classes of the line to seek on. The part that has loaded reaches
 * `--loaded` of it.
 *
 * @example
 * mediaPlayerSeekClassName("video");
 * @see {@link mediaPlayerDefinition} The Definition of the MediaPlayer.
 */
export function mediaPlayerSeekClassName(kind: MediaPlayerKindType): string {
    const loaded = "**:data-[slot=slider-track]:bg-[linear-gradient(to_right,var(--loaded-color)_var(--loaded,0%),transparent_var(--loaded,0%))] rtl:**:data-[slot=slider-track]:bg-[linear-gradient(to_left,var(--loaded-color)_var(--loaded,0%),transparent_var(--loaded,0%))]";
    const place = {
        video: "order-first basis-full px-1 [--loaded-color:rgb(255_255_255/0.45)] **:data-[slot=slider-track]:bg-muted-dark **:data-[slot=slider-track]:before:bg-light",
        audio: "min-w-16 flex-1 [--loaded-color:var(--muted)] **:data-[slot=slider-track]:bg-muted-light",
    };

    return `${loaded} ${place[kind]}`;
}
