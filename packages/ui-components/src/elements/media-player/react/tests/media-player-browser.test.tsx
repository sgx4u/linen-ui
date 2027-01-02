import { act, createRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { mediaPlayerDefinition } from "../../core/media-player-definition.js";
import {
    MediaPlayer,
    MediaPlayerCaptions,
    MediaPlayerControls,
    MediaPlayerFullscreen,
    MediaPlayerPictureInPicture,
    MediaPlayerPlay,
    MediaPlayerSeek,
    MediaPlayerSpeed,
    MediaPlayerTime,
} from "../media-player.js";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";

/** The address of 40 seconds of silence, as a WAV file. */
let silence = "";

beforeAll(() => {
    const rate = 8000;
    const samples = rate * 40;
    const view = new DataView(new ArrayBuffer(44 + samples));
    const text = (at: number, words: string): void => {
        [...words].forEach((letter, index) => {
            view.setUint8(at + index, letter.charCodeAt(0));
        });
    };
    text(0, "RIFF");
    view.setUint32(4, 36 + samples, true);
    text(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    text(36, "data");
    view.setUint32(40, samples, true);
    for (let index = 0; index < samples; index += 1)
        view.setUint8(44 + index, 128);
    silence = URL.createObjectURL(new Blob([view], { type: "audio/wav" }));
});

afterAll(() => {
    URL.revokeObjectURL(silence);
});

const button = (name: string): HTMLButtonElement =>
    page
        .getByRole("button", { name, exact: true })
        .element() as HTMLButtonElement;

/** Waits until the player of a host knows its length. */
async function loaded(host: HTMLElement): Promise<HTMLMediaElement> {
    const media = host.querySelector("[data-slot=media-player-media]") as HTMLMediaElement;
    await vi.waitFor(() => {
        expect(media.duration).toBe(40);
    });

    return media;
}

test("the buttons and the keys drive the media element", async () => {
    const onPlay = vi.fn();
    const { host } = mount(
        <MediaPlayer
            kind="audio"
            label="Notes"
            src={silence}
            mediaProps={{ onPlay }}
        />,
    );
    const media = await loaded(host);
    const player = host.querySelector("[data-slot=media-player]") as HTMLElement;

    await userEvent.click(button("Play"));
    await vi.waitFor(() => {
        expect(button("Pause")).toBeTruthy();
    });
    expect(onPlay).toHaveBeenCalled();
    await userEvent.click(button("Pause"));
    expect(media.paused).toBe(true);

    media.currentTime = 10;
    player.focus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    expect(media.currentTime).toBe(15);
    await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
    expect(media.currentTime).toBe(10);
    expect(media.volume).toBeCloseTo(0.9);
    await userEvent.keyboard("{ArrowUp}m");
    expect(media.muted).toBe(true);
    expect(button("Unmute")).toBeTruthy();
    await userEvent.keyboard("m");
    expect(media.muted).toBe(false);
    await userEvent.keyboard(" ");
    await vi.waitFor(() => {
        expect(media.paused).toBe(false);
    });
    await userEvent.keyboard("k");
    expect(media.paused).toBe(true);
    expect(conformanceOf(mediaPlayerDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("the seek line shows the time, and its arrows move 5 seconds", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence} />,
    );
    const media = await loaded(host);
    const seek = page
        .getByRole("slider", { name: "Seek" })
        .element() as HTMLInputElement;

    await vi.waitFor(() => {
        expect(seek.max).toBe("40");
    });
    seek.focus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    expect(media.currentTime).toBe(5);
    await vi.waitFor(() => {
        expect(seek.getAttribute("aria-valuetext")).toBe("0:05 / 0:40");
    });
    // Space on the line is not the player's to take.
    await userEvent.keyboard(" ");
    expect(media.paused).toBe(true);
});

test("the menu sets the speed, and the mute button silences", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence} />,
    );
    const media = await loaded(host);

    await userEvent.click(button("Speed: 1×"));
    await userEvent.click(page.getByRole("menuitemradio", { name: "1.5×" }));
    expect(media.playbackRate).toBe(1.5);
    await vi.waitFor(() => {
        expect(button("Speed: 1.5×")).toBeTruthy();
    });
    await userEvent.click(button("Mute"));
    expect(media.muted).toBe(true);
});

test("a video has a big button before it plays, and captions when it has a track", async () => {
    const { host } = mount(
        <MediaPlayer
            label="Tour"
            src={silence}
            labels={{ captions: "Subtitles" }}
        >
            <track kind="captions" src="data:text/vtt,WEBVTT" label="English" />
        </MediaPlayer>,
    );
    const media = await loaded(host);
    const big = () => host.querySelector("[data-slot=media-player-big-play]");

    expect(big()).not.toBeNull();
    await userEvent.click(button("Subtitles"));
    expect(media.textTracks[0]?.mode).toBe("showing");
    await vi.waitFor(() => {
        expect(button("Subtitles").getAttribute("aria-pressed")).toBe("true");
    });
    await userEvent.click(big() as HTMLElement);
    await vi.waitFor(() => {
        expect(big()).toBeNull();
    });
    expect(document.activeElement).toBe(host.firstElementChild);
});

test.each([240, 260, 280, 300, 325, 375, 430, 700])(
    "in a player of %d pixels the big button plays, and every control can be pressed",
    async (width) => {
        await page.viewport(900, 600);
        const { host } = mount(
            <div style={{ width }}>
                <MediaPlayer label="Tour" src={silence}>
                    <track kind="captions" src="data:text/vtt,WEBVTT" />
                </MediaPlayer>
            </div>,
        );
        const media = await loaded(host);
        await stylePage();
        const big = host.querySelector("[data-slot=media-player-big-play]") as HTMLElement;
        const line = host.querySelector("[data-slot=media-player-seek] input") as HTMLInputElement;
        /** What is on the page at a place in an element, by parts of its size. */
        const at = (item: Element, x: number, y: number): Element | null => {
            const box = item.getBoundingClientRect();

            return document.elementFromPoint(
                box.left + box.width * x,
                box.top + box.height * y,
            );
        };

        const controls = host.querySelectorAll("[data-slot=media-player-controls] button");
        expect(controls.length).toBeGreaterThan(4);
        for (const control of controls) {
            expect(control.contains(at(control, 0.5, 0.5))).toBe(true);
        }
        const seek = line.closest("[data-slot=media-player-seek]") as Element;
        for (const part of [0.05, 0.25, 0.5, 0.75, 0.95]) {
            expect(seek.contains(at(seek, part, 0.5))).toBe(true);
        }

        // At the middle, where nothing else may take the press.
        expect(big.contains(at(big, 0.5, 0.5))).toBe(true);
        await userEvent.click(big);
        await vi.waitFor(() => {
            expect(media.paused).toBe(false);
        });
    },
);

test("your own bar holds your own Parts, and the sources go into the media", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes">
            <source src={silence} type="audio/wav" />
            <MediaPlayerControls>
                <MediaPlayerPlay />
                <MediaPlayerTime />
            </MediaPlayerControls>
        </MediaPlayer>,
    );
    await loaded(host);

    expect(host.querySelector("audio > source")).not.toBeNull();
    expect(
        host.querySelectorAll("[data-slot=media-player-controls]"),
    ).toHaveLength(1);
    await vi.waitFor(() => {
        expect(host.textContent).toContain("0:00 / 0:40");
    });
});

test("a source that cannot be loaded shows the words for it", async () => {
    const { host } = mount(<MediaPlayer label="Gone" src="/missing.webm" />);

    await vi.waitFor(() => {
        expect(host.querySelector("[role=alert]")?.textContent).toBe("This media cannot be played.");
    });
    expect(host.querySelector("[data-slot=media-player-controls]")).toBeNull();
});

test("sources of a type the browser cannot play show the words for it", () => {
    const { host } = mount(
        <MediaPlayer label="Tour">
            <source src="/tour.one" type="video/x-unknown" />
            <source src="/tour.two" type="video/x-unknown" />
        </MediaPlayer>,
    );

    expect(host.querySelector("[role=alert]")?.textContent).toBe("This media cannot be played.");
});

test("a source of an unknown type beside one that plays is passed over", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes">
            <source src="/notes.one" type="audio/x-unknown" />
            <source src={silence} type="audio/wav" />
        </MediaPlayer>,
    );

    expect(host.querySelector("[role=alert]")).toBeNull();
    await loaded(host);
    expect(host.querySelector("[role=alert]")).toBeNull();
});

test("the name of the seek line shows only when it is asked for", () => {
    /** The element with the words of the line, when its `labelHidden` is this. */
    const nameOf = (labelHidden?: boolean) =>
        mount(
            <MediaPlayer kind="audio" label="Notes">
                <MediaPlayerControls>
                    <MediaPlayerSeek labelHidden={labelHidden} />
                </MediaPlayerControls>
            </MediaPlayer>,
        ).host.textContent;

    expect(nameOf()).toBe("");
    expect(nameOf(false)).toBe("Seek");
});

test("it renders on the server and hydrates without errors", () => {
    const player = <MediaPlayer label="Tour" src={silence} />;
    const host = document.createElement("div");
    host.innerHTML = renderToString(player);
    document.body.append(host);
    const onRecoverableError = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    act(() => {
        root = hydrateRoot(host, player, { onRecoverableError });
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => {
        root?.unmount();
    });
    host.remove();
});

/** Gives the player of a host. */
const playerOf = (host: HTMLElement): HTMLElement =>
    host.querySelector("[data-slot=media-player]") as HTMLElement;

/** Waits until a media element plays or stands. */
async function playing(media: HTMLMediaElement, is = true): Promise<void> {
    await expect.poll(() => media.paused).toBe(!is);
}

/** Sends a pointer event of a kind of pointer to an element. */
function pointer(target: Element, type: string, pointerType: string): void {
    act(() => {
        target.dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerType }),
        );
    });
}

test("a Part outside a MediaPlayer says where it belongs", () => {
    expect(() => mount(<MediaPlayerPlay />)).toThrow("MediaPlayerPlay must be inside a MediaPlayer.");
});

test("the refs give the box and the media element", () => {
    const box = createRef<HTMLDivElement>();
    const video = createRef<HTMLVideoElement>();
    const line = createRef<HTMLDivElement>();
    const { host } = mount(
        <MediaPlayer
            kind="audio"
            label="Notes"
            src={silence}
            ref={box}
            mediaProps={{ ref: video }}
        >
            <MediaPlayerControls>
                <MediaPlayerSeek ref={line} />
            </MediaPlayerControls>
        </MediaPlayer>,
    );

    expect(box.current).toBe(playerOf(host));
    expect(video.current).toBe(host.querySelector("audio"));
    expect(line.current).toBe(
        host.querySelector("[data-slot=media-player-seek]"),
    );
});

test("M brings back the sound of a volume at zero, at half", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence} />,
    );
    const media = await loaded(host);
    media.volume = 0;
    playerOf(host).focus();

    await userEvent.keyboard("m");
    expect(media.volume).toBe(0.5);
    expect(media.muted).toBe(false);
});

test("C shows the subtitles and hides them again", async () => {
    const { host } = mount(
        <MediaPlayer label="Notes" src={silence}>
            <track kind="subtitles" src="data:text/vtt,WEBVTT" label="Welsh" />
        </MediaPlayer>,
    );
    const media = await loaded(host);
    playerOf(host).focus();

    await userEvent.keyboard("c");
    expect(media.textTracks[0]?.mode).toBe("showing");
    await userEvent.keyboard("c");
    expect(media.textTracks[0]?.mode).toBe("disabled");
});

test("the seek line goes to the ends, and every arrow moves it", async () => {
    const onKeyDown = vi.fn();
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence}>
            <MediaPlayerControls>
                <MediaPlayerSeek onKeyDown={onKeyDown} />
            </MediaPlayerControls>
        </MediaPlayer>,
    );
    const media = await loaded(host);
    const seek = page
        .getByRole("slider", { name: "Seek" })
        .element() as HTMLInputElement;
    await expect.poll(() => seek.max).toBe("40");
    seek.focus();

    await userEvent.keyboard("{End}");
    await expect.poll(() => media.currentTime).toBe(40);
    await userEvent.keyboard("{ArrowDown}");
    expect(media.currentTime).toBe(35);
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    expect(media.currentTime).toBe(35);
    expect(onKeyDown).toHaveBeenCalledTimes(4);
});

test("the volume line sets the volume, and keeps the arrows to itself", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence} />,
    );
    const media = await loaded(host);
    media.currentTime = 10;
    const volume = page
        .getByRole("slider", { name: "Volume" })
        .element() as HTMLInputElement;
    volume.focus();

    await userEvent.keyboard("{ArrowLeft}");
    expect(media.volume).toBeCloseTo(0.95);
    expect(media.currentTime).toBe(10);
    await userEvent.keyboard("{Home}");
    await expect.poll(() => media.volume).toBe(0);
    await expect.poll(() => button("Unmute")).toBeTruthy();
    await userEvent.keyboard("{PageUp}");
    await expect.poll(() => media.volume).toBeGreaterThan(0);
    await expect
        .poll(() => volume.getAttribute("aria-valuetext"))
        .toMatch(/%$/);
    expect(media.volume).toBeLessThan(0.5);
    await expect
        .poll(() => button("Mute").querySelector(".lucide-volume-1"))
        .not.toBeNull();
});

test("a click on the picture plays it, after your own press", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence} mediaProps={{ onClick }} />,
    );
    const media = await loaded(host);

    act(() => {
        media.click();
    });
    await playing(media);
    act(() => {
        media.click();
    });
    await playing(media, false);
    expect(onClick).toHaveBeenCalledTimes(2);
});

test("the bar of a playing video leaves, and a tap only brings it back", async () => {
    const { host } = mount(<MediaPlayer label="Tour" src={silence} />);
    const media = await loaded(host);
    const player = playerOf(host);
    /** Whether the bar is away. */
    const away = (): boolean => player.hasAttribute("data-idle");

    act(() => {
        media.click();
    });
    await playing(media);
    await expect.poll(() => button("Pause")).toBeTruthy();
    // A touch that lifts does not take the bar away; a mouse that leaves does.
    pointer(player, "pointerleave", "touch");
    expect(away()).toBe(false);
    pointer(player, "pointerleave", "mouse");
    await expect.poll(away).toBe(true);

    pointer(media, "pointerdown", "touch");
    act(() => {
        media.click();
    });
    expect(away()).toBe(false);
    expect(media.paused).toBe(false);

    // It leaves again once the pointer has rested.
    await expect.poll(away, { timeout: 15_000 }).toBe(true);
    pointer(media, "pointerdown", "mouse");
    act(() => {
        media.click();
    });
    await playing(media, false);
});

test("K on a source that cannot be played is taken quietly", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Gone" src="/missing.wav" />,
    );
    // The server answers for the missing file, which can take a while.
    await expect
        .poll(() => host.querySelector("[role=alert]"), { timeout: 10_000 })
        .not.toBeNull();
    const media = host.querySelector("audio") as HTMLAudioElement;
    const play = vi.spyOn(media, "play");
    playerOf(host).focus();

    await userEvent.keyboard("k");
    expect(play).toHaveBeenCalled();
    await expect(play.mock.results[0]?.value).rejects.toThrow();
});

test("F and the button fill the screen and leave it", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence}>
            <MediaPlayerControls>
                <MediaPlayerFullscreen onClick={onClick} />
            </MediaPlayerControls>
        </MediaPlayer>,
    );
    const player = playerOf(host);

    await userEvent.click(button("Full screen"));
    await expect.poll(() => document.fullscreenElement).toBe(player);
    await expect.poll(() => button("Exit full screen")).toBeTruthy();
    expect(onClick).toHaveBeenCalledOnce();
    player.focus();
    await userEvent.keyboard("f");
    await expect.poll(() => document.fullscreenElement).toBeNull();
    await expect.poll(() => button("Full screen")).toBeTruthy();
});

test("a browser that refuses full screen leaves the player as it is", async () => {
    const { host } = mount(<MediaPlayer label="Tour" src={silence} />);
    const player = playerOf(host);
    const refused = vi
        .spyOn(player, "requestFullscreen")
        .mockRejectedValue(new TypeError("Permissions check failed"));
    player.focus();

    await userEvent.keyboard("f");
    expect(refused).toHaveBeenCalled();
    expect(document.fullscreenElement).toBeNull();
});

test("the picture in picture button opens the small window and closes it", async () => {
    const onClick = vi.fn();
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence}>
            <MediaPlayerControls>
                <MediaPlayerPictureInPicture onClick={onClick} />
            </MediaPlayerControls>
        </MediaPlayer>,
    );
    const video = host.querySelector("video") as HTMLVideoElement;
    // A refused request, such as before the video is read, is taken quietly.
    const open = vi
        .spyOn(video, "requestPictureInPicture")
        .mockRejectedValue(new Error("not ready"));
    const close = vi
        .spyOn(document, "exitPictureInPicture")
        .mockResolvedValue();

    await userEvent.click(button("Picture in picture"));
    expect(open).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();

    Object.defineProperty(document, "pictureInPictureElement", {
        configurable: true,
        value: video,
    });
    try {
        await userEvent.click(button("Picture in picture"));
    } finally {
        Reflect.deleteProperty(document, "pictureInPictureElement");
    }
    expect(close).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledTimes(2);
    close.mockRestore();
});

test("the captions address gives a track named by the label", () => {
    const { host } = mount(
        <MediaPlayer
            kind="audio"
            label="Notes"
            captions="/notes.vtt"
            labels={{ captions: "Words" }}
        />,
    );
    const track = host.querySelector("audio > track") as HTMLTrackElement;

    expect(track.getAttribute("src")).toBe("/notes.vtt");
    expect(track.label).toBe("Words");
    expect(track.kind).toBe("captions");
});

test("a ref to the media is given once while the player is drawn again", () => {
    const ref = vi.fn();
    const view = (label: string) => (
        <MediaPlayer
            kind="audio"
            label={label}
            src={silence}
            mediaProps={{ ref }}
        />
    );
    const { redraw } = mount(view("One"));
    redraw(view("Two"));
    redraw(view("Three"));

    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref.mock.calls[0]?.[0]).toBeInstanceOf(HTMLAudioElement);
});

test("a sound has no captions button, and leaves C alone", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence}>
            <track kind="captions" src="data:text/vtt,WEBVTT" label="English" />
        </MediaPlayer>,
    );
    const media = await loaded(host);
    playerOf(host).focus();

    await userEvent.keyboard("c");
    expect(media.textTracks[0]?.mode).not.toBe("showing");
    expect(host.querySelector("[data-slot=media-player-captions]")).toBeNull();
});

test("captions come back in the track that was on, and first in the default one", async () => {
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence}>
            <track kind="captions" src="data:text/vtt,WEBVTT" label="English" />
            <track
                kind="captions"
                src="data:text/vtt,WEBVTT"
                label="Welsh"
                default
            />
            <track kind="captions" src="data:text/vtt,WEBVTT" label="Irish" />
        </MediaPlayer>,
    );
    const media = await loaded(host);
    const tracks = [...media.textTracks];
    /** The tracks that show. */
    const shown = () =>
        tracks.filter(({ mode }) => mode === "showing").map((one) => one.label);
    await expect.poll(shown).toEqual(["Welsh"]);
    // The app hides it, so the player has hidden none yet.
    for (const track of tracks) track.mode = "disabled";
    playerOf(host).focus();

    await userEvent.keyboard("c");
    expect(shown()).toEqual(["Welsh"]);

    for (const track of tracks) {
        track.mode = track.label === "Irish" ? "showing" : "disabled";
    }
    await userEvent.keyboard("c");
    expect(shown()).toEqual([]);
    await userEvent.keyboard("c");
    expect(shown()).toEqual(["Irish"]);
});

test("the volume goes to zero in ten steps, and M then brings the sound back", async () => {
    const { host } = mount(
        <MediaPlayer kind="audio" label="Notes" src={silence} />,
    );
    const media = await loaded(host);
    playerOf(host).focus();

    await userEvent.keyboard("{ArrowDown>10/}");
    expect(media.volume).toBe(0);
    await userEvent.keyboard("m");
    expect(media.volume).toBe(0.5);
    expect(media.muted).toBe(false);
});

test("a field inside keeps its letters, and a line does not", async () => {
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence}>
            <input aria-label="Note" />
            <div contentEditable suppressContentEditableWarning>
                <b>Bold</b>
            </div>
        </MediaPlayer>,
    );
    const media = await loaded(host);
    const field = host.querySelector("input[aria-label=Note]") as HTMLInputElement;
    const editable = host.querySelector("[contenteditable]") as HTMLElement;

    field.focus();
    await userEvent.keyboard("mckf");
    expect(field.value).toBe("mckf");
    editable.focus();
    await userEvent.keyboard("m");
    expect(editable.textContent).toContain("m");
    expect(media.muted).toBe(false);

    (
        page.getByRole("slider", { name: "Volume" }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard("m");
    expect(media.muted).toBe(true);
});

test("a button of the bar shows words of its own, which name it", async () => {
    await stylePage();
    const { host } = mount(
        <MediaPlayer label="Tour" src={silence}>
            <track kind="captions" src="data:text/vtt,WEBVTT" label="English" />
            <MediaPlayerControls>
                <MediaPlayerPlay>Go</MediaPlayerPlay>
                <MediaPlayerSpeed label="Pace" />
                <MediaPlayerCaptions label="Subtitles" />
                <MediaPlayerPictureInPicture>Small</MediaPlayerPictureInPicture>
                <MediaPlayerFullscreen>Large</MediaPlayerFullscreen>
            </MediaPlayerControls>
        </MediaPlayer>,
    );
    await loaded(host);

    for (const words of ["Go", "Pace", "Subtitles", "Small", "Large"]) {
        await expect
            .poll(() =>
                page.getByRole("button", { name: words, exact: true }).all(),
            )
            .toHaveLength(1);
        const one = button(words);
        expect(one.textContent).toBe(words);
        expect(one.scrollWidth).toBeLessThanOrEqual(one.clientWidth);
    }
});

test("from right to left the left arrow goes ahead, on the player and on the seek line", async () => {
    const { host } = mount(
        <div dir="rtl">
            <MediaPlayer kind="audio" label="Notes" src={silence} />
        </div>,
    );
    const media = await loaded(host);
    const seek = page
        .getByRole("slider", { name: "Seek" })
        .element() as HTMLInputElement;
    await vi.waitFor(() => {
        expect(seek.disabled).toBe(false);
    });
    media.currentTime = 10;

    for (const focused of [
        host.querySelector("[data-slot=media-player]") as HTMLElement,
        seek,
    ]) {
        focused.focus();
        await userEvent.keyboard("{ArrowLeft}");
        expect(media.currentTime).toBe(15);
        await userEvent.keyboard("{ArrowRight}");
        expect(media.currentTime).toBe(10);
    }
});

test.each(["ltr", "rtl"])(
    "on a page read %s the time stands beside the play button, in the order 0:00 / 0:40",
    async (dir) => {
        await page.viewport(900, 600);
        const { host } = mount(
            <div dir={dir} style={{ width: 700 }}>
                <MediaPlayer label="Tour" src={silence} />
            </div>,
        );
        await loaded(host);
        await stylePage();
        const clock = host.querySelector("[data-slot=media-player-time]") as HTMLElement;
        const play = (
            host.querySelector("[data-slot=media-player-play]") as HTMLElement
        ).getBoundingClientRect();
        const time = clock.getBoundingClientRect();
        await expect.poll(() => clock.textContent).toBe("0:00 / 0:40");
        /** Where a piece of the clock starts. */
        const leftOf = (piece: Node): number => {
            const range = document.createRange();
            range.selectNode(piece);

            return range.getBoundingClientRect().left;
        };
        const pieces = (clock.firstElementChild as Element).childNodes;

        expect(
            dir === "ltr" ? time.left - play.right : play.left - time.right,
        ).toBeCloseTo(4);
        expect(leftOf(pieces[0] as Node)).toBeLessThan(
            leftOf(pieces[pieces.length - 1] as Node),
        );
    },
);
