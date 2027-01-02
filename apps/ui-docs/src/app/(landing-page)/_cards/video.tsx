import {
    BookmarkIcon,
    CaptionsIcon,
    CheckIcon,
    CompassIcon,
    HeartIcon,
    HouseIcon,
    MaximizeIcon,
    MousePointer2Icon,
    PauseIcon,
    PictureInPicture2Icon,
    PlayIcon,
    SearchIcon,
    SendIcon,
    SettingsIcon,
    Share2Icon,
    SkipBackIcon,
    SkipForwardIcon,
    SquareIcon,
    TvIcon,
    Volume2Icon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, SoundBars, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const PLAYS = [
    { at: "2:10", scale: 0.25 },
    { at: "3:45", scale: 0.45 },
    { at: "5:20", scale: 0.65 },
];

const CHAPTERS = [
    { at: "0:00", name: "Pick a color", length: "2 min" },
    { at: "2:04", name: "Build the card", length: "4 min" },
    { at: "6:30", name: "Add a gallery", length: "3 min" },
    { at: "9:12", name: "Try dark mode", length: "1 min" },
];

const LESSONS = [
    {
        name: "First page",
        time: "4:12",
        tone: "bg-tone-3-accent text-tone-3-dark",
    },
    {
        name: "Buttons",
        time: "6:05",
        tone: "bg-tone-9-accent text-tone-9-dark",
    },
    { name: "Forms", time: "8:40", tone: "bg-tone-6-accent text-tone-6-dark" },
];

const THUMBS = [63, 79, 104];

const QUALITIES = [
    { name: "1080p", bars: 4 },
    { name: "720p", bars: 3 },
    { name: "480p", bars: 2 },
];

const REC_TIMES = ["00:12", "00:13", "00:14", "00:15"];

const CURSOR = [
    "translate-x-8 translate-y-4",
    "translate-x-32 translate-y-8",
    "translate-x-20 translate-y-20",
    "translate-x-44 translate-y-16",
];

const CAPTION_SIZES = [
    { name: "S", look: "text-xs" },
    { name: "M", look: "text-sm" },
    { name: "L", look: "text-base" },
];

const CLIPS = [
    { name: "Install", length: "1:20", number: 30 },
    { name: "Theme colors", length: "3:05", number: 42 },
    { name: "First form", length: "4:48", number: 67 },
    { name: "Dark mode", length: "2:12", number: 17 },
];

const TIMES = ["2:14", "2:17", "2:20", "2:23"];

const LINES = [
    { at: "04:12", text: "Two fingers on the second fret." },
    { at: "04:18", text: "Now strum down, slow and even." },
    { at: "04:25", text: "Let every string ring out." },
];

const ALBUMS = [
    { name: "Low tide", picture: 134 },
    { name: "Six strings", picture: 104 },
    { name: "Night drive", picture: 131 },
];

const PLAYED = [
    { time: "1:12", scale: "0.3" },
    { time: "1:36", scale: "0.4" },
    { time: "2:00", scale: "0.5" },
    { time: "2:24", scale: "0.6" },
];

const WAVE = [
    3, 5, 8, 6, 10, 12, 7, 4, 6, 9, 12, 8, 5, 7, 11, 9, 6, 3, 5, 8, 10, 7, 4, 6,
    9, 5, 3, 4,
];

const SHOWS = [
    { name: "North of the Pass", picture: 56 },
    { name: "City at Night", picture: 99 },
    { name: "The Long Pier", picture: 45 },
    { name: "Deep Forest", picture: 52 },
];

/*** Cards about video. */
export const cards = {
    videoPlayer: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative h-44 bg-dark text-light">
                        <Picture number={3} className="h-full" />
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pt-8">
                            <div className="h-1 overflow-hidden rounded-full bg-muted-dark">
                                <span
                                    className="block h-full origin-left bg-tone-8 transition-transform duration-700"
                                    style={{
                                        scale: `${PLAYS[step]!.scale} 1`,
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-3 pt-2">
                                <PauseIcon className="size-5" />
                                <Volume2Icon className="size-5" />
                                <span className="flex-1 font-mono text-xs">
                                    {PLAYS[step]!.at} / 8:00
                                </span>
                                <CaptionsIcon className="size-5" />
                                <SettingsIcon className="size-5" />
                                <MaximizeIcon className="size-5" />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-4">
                        <Avatar>
                            <AvatarFallback>DW</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">A walk in the woods</p>
                            <p className="text-xs text-muted-foreground">
                                Docs Writer, 8 minutes
                            </p>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    videoChapters: () => (
        <Steps count={4} every={3}>
            {(step) => (
                <Tile className="gap-1">
                    <p className="pb-2 text-lg leading-6 font-semibold">
                        Chapters
                    </p>
                    {CHAPTERS.map(({ at, name, length }, index) => (
                        <div key={at} className="flex gap-3">
                            <span className="w-8 font-mono text-xs leading-6 text-muted-foreground">
                                {at}
                            </span>
                            <span className="flex flex-col items-center">
                                <span
                                    className={cn(
                                        "flex size-6 items-center justify-center rounded-full border-2 transition-colors duration-300",
                                        index <= step
                                            ? "border-tone-10 bg-tone-10-accent text-tone-10-dark"
                                            : "border-muted-light",
                                    )}
                                >
                                    {index < step && (
                                        <CheckIcon className="size-3" />
                                    )}
                                    {index === step && (
                                        <PlayIcon className="size-3" />
                                    )}
                                </span>
                                {index < CHAPTERS.length - 1 && (
                                    <span className="h-6 w-0.5 bg-muted-light" />
                                )}
                            </span>
                            <div>
                                <p className="font-semibold">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {length}
                                </p>
                            </div>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    videoPage: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-0 p-0">
                    <div className="relative">
                        <Picture number={66} className="h-32" />
                        <span className="absolute inset-0 grid place-items-center">
                            <span className="grid size-12 place-items-center rounded-full bg-overlay text-light">
                                <PlayIcon className="size-6 fill-current" />
                            </span>
                        </span>
                        <div className="absolute inset-x-0 bottom-0 space-y-1.5 bg-linear-to-t from-dark to-transparent p-3 text-light">
                            <p className="text-xs tabular-nums">
                                {TIMES[step]} / 9:40
                            </p>
                            <div className="h-1 overflow-hidden rounded-full bg-overlay">
                                <div
                                    className="h-full origin-left bg-danger transition-transform duration-700"
                                    style={{
                                        scale: `${0.23 + step * 0.03} 1`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-3 p-4">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Above the clouds at sunrise
                            </p>
                            <p className="text-xs">
                                Mountain trips with Ivan, 24K views
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                className="flex-1 bg-primary-foreground text-primary hover:bg-primary-foreground dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary-dark"
                            >
                                <BookmarkIcon /> Save
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 border-primary-foreground hover:bg-primary-dark dark:border-border dark:hover:bg-muted-accent"
                            >
                                <Share2Icon /> Share
                            </Button>
                        </div>
                        <div className="flex items-center gap-3 border-t border-primary-light pt-3 dark:border-border">
                            <Picture
                                number={54}
                                className="h-12 w-20 rounded-md"
                            />
                            <div>
                                <p className="text-xs">Up next, 6:12</p>
                                <p className="font-semibold">
                                    A night by the lake
                                </p>
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    captionSettings: () => (
        <Steps count={3} every={3} start={1}>
            {(step) => (
                <div className="relative h-72 overflow-hidden rounded-xl text-sm shadow-lg">
                    <Picture number={99} className="absolute inset-0 h-full" />
                    <div className="absolute top-3 right-3 w-52 space-y-3 rounded-lg border bg-card p-3 shadow-xl">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">Captions</p>
                            <Switch
                                aria-label="Captions"
                                defaultChecked
                                size="sm"
                            />
                        </div>
                        <ToggleGroup
                            label="Text size"
                            size="sm"
                            options={CAPTION_SIZES.map(({ name }) => name)}
                            value={[CAPTION_SIZES[step]!.name]}
                        />
                        <Checkbox label="Dark background" defaultChecked />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex h-20 flex-col items-center justify-end gap-2 bg-linear-to-t from-dark to-transparent p-3 text-light">
                        <p
                            className={cn(
                                "rounded-md bg-overlay px-2 py-0.5",
                                CAPTION_SIZES[step]!.look,
                            )}
                        >
                            Now add the header.
                        </p>
                        <Progress value={40} size="sm" label="Played" />
                    </div>
                </div>
            )}
        </Steps>
    ),
    voiceRecorder: () => (
        <Steps count={4} every={1}>
            {(step) => (
                <Tile look="soft" className="gap-2 p-3">
                    <div className="flex items-center gap-3 rounded-full border bg-card p-1.5 ps-4 shadow-sm dark:bg-muted-accent">
                        <span
                            className={cn(
                                "size-2 rounded-full bg-danger",
                                MOVES.blink,
                            )}
                        />
                        <span className="font-mono">{REC_TIMES[step]}</span>
                        <SoundBars className="flex-1 justify-center text-secondary-dark" />
                        <Button
                            size="icon"
                            variant="danger"
                            className="rounded-full"
                            aria-label="Stop"
                        >
                            <SquareIcon className="fill-current" />
                        </Button>
                    </div>
                    <p className="text-center text-xs text-muted-foreground">
                        Voice note for the Button page
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    lessonPlaylist: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile look="soft" className="gap-2">
                    <TileTitle title="Lessons" text="Watch them in order" />
                    {LESSONS.map(({ name, time, tone }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex items-center gap-3 rounded-lg border p-2 transition-colors duration-300",
                                index === step
                                    ? "border-secondary bg-card dark:bg-muted-accent"
                                    : "border-transparent",
                            )}
                        >
                            <span
                                className={cn(
                                    "flex h-10 w-16 items-center justify-center rounded-md",
                                    tone,
                                )}
                            >
                                <PlayIcon className="size-4 fill-current" />
                            </span>
                            <span className="flex-1 font-semibold">{name}</span>
                            <span className="font-mono text-xs">{time}</span>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    liveStream: () => (
        <Tile className="relative h-64 justify-between border-0 p-3 text-light">
            <Picture number={62} isMoving className="absolute inset-0 h-full" />
            <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent" />
            <div className="relative flex items-center justify-between">
                <Badge variant="danger">
                    <span
                        className={cn(
                            "me-1 inline-block size-1.5 rounded-full bg-current",
                            MOVES.blink,
                        )}
                    />
                    Live
                </Badge>
                <span className="rounded-full bg-overlay px-2 py-1 text-xs">
                    Night sky
                </span>
            </div>
            <div className="relative space-y-1.5">
                <p className="w-fit rounded-lg bg-overlay px-2 py-1">
                    <b>Theme Designer</b> So clear!
                </p>
                <p className="w-fit rounded-lg bg-overlay px-2 py-1">
                    <b>Page Builder</b> Zoom in, please.
                </p>
                <div className="flex items-center gap-2">
                    <span className="flex-1 rounded-full border px-3 py-1.5">
                        Say hello
                    </span>
                    <HeartIcon
                        className={cn(
                            "size-6 fill-tone-9 stroke-tone-9",
                            MOVES.beat,
                        )}
                    />
                </div>
            </div>
        </Tile>
    ),
    photoStory: () => (
        <Split ratio="3:2">
            <Steps count={3} every={2}>
                {(step) => (
                    <div className="rounded-3xl border bg-dark p-1.5 shadow-lg">
                        <div className="relative h-72 overflow-hidden rounded-2xl text-light">
                            <Picture number={131} className="h-full" />
                            <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-t from-dark to-transparent p-2">
                                <div className="space-y-2">
                                    <div className="flex gap-1">
                                        {[0, 1, 2].map((part) => (
                                            <span
                                                key={part}
                                                className={cn(
                                                    "h-1 flex-1 rounded-full transition-colors duration-300",
                                                    part <= step
                                                        ? "bg-light"
                                                        : "bg-muted-dark",
                                                )}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs">Page Builder</p>
                                </div>
                                <div>
                                    <p className="text-lg leading-6 font-semibold">
                                        Rain in town
                                    </p>
                                    <p className="flex items-center justify-between pt-2 text-xs">
                                        Reply
                                        <SendIcon className="size-4" />
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </Steps>
            <Pile>
                <Tile className="items-center justify-center border-0 bg-tone-9-accent p-3 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-3xl font-semibold">24h</p>
                    <p className="text-center text-xs">Then it goes away</p>
                </Tile>
                <Tile className="items-center justify-center p-3">
                    <svg viewBox="0 0 48 48" className="size-12" aria-hidden>
                        <circle
                            cx="24"
                            cy="24"
                            r="21"
                            fill="none"
                            className="stroke-tone-7"
                            strokeWidth="4"
                            strokeDasharray="38 6"
                        />
                        <circle
                            cx="24"
                            cy="24"
                            r="14"
                            className="fill-tone-7"
                        />
                        <path
                            d="M24 17 V31 M17 24 H31"
                            className="stroke-card"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                    </svg>
                    <p className="text-xs">Add yours</p>
                </Tile>
            </Pile>
        </Split>
    ),
    thumbnailPicker: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile>
                    <TileTitle title="Pick a cover" />
                    <Picture
                        number={THUMBS[step]!}
                        className="h-32 rounded-lg"
                    />
                    <div className="grid grid-cols-3 gap-2">
                        {THUMBS.map((number, index) => (
                            <div
                                key={number}
                                className={cn(
                                    "rounded-lg border-2 p-0.5 transition-colors duration-300",
                                    index === step
                                        ? "border-secondary"
                                        : "border-transparent",
                                )}
                            >
                                <Picture
                                    number={number}
                                    className="h-12 rounded-md"
                                />
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    videoQuality: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-2">
                    <p className="flex items-center gap-2 text-lg leading-6 font-semibold">
                        <SettingsIcon className="size-5" />
                        Quality
                    </p>
                    {QUALITIES.map(({ name, bars }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-300",
                                index === step
                                    ? "bg-tone-2-accent text-tone-2-dark"
                                    : "bg-muted-accent",
                            )}
                        >
                            <CheckIcon
                                className={cn(
                                    "size-4 transition-opacity",
                                    index !== step && "opacity-0",
                                )}
                            />
                            <span className="flex-1 font-semibold">{name}</span>
                            <span className="flex h-4 items-end gap-0.5">
                                {["h-1", "h-2", "h-3", "h-4"].map(
                                    (height, bar) => (
                                        <span
                                            key={height}
                                            className={cn(
                                                "w-1.5 rounded-sm",
                                                height,
                                                bar < bars
                                                    ? "bg-current"
                                                    : "bg-muted-light",
                                            )}
                                        />
                                    ),
                                )}
                            </span>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    mediaLibrary: () => (
        <Tile className="gap-3 p-3">
            <Input
                label="Search media"
                size="sm"
                placeholder="Search clips"
                name="clip"
            />
            <div className="grid grid-cols-2 gap-2">
                {CLIPS.map(({ name, length, number }, index) => (
                    <div key={name}>
                        <div
                            className={cn(
                                "relative overflow-hidden rounded-lg border-2",
                                index
                                    ? "border-transparent"
                                    : "border-secondary",
                            )}
                        >
                            <Picture number={number} className="h-20" />
                            <Badge
                                variant="secondary"
                                className="absolute right-1 bottom-1"
                            >
                                {length}
                            </Badge>
                        </div>
                        <p className="pt-1 text-xs">{name}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    pictureInPicture: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center gap-2 border-b px-3 py-2">
                <PictureInPicture2Icon className="size-4" />
                <p className="font-semibold">Picture in picture</p>
            </div>
            <div className="relative h-40 p-3">
                <p className="h-2 w-32 rounded-full bg-muted-dark" />
                <div className="space-y-2 pt-3">
                    {["w-64", "w-56", "w-60", "w-24", "w-20", "w-24"].map(
                        (width, index) => (
                            <p
                                key={index}
                                className={cn(
                                    "h-2 rounded-full bg-muted-light",
                                    width,
                                )}
                            />
                        ),
                    )}
                </div>
                <div
                    className={cn(
                        "absolute right-3 bottom-3 w-32 rounded-lg border bg-card p-1 shadow-xl",
                        MOVES.float,
                    )}
                >
                    <svg
                        viewBox="0 0 120 72"
                        className="w-full rounded-md"
                        aria-hidden
                    >
                        <rect
                            width="120"
                            height="72"
                            className="fill-tone-10-dark"
                        />
                        <circle cx="90" cy="20" r="9" className="fill-tone-6" />
                        <path
                            d="M0 72 Q36 30 72 56 T120 50 V72 Z"
                            className="fill-tone-9"
                        />
                        <circle cx="60" cy="36" r="13" className="fill-light" />
                        <path
                            d="M56 30 L67 36 L56 42 Z"
                            className="fill-dark"
                        />
                    </svg>
                </div>
            </div>
        </Tile>
    ),
    screenRecording: () => (
        <Steps count={4} every={1}>
            {(step) => (
                <Tile look="secondary" className="p-3">
                    <div className="relative h-36 rounded-lg bg-card text-foreground dark:bg-background">
                        <div className="flex gap-1 border-b p-2">
                            <span className="size-2 rounded-full bg-tone-8" />
                            <span className="size-2 rounded-full bg-tone-6" />
                            <span className="size-2 rounded-full bg-tone-4" />
                        </div>
                        <div className="grid grid-cols-3 gap-2 p-2">
                            <span className="h-14 rounded-md bg-tone-1-accent" />
                            <span className="h-14 rounded-md bg-tone-5-accent" />
                            <span className="h-14 rounded-md bg-tone-9-accent" />
                            <span className="col-span-3 h-6 rounded-md bg-muted-accent" />
                        </div>
                        <MousePointer2Icon
                            className={cn(
                                "absolute top-4 left-4 size-5 fill-current transition-transform duration-700",
                                CURSOR[step],
                            )}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <span
                                className={cn(
                                    "size-3 rounded-full bg-secondary-foreground dark:bg-danger",
                                    MOVES.blink,
                                )}
                            />
                            Recording screen
                        </span>
                        <span className="font-mono">{REC_TIMES[step]}</span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    guitarLesson: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative">
                        <Picture number={104} className="h-36" />
                        <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-card">
                            <PlayIcon className="size-6" />
                        </span>
                        <div className="absolute inset-x-0 bottom-0 space-y-1 bg-linear-to-t from-dark to-transparent p-3 text-xs text-light">
                            <p className="flex justify-between">
                                <span>04:18</span>
                                <span>11:40</span>
                            </p>
                            <div className="h-1 overflow-hidden rounded-full bg-overlay">
                                <div
                                    className="h-full origin-left bg-light transition-transform duration-300"
                                    style={{
                                        scale: `${0.32 + step * 0.04} 1`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2 p-3">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Guitar basics, lesson 7 of 18
                            </p>
                            <p className="text-lg leading-6 font-semibold">
                                Your first E minor
                            </p>
                        </div>
                        <div>
                            {LINES.map(({ at, text }, index) => (
                                <p
                                    key={at}
                                    className={cn(
                                        "flex gap-2 rounded-md p-1.5 text-xs transition-colors duration-300",
                                        index === step
                                            ? "bg-tone-6-accent text-tone-6-dark"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    <span className="tabular-nums">{at}</span>
                                    <span className="font-medium">{text}</span>
                                </p>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    videoControls: () => (
        <Steps count={4} start={1} every={1}>
            {(step) => (
                <Tile look="primary" className="gap-3 p-2">
                    <div className="relative h-36 overflow-hidden rounded-lg">
                        <Picture number={62} isMoving className="h-full" />
                        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                            <p className="font-semibold">Motion tour</p>
                            <p className="text-xs">How parts open and close</p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 rounded-lg bg-card p-3 text-foreground dark:bg-muted-accent">
                        <Slider
                            label="Time"
                            labelHidden
                            value={[18, 34, 50, 66][step]!}
                        />
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                                {["0:22", "0:41", "1:00", "1:19"][step]}
                            </span>
                            <div className="flex items-center gap-1">
                                <Button
                                    size="icon-sm"
                                    variant="ghost"
                                    aria-label="Back"
                                >
                                    <SkipBackIcon />
                                </Button>
                                <Button
                                    size="icon"
                                    aria-label="Pause"
                                    className="rounded-full"
                                >
                                    <PauseIcon />
                                </Button>
                                <Button
                                    size="icon-sm"
                                    variant="ghost"
                                    aria-label="Next"
                                >
                                    <SkipForwardIcon />
                                </Button>
                            </div>
                            <Volume2Icon className="size-4" />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    musicPlayer: () => (
        <Steps count={4}>
            {(step) => (
                <Tile look="primary">
                    <div className="grid grid-cols-3 items-end gap-2">
                        {ALBUMS.map(({ name, picture }) => (
                            <div key={name}>
                                <Picture
                                    number={picture}
                                    className="h-20 rounded-lg"
                                />
                                <p className="pt-1 text-xs">{name}</p>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Open road
                            </p>
                            <p className="text-xs">Leo Marsh, Six strings</p>
                        </div>
                        <SoundBars />
                    </div>
                    <div className="space-y-1">
                        <div className="h-1 overflow-hidden rounded-full bg-primary-light dark:bg-muted">
                            <div
                                className="h-full origin-left bg-primary-foreground transition-transform duration-300 dark:bg-primary"
                                style={{ scale: `${PLAYED[step]!.scale} 1` }}
                            />
                        </div>
                        <p className="flex justify-between text-xs tabular-nums">
                            <span>{PLAYED[step]!.time}</span>
                            <span>4:00</span>
                        </p>
                    </div>
                    <div className="flex items-center justify-center gap-6">
                        <SkipBackIcon className="size-5 fill-current" />
                        <span className="grid size-12 place-items-center rounded-full bg-primary-foreground text-primary dark:bg-primary dark:text-primary-foreground">
                            <PauseIcon className="size-5 fill-current" />
                        </span>
                        <SkipForwardIcon className="size-5 fill-current" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    audioPlayer: () => (
        <Steps count={5} start={2} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center gap-3">
                        <Picture
                            number={63}
                            className="size-14 shrink-0 rounded-lg"
                        />
                        <div className="grow">
                            <p className="font-semibold">Motion talk</p>
                            <p className="text-xs">Theme Designer</p>
                        </div>
                        <SoundBars />
                    </div>
                    <div className="flex h-12 items-center justify-between">
                        {WAVE.map((height, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "w-1.5 rounded-full transition-colors duration-500",
                                    index < (step + 1) * 5
                                        ? "bg-tone-1"
                                        : "bg-muted-foreground dark:bg-muted-dark",
                                )}
                                style={{ height: height * 4 }}
                            />
                        ))}
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="font-mono text-xs">1:12</span>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="secondary"
                                size="icon-sm"
                                aria-label="Back"
                            >
                                <SkipBackIcon />
                            </Button>
                            <Button variant="secondary" aria-label="Play">
                                <PlayIcon />
                                Play
                            </Button>
                            <Button
                                variant="secondary"
                                size="icon-sm"
                                aria-label="Forward"
                            >
                                <SkipForwardIcon />
                            </Button>
                        </div>
                        <span className="font-mono text-xs">3:40</span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    streamingHome: () => (
        <Steps count={SHOWS.length}>
            {(step) => (
                <Tile className="flex-row gap-0 border-dark bg-dark p-0 text-light">
                    <div className="flex w-10 flex-col items-center justify-center gap-4">
                        <span className="grid size-8 place-items-center rounded-lg bg-light text-dark">
                            <HouseIcon className="size-4" />
                        </span>
                        <SearchIcon className="size-4" />
                        <CompassIcon className="size-4" />
                        <TvIcon className="size-4" />
                        <BookmarkIcon className="size-4" />
                    </div>
                    <div className="relative h-64 flex-1">
                        {SHOWS.map(({ name, picture }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "absolute inset-0 transition-opacity duration-500",
                                    index !== step && "opacity-0",
                                )}
                            >
                                <Picture number={picture} className="h-64" />
                            </div>
                        ))}
                        <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-dark to-transparent p-3">
                            <div>
                                <p className="text-2xl font-semibold">
                                    {SHOWS[step]!.name}
                                </p>
                                <p className="text-xs">2026, 6 episodes</p>
                            </div>
                            <span className="flex w-fit items-center gap-1 rounded-lg bg-light px-3 py-1.5 font-semibold text-dark">
                                <PlayIcon className="size-4 fill-current" />
                                Play
                            </span>
                            <div className="grid grid-cols-4 gap-1.5">
                                {SHOWS.map(({ name, picture }, index) => (
                                    <div
                                        key={name}
                                        className={cn(
                                            "rounded-md border-2 border-transparent transition-colors duration-300",
                                            index === step && "border-light",
                                        )}
                                    >
                                        <Picture
                                            number={picture}
                                            className="h-10 rounded-sm"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    calmSounds: () => (
        <Steps count={20} start={7} every={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-center gap-3">
                        <Picture number={64} className="size-14 rounded-md" />
                        <div className="flex-1">
                            <p className="font-semibold">Night sky</p>
                            <p className="text-muted-foreground">Calm sounds</p>
                        </div>
                        <SoundBars className="text-secondary-dark" />
                    </div>
                    <Progress
                        value={3 + step * 5}
                        size="sm"
                        label="Night sky"
                    />
                    <div className="flex items-center justify-center gap-2">
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Back"
                        >
                            <SkipBackIcon />
                        </Button>
                        <Button
                            size="icon"
                            className="rounded-full"
                            aria-label="Pause"
                        >
                            <PauseIcon />
                        </Button>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Next"
                        >
                            <SkipForwardIcon />
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
