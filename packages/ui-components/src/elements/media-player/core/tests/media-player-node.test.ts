import { expect, test } from "vitest";
import {
    mediaPlayerClassName,
    mediaPlayerDefinition,
    mediaPlayerSeekClassName,
} from "../media-player-definition.js";
import {
    clockOf,
    durationOf,
    initialMediaState,
    isSameMediaState,
    loadedEndOf,
    mediaStateOf,
} from "../media-state.js";
import fixture from "./media-player.fixture.json" with { type: "json" };

/** Ranges of time, as a media element gives them. */
const ranges = (...list: (readonly [number, number])[]): TimeRanges => ({
    length: list.length,
    start: (index) => (list[index] as [number, number])[0],
    end: (index) => (list[index] as [number, number])[1],
});

/** The parts of a media element that the functions read. */
const media = (given: Record<string, unknown>): HTMLMediaElement =>
    ({
        paused: true,
        muted: false,
        volume: 1,
        playbackRate: 1,
        error: null,
        currentSrc: "a.webm",
        currentTime: 0,
        duration: 8,
        readyState: 4,
        networkState: 1,
        HAVE_NOTHING: 0,
        HAVE_FUTURE_DATA: 3,
        NETWORK_LOADING: 2,
        NETWORK_NO_SOURCE: 3,
        played: ranges(),
        seekable: ranges(),
        buffered: ranges(),
        textTracks: [],
        querySelectorAll: () => [],
        canPlayType: (type: string) => (type === "video/webm" ? "maybe" : ""),
        ...given,
    }) as unknown as HTMLMediaElement;

test("the generated schema matches the Definition", () => {
    expect(mediaPlayerDefinition.schema).toEqual(fixture.schema);
    expect(mediaPlayerClassName("audio")).toContain("bg-card");
    expect(mediaPlayerSeekClassName("video")).toContain("order-first");
});

test("a clock has no leading zero", () => {
    expect(clockOf(0)).toBe("0:00");
    expect(clockOf(65.9)).toBe("1:05");
    expect(clockOf(3723)).toBe("1:02:03");
});

test("a length that the file does not say is how far one can seek", () => {
    expect(durationOf(media({}))).toBe(8);
    const endless = { duration: Infinity };
    expect(durationOf(media(endless))).toBe(0);
    expect(durationOf(media({ ...endless, buffered: ranges([0, 3]) }))).toBe(3);
    expect(durationOf(media({ ...endless, seekable: ranges([0, 5]) }))).toBe(5);
    expect(durationOf(media({ duration: Number.NaN }))).toBe(0);
});

test("the loaded part is the one around the time", () => {
    const buffered = ranges([0, 2], [5, 7]);

    expect(loadedEndOf(media({ buffered, currentTime: 1 }))).toBe(2);
    expect(loadedEndOf(media({ buffered, currentTime: 6 }))).toBe(7);
    expect(loadedEndOf(media({}))).toBe(0);
});

test("the state tells loading, failing and captions", () => {
    expect(mediaStateOf(media({})).loading).toBe(false);
    expect(
        mediaStateOf(media({ readyState: 0, networkState: 2 })).loading,
    ).toBe(true);
    expect(mediaStateOf(media({ paused: false, readyState: 2 })).loading).toBe(
        true,
    );
    expect(mediaStateOf(media({ networkState: 3 })).failed).toBe(true);
    expect(mediaStateOf(media({ error: {} })).failed).toBe(true);
    expect(mediaStateOf(media({ volume: 0 })).muted).toBe(true);
    const tracks = (mode: string) => [{ kind: "captions", mode }];
    expect(
        mediaStateOf(media({ textTracks: tracks("showing") })).captions,
    ).toBe("on");
    expect(
        mediaStateOf(media({ textTracks: tracks("disabled") })).captions,
    ).toBe("off");
    expect(isSameMediaState(initialMediaState, { ...initialMediaState })).toBe(
        true,
    );
});

test("a stream with no end has no length yet", () => {
    const live = media({
        duration: Infinity,
        seekable: ranges([0, Infinity]),
    });

    expect(durationOf(live)).toBe(0);
});

test("sources fail before one is tried only when the browser plays none of their types", () => {
    /** Whether a player with sources of these types, none tried, has failed. */
    const failed = (...types: string[]) =>
        mediaStateOf(
            media({
                networkState: 3,
                currentSrc: "",
                querySelectorAll: () => types.map((type) => ({ type })),
            }),
        ).failed;

    expect(failed("video/x-one", "video/x-two")).toBe(true);
    expect(failed("video/x-one", "video/webm")).toBe(false);
    expect(failed("video/x-one", "")).toBe(false);
    expect(failed()).toBe(false);
});

test("subtitles count as captions", () => {
    const state = mediaStateOf(
        media({ textTracks: [{ kind: "subtitles", mode: "showing" }] }),
    );

    expect(state.captions).toBe("on");
});
