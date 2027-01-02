import {
    BookmarkIcon,
    CalendarIcon,
    ChevronLeftIcon,
    ClockIcon,
    DownloadIcon,
    HeartIcon,
    MessageCircleIcon,
    MoreHorizontalIcon,
    SendIcon,
    XIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

/** The crops of one picture in the mosaic. */
const CROPS = [
    "[&>img]:object-left",
    "[&>img]:origin-top-right [&>img]:scale-[2.5]",
    "[&>img]:origin-bottom [&>img]:scale-[1.8]",
];

const SHAPES = [
    "rounded-full",
    "rounded-t-full rounded-b-md",
    "[clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]",
    "rounded-tl-[50%] rounded-br-[50%]",
];

const SHOTS = [
    "[&>img]:object-left",
    "[&>img]:scale-150",
    "[&>img]:origin-top-left [&>img]:scale-[2]",
    "[&>img]:object-right",
];

const SLIDES = [30, 42, 150];

const WALLPAPERS = [134, 133, 66, 107];

const PINS = [
    {
        spot: "right-32 bottom-14",
        name: "Ana",
        initials: "AN",
        text: "Can we get the nib a little sharper?",
    },
    {
        spot: "top-4 right-8",
        name: "Leo",
        initials: "LE",
        text: "Please crop the flower out.",
    },
];

/*** Cards with a picture as the main thing. */
export const cards = {
    abstractWave: () => (
        <Picture number={78} isMoving className="h-44 rounded-xl shadow-lg" />
    ),
    pictureAlbum: () => (
        <Tile className="grid grid-cols-3 gap-2 p-2">
            {[28, 33, 44, 84, 21, 148].map((number) => (
                <Picture
                    key={number}
                    number={number}
                    className="aspect-square rounded-md"
                />
            ))}
        </Tile>
    ),
    likedPhoto: () => (
        <div className="relative overflow-hidden rounded-xl text-sm text-light shadow-lg">
            <Picture number={56} isMoving className="h-52" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-dark to-transparent p-4 pt-12">
                <p className="font-semibold">First snow</p>
                <HeartIcon className={`size-5 fill-current ${MOVES.beat}`} />
            </div>
        </div>
    ),
    pictureTiles: () => (
        <Split ratio="3:2" className="h-56">
            <Picture
                number={21}
                isMoving
                className="h-full min-h-0 rounded-xl shadow-lg"
            />
            <Pile>
                <Picture number={57} className="h-0 rounded-xl shadow-lg" />
                <Picture number={101} className="h-0 rounded-xl shadow-lg" />
            </Pile>
        </Split>
    ),
    pictureStrip: () => (
        <Split ratio="1:1:1">
            {[65, 77, 110].map((number) => (
                <Picture
                    key={number}
                    number={number}
                    className="h-32 rounded-xl shadow-lg"
                />
            ))}
        </Split>
    ),
    wallpaperPicker: () => (
        <Steps count={WALLPAPERS.length}>
            {(step) => (
                <Tile className="border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex justify-center gap-4">
                        <div className="relative h-64 w-32 overflow-hidden rounded-3xl border-4 border-dark">
                            {WALLPAPERS.map((picture, index) => (
                                <div
                                    key={picture}
                                    className={cn(
                                        "absolute inset-0 transition-opacity duration-500",
                                        index !== step && "opacity-0",
                                    )}
                                >
                                    <Picture
                                        number={picture}
                                        className="h-full"
                                    />
                                </div>
                            ))}
                            <span className="absolute top-2 left-1/2 h-3 w-12 -translate-x-1/2 rounded-full bg-dark" />
                            <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-dark to-transparent pt-6 text-center text-light">
                                <p className="text-xs font-medium">
                                    Fri, 1 January
                                </p>
                                <p className="text-4xl font-semibold">9:41</p>
                            </div>
                        </div>
                        <div className="flex flex-col justify-between">
                            {WALLPAPERS.map((picture, index) => (
                                <div
                                    key={picture}
                                    className={cn(
                                        "rounded-xl border-2 border-transparent p-0.5 transition-colors duration-300",
                                        index === step && "border-tone-10-dark",
                                    )}
                                >
                                    <Picture
                                        number={picture}
                                        className="h-12 w-16 rounded-lg"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                    <Button className="w-full">Set wallpaper</Button>
                </Tile>
            )}
        </Steps>
    ),
    magnifier: () => (
        <Tile className="items-center border-0 bg-tone-4-accent text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
            <div className="relative flex size-52 items-center justify-center">
                <svg
                    viewBox="0 0 100 100"
                    className={`absolute inset-0 size-full ${MOVES.turn}`}
                >
                    <circle
                        cx="50"
                        cy="50"
                        r="47"
                        fill="none"
                        strokeWidth="4"
                        strokeDasharray="1 3.92"
                        className="stroke-tone-4"
                    />
                </svg>
                <Picture number={49} className="size-44 rounded-full" />
                <span className="absolute right-0 bottom-0 rounded-full bg-card px-3 py-1.5 text-xs font-semibold shadow-lg dark:bg-muted-accent">
                    2x
                </span>
            </div>
            <p className="font-semibold">Maple leaves, close up</p>
        </Tile>
    ),
    photoDetails: () => (
        <div className="relative flex h-80 flex-col justify-between overflow-hidden rounded-xl p-3 text-sm text-light shadow-lg">
            <Picture
                number={124}
                isMoving
                className="absolute inset-0 h-full"
            />
            <div className="relative flex justify-between">
                {[ChevronLeftIcon, HeartIcon].map((Icon, index) => (
                    <span
                        key={index}
                        className="rounded-full bg-overlay p-2 backdrop-blur-md"
                    >
                        <Icon className="size-4" />
                    </span>
                ))}
            </div>
            <div className="relative space-y-3 rounded-xl bg-overlay p-3 backdrop-blur-md">
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        White blossom
                    </p>
                    <p className="text-xs">2400 x 3000, WebP</p>
                </div>
                <div className="flex gap-2">
                    <Button size="sm" variant="secondary" className="flex-1">
                        Use as cover
                    </Button>
                    <Button
                        size="icon-sm"
                        variant="secondary"
                        aria-label="Download"
                    >
                        <DownloadIcon />
                    </Button>
                </div>
            </div>
        </div>
    ),
    autumnSet: () => (
        <div className="relative space-y-4">
            <Picture
                number={99}
                isMoving
                className="h-28 rounded-xl shadow-lg"
            />
            <Split ratio="2:3">
                <Picture number={17} className="h-28 rounded-xl shadow-lg" />
                <Picture number={13} className="h-28 rounded-xl shadow-lg" />
            </Split>
            <div className="absolute inset-x-0 top-24 flex justify-center">
                <span className="flex items-center gap-2 rounded-full border bg-card py-1.5 ps-4 pe-1.5 text-sm font-semibold shadow-xl">
                    Autumn set
                    <Badge variant="secondary">3 photos</Badge>
                </span>
            </div>
        </div>
    ),
    shapeMasks: () => (
        <Tile className="gap-3">
            <div className="grid grid-cols-4 gap-2">
                {SHAPES.map((shape, index) => (
                    <Picture
                        key={shape}
                        number={105}
                        className={cn("h-20", shape, SHOTS[index])}
                    />
                ))}
            </div>
            <p className="flex justify-between font-semibold">
                Shape masks
                <span className="text-xs font-normal">4 cuts</span>
            </p>
        </Tile>
    ),
    pictureMosaic: () => (
        <Split ratio="2:1" className="h-60">
            <Picture
                number={127}
                isMoving
                className={cn("h-full rounded-xl shadow-lg", CROPS[0])}
            />
            <Pile>
                <Picture
                    number={127}
                    className={cn("h-0 rounded-xl shadow-lg", CROPS[1])}
                />
                <Picture
                    number={127}
                    className={cn("h-0 rounded-xl shadow-lg", CROPS[2])}
                />
            </Pile>
        </Split>
    ),
    pictureSpotlight: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="items-center px-0">
                    <div className="flex w-full items-center gap-2">
                        {[2, 0, 1].map((offset, place) => (
                            <div
                                key={offset}
                                className={cn(
                                    "relative overflow-hidden",
                                    place === 1
                                        ? "h-44 flex-1 rounded-xl shadow-lg"
                                        : "h-32 w-10",
                                    place === 0 && "rounded-e-lg",
                                    place === 2 && "rounded-s-lg",
                                )}
                            >
                                {SLIDES.map((number, index) => (
                                    <Picture
                                        key={number}
                                        number={number}
                                        className={cn(
                                            "absolute inset-0 h-full transition-opacity duration-700",
                                            index !== (step + offset) % 3 &&
                                                "opacity-0",
                                        )}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                    <Pagination label="Photos" count={3} page={step + 1} />
                </Tile>
            )}
        </Steps>
    ),
    scheduledPost: () => (
        <Tile>
            <div className="flex items-center gap-2">
                <Avatar label="Maya">
                    <AvatarFallback>MA</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <p className="font-semibold">Maya</p>
                    <p className="text-xs text-muted-foreground">
                        58 of 280 letters
                    </p>
                </div>
                <Badge variant="warn-light">Draft</Badge>
            </div>
            <p>
                Fresh peppers and tomatoes are in. Come early on Saturday!
                <span
                    className={cn(
                        "ms-0.5 inline-block h-4 w-0.5 bg-foreground align-middle",
                        MOVES.blink,
                    )}
                />
            </p>
            <div className="relative">
                <Picture number={101} className="h-20 rounded-lg" />
                <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-card">
                    <XIcon className="size-4" />
                </span>
            </div>

            <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-2 border-t pt-3">
                <p className="flex items-center gap-2 rounded-lg border px-3 py-2">
                    <CalendarIcon className="size-4" /> Sat, 2 January
                </p>
                <p className="flex items-center gap-2 rounded-lg border px-3 py-2">
                    <ClockIcon className="size-4" /> 09:00
                </p>
            </div>
            <Button className="w-full">
                <SendIcon /> Schedule
            </Button>
        </Tile>
    ),
    photoFeedback: () => (
        <Steps count={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative">
                        <Picture number={91} className="h-44" />
                        {PINS.map(({ name, spot }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "absolute grid size-7 place-items-center rounded-full rounded-bl-none border-2 border-light bg-dark text-xs font-semibold text-light transition duration-300",
                                    spot,
                                    index === step &&
                                        "scale-125 bg-tone-2 text-tone-2-light",
                                )}
                            >
                                {index + 1}
                            </span>
                        ))}
                    </div>
                    <div className="grid p-3">
                        {PINS.map(({ name, initials, text }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "col-start-1 row-start-1 flex gap-2 transition-opacity duration-300",
                                    index !== step && "opacity-0",
                                )}
                            >
                                <Avatar size="sm" label={name}>
                                    <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="flex justify-between text-xs">
                                        <span className="font-semibold">
                                            {name}, comment {index + 1}
                                        </span>
                                        <span className="text-muted-foreground">
                                            10 min ago
                                        </span>
                                    </p>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2 border-t p-3">
                        <Button size="sm" variant="outline">
                            Reply
                        </Button>
                        <Button size="sm" className="ms-auto">
                            Approve photo
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    photoPost: () => (
        <Steps count={2} start={1}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-3 p-3">
                        <Avatar label="Leo">
                            <AvatarFallback>Leo</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="font-semibold">leo.outside</p>
                            <p className="text-xs text-muted-foreground">
                                Taranaki, New Zealand
                            </p>
                        </div>
                        <MoreHorizontalIcon className="size-5" />
                    </div>
                    <Picture number={56} className="h-36" />
                    <div className="space-y-1 p-3">
                        <div className="flex items-center gap-3">
                            <HeartIcon
                                className={cn(
                                    "size-5 transition-colors duration-300",
                                    step === 1 &&
                                        "scale-110 fill-danger text-danger-dark",
                                )}
                            />
                            <MessageCircleIcon className="size-5" />
                            <SendIcon className="size-5" />
                            <BookmarkIcon className="ms-auto size-5" />
                        </div>
                        <p className="font-semibold tabular-nums">
                            {248 + step} likes
                        </p>
                        <p>Up at five for this. Worth it.</p>
                        <p className="text-muted-foreground">
                            <span className="font-semibold text-foreground">
                                nora
                            </span>{" "}
                            That light on the peak!
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
