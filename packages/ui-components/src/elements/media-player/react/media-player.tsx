/**
 * The styled MediaPlayer: a `video` or an `audio` with controls of our own. The
 * element stays the source of truth: the Parts listen to it and ask it.
 */

import {
    Children,
    createContext,
    useContext,
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import {
    CaptionsIcon,
    CaptionsOffIcon,
    MaximizeIcon,
    MinimizeIcon,
    PauseIcon,
    PictureInPicture2Icon,
    PlayIcon,
    Volume1Icon,
    Volume2Icon,
    VolumeXIcon,
} from "lucide-react";
import { cn, isRtl } from "linen-ui";
import { fromServer, isDrawn, safeUrl, Slot } from "linen-ui/react";
import { clamp, roundNumber } from "@sgx4u/number";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    IconOrWordsButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../dropdown-menu/react/dropdown-menu.js";
import {
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
} from "../../dropdown-menu/react/menu-choices.js";
import { Loader } from "../../loader/react/loader.js";
import { Slider, type SliderPropsType } from "../../slider/react/slider.js";
import {
    captionTracksOf,
    clockOf,
    durationOf,
    initialMediaState,
    isSameMediaState,
    loadedEndOf,
    mediaStateOf,
    type MediaStateType,
} from "../core/media-state.js";
import {
    mediaPlayerButtonClassName,
    mediaPlayerClassName,
    mediaPlayerControlsClassName,
    mediaPlayerProps,
    mediaPlayerSeekClassName,
    mediaPlayerVideoClassName,
    type MediaPlayerKindType,
} from "../core/media-player-definition.js";

/** The words the MediaPlayer writes itself. */
export type MediaPlayerLabelsType = {
    /** The button that plays. */
    readonly play: string;
    /** The button that pauses. */
    readonly pause: string;
    /** The line to seek on. */
    readonly seek: string;
    /** The button that silences. */
    readonly mute: string;
    /** The button that brings the sound back. */
    readonly unmute: string;
    /** The line of the volume. */
    readonly volume: string;
    /** The menu of speeds. */
    readonly speed: string;
    /** The button that shows and hides captions. */
    readonly captions: string;
    /** The button that moves the video into a small window. */
    readonly pictureInPicture: string;
    /** The button that fills the screen. */
    readonly enterFullscreen: string;
    /** The button that leaves full screen. */
    readonly exitFullscreen: string;
    /** What a screen reader hears while it waits for data. */
    readonly loading: string;
    /** What shows when the media cannot be loaded. */
    readonly error: string;
};

const defaultLabels: MediaPlayerLabelsType = {
    play: "Play",
    pause: "Pause",
    seek: "Seek",
    mute: "Mute",
    unmute: "Unmute",
    volume: "Volume",
    speed: "Speed",
    captions: "Captions",
    pictureInPicture: "Picture in picture",
    enterFullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    loading: "Loading",
    error: "This media cannot be played.",
};

/** The speeds of the menu. */
const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** How long the pointer rests before the bar of a playing video leaves. */
const restMilliseconds = 2500;

/** The Props of a `MediaPlayer`, and every other one of a `div`. */
export type MediaPlayerPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /** The name of the player, such as the title of what it plays. */
    readonly label: string;
    /**
     * What plays: `video` or `audio`.
     * @defaultValue `"video"`
     */
    readonly kind?: MediaPlayerKindType | undefined;
    /** The address of the media. Left out, give `<source>` children. */
    readonly src?: string | undefined;
    /** The picture a video shows before it plays. */
    readonly poster?: string | undefined;
    /**
     * The address of a WebVTT file with the captions, in the language of the
     * page. A sound shows none.
     */
    readonly captions?: string | undefined;
    /** The words the player writes, for another language. */
    readonly labels?: Partial<MediaPlayerLabelsType> | undefined;
    /**
     * The other props of the `video` or `audio`, such as `loop`, `preload`,
     * `onEnded` or a `ref` to it. `preload` is `"metadata"` and `playsInline`
     * is on unless said.
     */
    readonly mediaProps?:
        | Omit<
              ComponentPropsWithRef<"video">,
              "src" | "poster" | "controls" | "autoPlay" | "children"
          >
        | undefined;
    /**
     * `<source>` and `<track>` elements, which go into the media, and Parts,
     * such as `MediaPlayerControls` with your own order. Without that Part the
     * whole bar is drawn.
     */
    readonly children?: ReactNode;
};

/** What the MediaPlayer shares with its Parts. */
type MediaPlayerSharedType = {
    /** The `video` or `audio`. */
    readonly media: RefObject<HTMLMediaElement | null>;
    /** What plays. */
    readonly kind: MediaPlayerKindType;
    /** What the element says about itself. */
    readonly state: MediaStateType;
    /** The words. */
    readonly labels: MediaPlayerLabelsType;
    /** The id of the box. */
    readonly id: string;
};

const MediaPlayerContext = createContext<MediaPlayerSharedType | null>(null);

/**
 * Gives what the MediaPlayer around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `MediaPlayer`.
 */
function useMediaPlayer(part: string): MediaPlayerSharedType {
    const shared = useContext(MediaPlayerContext);
    if (shared === null) {
        throw new Error(`${part} must be inside a MediaPlayer.`);
    }

    return shared;
}

/** Plays a media element that stands, and pauses one that plays. */
function togglePlay(media: HTMLMediaElement): void {
    if (!media.paused) {
        media.pause();

        return;
    }
    // A refused play, such as of a broken source, shows as its state.
    media.play().catch(() => {});
}

/** Moves a media element by seconds, within its length. */
function seekBy(media: HTMLMediaElement, seconds: number): void {
    media.currentTime = clamp({
        value: media.currentTime + seconds,
        lower: 0,
        upper: durationOf(media),
    }) as number;
}

/** Moves a media element to a time in seconds. */
function seekTo(media: HTMLMediaElement, seconds: number): void {
    media.currentTime = seconds;
}

/** Sets the speed of a media element. */
function setRate(media: HTMLMediaElement, rate: number): void {
    media.playbackRate = rate;
}

/** Sets the volume, from 0 to 1. A volume above 0 ends the silence. */
function setVolume(media: HTMLMediaElement, volume: number): void {
    // In hundredths, so ten steps of a tenth end at 0 and not just above it.
    const value = roundNumber({ value: volume, precision: 2 }) as number;
    media.volume = clamp({ value, lower: 0, upper: 1 }) as number;
    media.muted = media.volume === 0;
}

/** Silences a media element, or brings its sound back. */
function toggleMute(media: HTMLMediaElement): void {
    if (media.muted || media.volume === 0) {
        if (media.volume === 0) media.volume = 0.5;
        media.muted = false;
    } else media.muted = true;
}

/** The track of captions each media element showed when they were hidden. */
const hiddenTracks = /* @__PURE__ */ new WeakMap<HTMLMediaElement, TextTrack>();

/**
 * Hides the track of captions that shows, or shows the one that was hidden. When
 * none was, that is the `default` one, or else the first.
 */
function toggleCaptions(media: HTMLMediaElement): void {
    const tracks = captionTracksOf(media);
    const shown = tracks.find(({ mode }) => mode === "showing");
    if (shown !== undefined) hiddenTracks.set(media, shown);
    const defaults = [...media.querySelectorAll("track")]
        .filter((element) => element.default)
        .map(({ track }) => track);
    const next = [hiddenTracks.get(media), ...defaults, ...tracks].find(
        (track) => track !== undefined && tracks.includes(track),
    );
    for (const track of tracks) {
        track.mode =
            shown === undefined && track === next ? "showing" : "disabled";
    }
}

/** What takes letters: a field, but not a line, a box or a button. */
const typingSelector = "textarea, select, input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit], [type=reset])";

/** Whether an element takes the letters that are typed on it. */
function takesTyping(element: HTMLElement): boolean {
    return element.isContentEditable || element.matches(typingSelector);
}

/** Fills the screen with the player, or leaves that. */
function toggleFullscreen(player: Element): void {
    const done =
        document.fullscreenElement === player
            ? document.exitFullscreen()
            : player.requestFullscreen();
    done.catch(() => {});
}

/** Listens for nothing, for what never changes. */
const subscribeNothing = (): (() => void) => () => {};

/** Listens for the screen being filled or left. */
function subscribeFullscreen(changed: () => void): () => void {
    document.addEventListener("fullscreenchange", changed);

    return () => {
        document.removeEventListener("fullscreenchange", changed);
    };
}

/** Whether the browser has full screen; `false` on the server. */
function useCanFullscreen(): boolean {
    return useSyncExternalStore(
        subscribeNothing,
        () => document.fullscreenEnabled,
        () => false,
    );
}

/** Whether the browser has picture in picture; `false` on the server. */
function useCanPictureInPicture(): boolean {
    return useSyncExternalStore(
        subscribeNothing,
        () =>
            "pictureInPictureEnabled" in document &&
            document.pictureInPictureEnabled,
        () => false,
    );
}

/**
 * Gives the time and the length of the media, in seconds, as it plays. Only the
 * Parts that show them are drawn again.
 */
function useMediaTime(
    media: RefObject<HTMLMediaElement | null>,
    kind: MediaPlayerKindType,
): {
    readonly time: number;
    readonly duration: number;
    readonly loaded: number;
} {
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [loaded, setLoaded] = useState(0);
    useEffect(() => {
        const element = media.current as HTMLMediaElement;
        const controller = new AbortController();
        /** Reads the time, the length and how much has loaded. */
        const read = (): void => {
            setTime(Math.round(element.currentTime * 10) / 10);
            setDuration(durationOf(element));
            setLoaded(loadedEndOf(element));
        };
        for (const type of [
            "timeupdate",
            "seeking",
            "durationchange",
            "loadedmetadata",
            "progress",
            "emptied",
        ]) {
            element.addEventListener(type, read, { signal: controller.signal });
        }
        read();

        return () => {
            controller.abort();
        };
    }, [media, kind]);

    return { time, duration, loaded };
}

/**
 * Renders a video or a sound with controls of our own.
 *
 * With the player or its picture focused, Space and K play, the arrows left and
 * right move 5 seconds, up and down change the volume, M silences, F fills the
 * screen and C shows the captions of a video. A field inside keeps its letters.
 * The bar of a video leaves while it plays and the pointer rests, and stays while
 * the keys are in it. It never starts by itself.
 *
 * @example
 * <MediaPlayer label="A tour of the docs" src="/tour.webm" poster="/tour.webp">
 *     <track kind="captions" src="/tour.vtt" srcLang="en" label="English" default />
 * </MediaPlayer>
 * <MediaPlayer kind="audio" label="Release notes" src="/notes.mp3" />
 */
export function MediaPlayer({
    label,
    kind = mediaPlayerProps.kind.default,
    src: source,
    poster,
    captions,
    labels: words,
    mediaProps,
    children,
    id: idProp,
    ref,
    className,
    onKeyDown,
    ...props
}: MediaPlayerPropsType): ReactElement {
    const root = useRef<HTMLDivElement>(null);
    const media = useRef<HTMLMediaElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLDivElement, []);
    const ownId = useId();
    const id = idProp ?? ownId;
    const labels = { ...defaultLabels, ...words };
    const [state, setState] = useState(initialMediaState);
    const [resting, setResting] = useState(false);
    // Whether the last press found the bar away, so a tap only brings it back.
    const pressedAway = useRef(false);
    const video = kind === "video";
    const away = video && resting && !state.paused;

    useEffect(() => {
        const element = media.current as HTMLMediaElement;
        const player = root.current as HTMLDivElement;
        const controller = new AbortController();
        const { signal } = controller;
        /** Reads the element again. */
        const sync = (): void => {
            const next = mediaStateOf(element);
            setState((previous) =>
                isSameMediaState(previous, next) ? previous : next,
            );
        };
        for (const type of [
            "play",
            "pause",
            "playing",
            "waiting",
            "canplay",
            "seeked",
            "loadstart",
            "loadedmetadata",
            "volumechange",
            "ratechange",
            "ended",
            "emptied",
            "suspend",
            "error",
        ]) {
            // A failed `<source>` does not bubble, so it is caught on the way.
            element.addEventListener(type, sync, { capture: true, signal });
        }
        for (const type of ["change", "addtrack", "removetrack"]) {
            element.textTracks.addEventListener(type, sync, { signal });
        }

        let timer: ReturnType<typeof setTimeout>;
        /** Brings the bar back, and lets it leave again after a while. */
        const wake = (): void => {
            clearTimeout(timer);
            setResting(false);
            timer = setTimeout(() => {
                setResting(true);
            }, restMilliseconds);
        };
        player.addEventListener("pointermove", wake, { signal });
        player.addEventListener("keydown", wake, { signal });
        player.addEventListener(
            "pointerdown",
            (event) => {
                pressedAway.current =
                    event.pointerType === "touch" &&
                    player.hasAttribute("data-idle");
                wake();
            },
            { signal },
        );
        player.addEventListener(
            "pointerleave",
            (event) => {
                if (event.pointerType !== "mouse") return;
                clearTimeout(timer);
                setResting(true);
            },
            { signal },
        );
        element.addEventListener("play", wake, { signal });
        sync();

        return () => {
            controller.abort();
            clearTimeout(timer);
        };
    }, [kind]);

    const inMedia: ReactNode[] = [];
    const parts: ReactNode[] = [];
    let composed = false;
    for (const child of Children.toArray(children)) {
        const element = fromServer(child) as { readonly type?: unknown };
        const type = fromServer(element.type);
        if (type === "source" || type === "track") inMedia.push(child);
        else parts.push(child);
        if (type === MediaPlayerControls) composed = true;
    }

    const Media = kind as "video";
    const failed = state.failed;

    return (
        <MediaPlayerContext value={{ media, kind, state, labels, id }}>
            <div
                data-slot="media-player"
                role="group"
                aria-label={label}
                tabIndex={0}
                {...props}
                id={id}
                ref={root}
                data-idle={away ? "" : undefined}
                className={cn(
                    mediaPlayerClassName(kind),
                    away && "cursor-none",
                    className,
                )}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    const element = media.current as HTMLMediaElement;
                    const target = event.target as HTMLElement;
                    if (
                        event.defaultPrevented ||
                        event.ctrlKey ||
                        event.metaKey ||
                        event.altKey ||
                        takesTyping(target) ||
                        target.closest("[role=menu]") !== null
                    ) {
                        return;
                    }
                    const key = event.key.toLowerCase();
                    // Space and the arrows belong to a focused control.
                    const free =
                        target === event.currentTarget || target === element;
                    let act: (() => void) | undefined;
                    if (key === "k" || (key === " " && free)) {
                        act = () => {
                            togglePlay(element);
                        };
                    } else if (key === "m") {
                        act = () => {
                            toggleMute(element);
                        };
                    } else if (key === "c" && video) {
                        act = () => {
                            toggleCaptions(element);
                        };
                    } else if (
                        key === "f" &&
                        video &&
                        document.fullscreenEnabled
                    ) {
                        act = () => {
                            toggleFullscreen(root.current as Element);
                        };
                    } else if (
                        free &&
                        (key === "arrowleft" || key === "arrowright")
                    ) {
                        const ahead =
                            (key === "arrowright") !==
                            isRtl(event.currentTarget);
                        act = () => {
                            seekBy(element, ahead ? 5 : -5);
                        };
                    } else if (
                        free &&
                        (key === "arrowup" || key === "arrowdown")
                    ) {
                        act = () => {
                            setVolume(
                                element,
                                element.volume +
                                    (key === "arrowup" ? 0.1 : -0.1),
                            );
                        };
                    }
                    if (act === undefined) return;

                    event.preventDefault();
                    act();
                }}
            >
                {/* Joins the ref of the caller with ours. */}
                <Slot ref={media}>
                    <Media
                        data-slot="media-player-media"
                        preload="metadata"
                        playsInline
                        {...mediaProps}
                        src={safeUrl(source, "src")}
                        poster={video ? safeUrl(poster, "poster") : undefined}
                        className={cn(
                            video && mediaPlayerVideoClassName(),
                            mediaProps?.className,
                        )}
                        onClick={(event) => {
                            mediaProps?.onClick?.(event);
                            if (!pressedAway.current)
                                togglePlay(event.currentTarget);
                        }}
                    >
                        {captions !== undefined && (
                            <track
                                kind="captions"
                                src={safeUrl(captions, "captions")}
                                label={labels.captions}
                            />
                        )}
                        {inMedia}
                    </Media>
                </Slot>
                {state.loading && (
                    <span className="pointer-events-none absolute inset-0 grid place-items-center">
                        <Loader
                            label={labels.loading}
                            className={cn("size-8", video && "text-light")}
                        />
                    </span>
                )}
                {video && !state.started && !state.loading && !failed && (
                    <Button
                        data-slot="media-player-big-play"
                        size="icon-xl"
                        aria-label={labels.play}
                        // In a narrow player the controls wrap up to its middle,
                        // so the button is smaller, and then stands above them.
                        className="absolute inset-0 m-auto size-16 rounded-full bg-overlay text-light shadow-lg hover:bg-dark @max-sm:size-12 @max-xs:bottom-24 [&_svg]:size-7!"
                        onClick={() => {
                            // The button leaves, so the player keeps the focus.
                            (root.current as HTMLDivElement).focus();
                            togglePlay(media.current as HTMLMediaElement);
                        }}
                    >
                        <PlayIcon className="fill-current" aria-hidden="true" />
                    </Button>
                )}
                {failed && (
                    <p
                        data-slot="media-player-error"
                        role="alert"
                        className={cn(
                            "grid place-items-center text-center text-sm",
                            video
                                ? "absolute inset-0 bg-dark p-4 text-light"
                                : "p-2 text-danger-dark",
                        )}
                    >
                        {labels.error}
                    </p>
                )}
                {!failed && !composed && <MediaPlayerControls />}
                {!failed || composed ? parts : null}
            </div>
        </MediaPlayerContext>
    );
}

/**
 * Renders the bar of controls. Without children it holds them all, those the
 * browser or the media cannot do left out.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerControls>
 *     <MediaPlayerPlay />
 *     <MediaPlayerSeek />
 *     <MediaPlayerTime />
 * </MediaPlayerControls>
 */
export function MediaPlayerControls({
    className,
    children,
    ...props
}: ComponentPropsWithRef<"div">): ReactElement {
    const { kind } = useMediaPlayer("MediaPlayerControls");

    return (
        <div
            data-slot="media-player-controls"
            {...props}
            className={cn(mediaPlayerControlsClassName(kind), className)}
        >
            {children ?? (
                <>
                    <MediaPlayerPlay />
                    <MediaPlayerSeek />
                    <MediaPlayerTime />
                    <MediaPlayerVolume />
                    <MediaPlayerSpeed />
                    <MediaPlayerCaptions />
                    <MediaPlayerPictureInPicture />
                    <MediaPlayerFullscreen />
                </>
            )}
        </div>
    );
}

/**
 * The Props of an icon button of the bar: those of a Button. Words in its children
 * or its `label` name it, and an icon alone keeps the name from the `labels` of the
 * player.
 */
type BarButtonPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType &
    IconOrWordsButtonType;

/**
 * An icon button of the bar. Its children, or its `label`, take the place of the
 * icon, and words in them that of its name.
 */
function BarButton({
    iconName,
    icon,
    className,
    label,
    children = label,
    ...props
}: BarButtonPropsType & {
    /** The accessible name of the icon. */
    readonly iconName: string;
    /** What it shows without children. */
    readonly icon: ReactElement;
}): ReactElement {
    const { kind } = useMediaPlayer("BarButton");
    const hasOwn = isDrawn(children);

    return (
        <Button
            variant="ghost"
            size={hasOwn ? "sm" : "icon-sm"}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(children, iconName, label)
            }
            className={cn(mediaPlayerButtonClassName(kind), className)}
        >
            {hasOwn ? children : icon}
        </Button>
    );
}

/**
 * Renders the button that plays and pauses. It is an icon, unless you give
 * `children`.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerPlay />
 */
export function MediaPlayerPlay({
    onClick,
    ...props
}: BarButtonPropsType): ReactElement {
    const { media, state, labels } = useMediaPlayer("MediaPlayerPlay");
    const Glyph = state.paused ? PlayIcon : PauseIcon;

    return (
        <BarButton
            data-slot="media-player-play"
            {...props}
            iconName={state.paused ? labels.play : labels.pause}
            icon={<Glyph className="fill-current" aria-hidden="true" />}
            onClick={(event) => {
                togglePlay(media.current as HTMLMediaElement);

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders the line to seek on, with the part that has loaded. The arrow keys
 * move 5 seconds, Page Up and Page Down a tenth, and Home and End to the ends.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerSeek />
 */
export function MediaPlayerSeek({
    labelHidden = true,
    className,
    onKeyDown,
    ref,
    ...props
}: Omit<
    SliderPropsType,
    | "label"
    | "labelHidden"
    | "value"
    | "defaultValue"
    | "min"
    | "max"
    | "step"
    | "name"
> & {
    /**
     * Whether only a screen reader gets the name.
     * @defaultValue `true`
     */
    readonly labelHidden?: boolean | undefined;
}): ReactElement {
    const { media, kind, labels } = useMediaPlayer("MediaPlayerSeek");
    const { time, duration, loaded } = useMediaTime(media, kind);
    const line = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => line.current as HTMLDivElement, []);
    useEffect(() => {
        line.current?.style.setProperty(
            "--loaded",
            `${String(duration > 0 ? (loaded / duration) * 100 : 0)}%`,
        );
    }, [loaded, duration]);

    return (
        <Slider
            data-slot="media-player-seek"
            label={labels.seek}
            labelHidden={labelHidden}
            valueText={(value) => `${clockOf(value)} / ${clockOf(duration)}`}
            {...props}
            ref={line}
            value={time}
            max={duration || 1}
            step={0.1}
            disabled={duration === 0 || props.disabled === true}
            className={cn(mediaPlayerSeekClassName(kind), className)}
            onValueChange={(value) => {
                seekTo(media.current as HTMLMediaElement, value as number);
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.altKey || event.ctrlKey || event.metaKey) return;

                const { key } = event;
                const sideways = key === "ArrowLeft" || key === "ArrowRight";
                if (!sideways && key !== "ArrowUp" && key !== "ArrowDown")
                    return;

                event.preventDefault();
                const ahead = sideways
                    ? (key === "ArrowRight") !== isRtl(event.currentTarget)
                    : key === "ArrowUp";
                seekBy(media.current as HTMLMediaElement, ahead ? 5 : -5);
            }}
        />
    );
}

/**
 * Renders the time and the length, such as `0:05 / 1:30`.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerTime />
 */
export function MediaPlayerTime({
    className,
    ...props
}: ComponentPropsWithRef<"span">): ReactElement {
    const { media, kind } = useMediaPlayer("MediaPlayerTime");
    const { time, duration } = useMediaTime(media, kind);

    return (
        <span
            data-slot="media-player-time"
            {...props}
            className={cn(
                "px-1 text-sm whitespace-nowrap tabular-nums",
                kind === "video" && "me-auto",
                className,
            )}
        >
            {/* Only the words, so the margin is on the side the page ends at. */}
            <bdi dir="ltr">
                {clockOf(time)} / {clockOf(duration)}
            </bdi>
        </span>
    );
}

/**
 * Renders the button that silences and, where there is room, the line of the
 * volume.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerVolume />
 */
export function MediaPlayerVolume({
    className,
    ...props
}: ComponentPropsWithRef<"span">): ReactElement {
    const { media, kind, state, labels } = useMediaPlayer("MediaPlayerVolume");
    const loudness = state.muted ? 0 : Math.round(state.volume * 100);
    let Glyph = VolumeXIcon;
    if (loudness > 0) Glyph = loudness < 50 ? Volume1Icon : Volume2Icon;

    return (
        <span
            data-slot="media-player-volume"
            {...props}
            className={cn("flex shrink-0 items-center gap-1", className)}
        >
            <Button
                variant="ghost"
                size="icon-sm"
                className={mediaPlayerButtonClassName(kind)}
                aria-label={state.muted ? labels.unmute : labels.mute}
                onClick={() => {
                    toggleMute(media.current as HTMLMediaElement);
                }}
            >
                <Glyph aria-hidden="true" />
            </Button>
            <Slider
                label={labels.volume}
                labelHidden
                value={loudness}
                step={5}
                valueText={(value) => `${String(value)}%`}
                onValueChange={(value) => {
                    setVolume(
                        media.current as HTMLMediaElement,
                        (value as number) / 100,
                    );
                }}
                className={cn(
                    "hidden w-20 min-w-0 @md:grid",
                    kind === "video" &&
                        "**:data-[slot=slider-track]:bg-muted-dark **:data-[slot=slider-track]:before:bg-light",
                )}
            />
        </span>
    );
}

/**
 * Renders the menu of speeds, from half to double. Its button shows the speed,
 * unless you give `children` or a `label`. Their words name it, and an icon alone
 * keeps the name with the speed.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerSpeed />
 */
export function MediaPlayerSpeed({
    className,
    label,
    children = label,
    ...props
}: Omit<ButtonPropsType, "variant" | "size"> &
    GhostButtonType &
    SmallButtonType): ReactElement {
    const { media, kind, state, labels } = useMediaPlayer("MediaPlayerSpeed");
    const hasOwn = isDrawn(children);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                data-slot="media-player-speed"
                dir="ltr"
                variant="ghost"
                size="sm"
                {...props}
                aria-label={
                    props["aria-label"] ??
                    nameFor(
                        children,
                        `${labels.speed}: ${String(state.rate)}×`,
                        label,
                    )
                }
                className={cn(
                    mediaPlayerButtonClassName(kind),
                    "min-w-10 px-2 tabular-nums",
                    className,
                )}
            >
                {hasOwn ? children : <>{state.rate}×</>}
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="min-w-28">
                <DropdownMenuRadioGroup
                    label={labels.speed}
                    value={String(state.rate)}
                    onValueChange={(value) => {
                        setRate(
                            media.current as HTMLMediaElement,
                            Number(value),
                        );
                    }}
                >
                    {speeds.map((speed) => (
                        <DropdownMenuRadioItem
                            key={speed}
                            value={String(speed)}
                        >
                            {speed}×
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/**
 * Renders the button that shows and hides captions, an icon unless you give
 * `children`. It draws nothing for a sound, which shows none, and when the video
 * has no track of captions.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerCaptions />
 */
export function MediaPlayerCaptions({
    onClick,
    ...props
}: BarButtonPropsType): ReactElement | null {
    const { media, kind, state, labels } = useMediaPlayer("MediaPlayerCaptions");
    if (kind !== "video" || state.captions === "none") return null;
    const on = state.captions === "on";
    const Glyph = on ? CaptionsIcon : CaptionsOffIcon;

    return (
        <BarButton
            data-slot="media-player-captions"
            aria-pressed={on}
            {...props}
            iconName={labels.captions}
            icon={<Glyph aria-hidden="true" />}
            onClick={(event) => {
                toggleCaptions(media.current as HTMLMediaElement);

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders the button that moves a video into a small window, an icon unless you
 * give `children`. It draws nothing for a sound, and in a browser that cannot do
 * it.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerPictureInPicture />
 */
export function MediaPlayerPictureInPicture({
    onClick,
    ...props
}: BarButtonPropsType): ReactElement | null {
    const { media, kind, labels } = useMediaPlayer("MediaPlayerPictureInPicture");
    const can = useCanPictureInPicture();
    if (kind !== "video" || !can) return null;

    return (
        <BarButton
            data-slot="media-player-picture-in-picture"
            {...props}
            iconName={labels.pictureInPicture}
            icon={<PictureInPicture2Icon aria-hidden="true" />}
            onClick={(event) => {
                const video = media.current as HTMLVideoElement;
                const done =
                    document.pictureInPictureElement === video
                        ? document.exitPictureInPicture()
                        : video.requestPictureInPicture();
                done.catch(() => {});

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders the button that fills the screen with a video, and leaves it, an icon
 * unless you give `children`. It draws nothing for a sound, and in a browser that
 * cannot do it.
 *
 * @throws {Error} When it is not inside a `MediaPlayer`.
 * @example
 * <MediaPlayerFullscreen />
 */
export function MediaPlayerFullscreen({
    onClick,
    ...props
}: BarButtonPropsType): ReactElement | null {
    const { kind, labels, id } = useMediaPlayer("MediaPlayerFullscreen");
    const can = useCanFullscreen();
    const full = useSyncExternalStore(
        subscribeFullscreen,
        () => document.fullscreenElement?.id === id,
        () => false,
    );
    if (kind !== "video" || !can) return null;
    const Glyph = full ? MinimizeIcon : MaximizeIcon;

    return (
        <BarButton
            data-slot="media-player-fullscreen"
            {...props}
            iconName={full ? labels.exitFullscreen : labels.enterFullscreen}
            icon={<Glyph aria-hidden="true" />}
            onClick={(event) => {
                toggleFullscreen(document.getElementById(id) as Element);

                return onClick?.(event);
            }}
        />
    );
}
