/**
 * What a `video` or an `audio` says about itself, read for the controls. The
 * element stays the source of truth.
 */

import { formatDurationAsClock } from "@sgx4u/date-time";

/** What the controls show of a media element, apart from its time. */
export type MediaStateType = {
    /** Whether it stands still. */
    readonly paused: boolean;
    /** Whether it has played since its source was loaded. */
    readonly started: boolean;
    /** Whether it is silent. */
    readonly muted: boolean;
    /** The volume, from 0 to 1. */
    readonly volume: number;
    /** The speed. */
    readonly rate: number;
    /** Whether it waits for data. */
    readonly loading: boolean;
    /** Whether it cannot be loaded. */
    readonly failed: boolean;
    /** Whether it has captions, and whether they show. */
    readonly captions: "none" | "off" | "on";
};

/** The state before the element has been read. */
export const initialMediaState: MediaStateType = {
    paused: true,
    started: false,
    muted: false,
    volume: 1,
    rate: 1,
    loading: false,
    failed: false,
    captions: "none",
};

/** Gives the captions and subtitles of a media element. */
export function captionTracksOf(media: HTMLMediaElement): TextTrack[] {
    return [...media.textTracks].filter(
        ({ kind }) => kind === "captions" || kind === "subtitles",
    );
}

/**
 * Whether a media element has `<source>` elements, all of a type the browser
 * cannot play. It tries none of those, so its `currentSrc` stays empty.
 */
function hasOnlyUnknownTypes(media: HTMLMediaElement): boolean {
    const sources = [...media.querySelectorAll("source")];

    return (
        sources.length > 0 &&
        sources.every(
            ({ type }) => type !== "" && media.canPlayType(type) === "",
        )
    );
}

/** Reads the state of a media element. */
export function mediaStateOf(media: HTMLMediaElement): MediaStateType {
    const tracks = captionTracksOf(media);
    const failed =
        media.error !== null ||
        // Every `<source>` has failed. Before one is tried it says the same.
        (media.networkState === media.NETWORK_NO_SOURCE &&
            (media.currentSrc !== "" || hasOnlyUnknownTypes(media)));
    let captions: MediaStateType["captions"] = "none";
    if (tracks.length > 0) {
        captions = tracks.some(({ mode }) => mode === "showing") ? "on" : "off";
    }

    return {
        paused: media.paused,
        started: !media.paused || media.played.length > 0,
        muted: media.muted || media.volume === 0,
        volume: media.volume,
        rate: media.playbackRate,
        loading:
            !failed &&
            (media.readyState === media.HAVE_NOTHING
                ? media.networkState === media.NETWORK_LOADING
                : !media.paused && media.readyState < media.HAVE_FUTURE_DATA),
        failed,
        captions,
    };
}

/** Whether two states say the same. */
export function isSameMediaState(
    a: MediaStateType,
    b: MediaStateType,
): boolean {
    return (Object.keys(a) as (keyof MediaStateType)[]).every(
        (key) => a[key] === b[key],
    );
}

/**
 * Gives the length of a media element in seconds. Where the file does not say
 * it, as in a recording of a browser, it is how far one can seek. It is 0
 * before anything is known.
 *
 * @example
 * const length = durationOf(video);
 */
export function durationOf(media: HTMLMediaElement): number {
    if (Number.isFinite(media.duration)) return media.duration;
    const { seekable, buffered } = media;
    const ranges = seekable.length > 0 ? seekable : buffered;
    const end = ranges.length > 0 ? ranges.end(ranges.length - 1) : 0;

    return Number.isFinite(end) ? end : 0;
}

/**
 * Gives where the loaded part around the current time ends, in seconds.
 *
 * @example
 * const loaded = loadedEndOf(video);
 */
export function loadedEndOf(media: HTMLMediaElement): number {
    const { buffered, currentTime } = media;
    let end = 0;
    for (let index = 0; index < buffered.length; index += 1) {
        if (buffered.start(index) <= currentTime) end = buffered.end(index);
    }

    return end;
}

/**
 * Writes seconds as a clock, such as `0:05` or `1:02:03`.
 *
 * @example
 * clockOf(65); // "1:05"
 */
export function clockOf(seconds: number): string {
    const clock = formatDurationAsClock({
        // Whole seconds, so a time never reads as its end before it is there.
        duration: Math.floor(seconds) * 1000,
        alwaysShowHours: false,
    }) as string;

    return clock.replace(/^0/, "");
}
