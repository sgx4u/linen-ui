import {
    AlignCenterVerticalIcon,
    AlignEndVerticalIcon,
    AlignStartVerticalIcon,
    CircleIcon,
    DownloadIcon,
    EyeIcon,
    HandIcon,
    LeafIcon,
    MousePointer2Icon,
    PenToolIcon,
    SquareIcon,
    TypeIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

/** The places of the handles of a selected shape. */
const HANDLES = [
    "-top-1 -left-1",
    "-top-1 left-1/2 -ms-1",
    "-top-1 -right-1",
    "top-1/2 -mt-1 -left-1",
    "top-1/2 -mt-1 -right-1",
    "-bottom-1 -left-1",
    "-bottom-1 left-1/2 -ms-1",
    "-bottom-1 -right-1",
];

/** Where the selected shape goes, with its numbers. */
const MOVESTO = [
    { move: "translate-x-0 translate-y-0", x: 24, y: 40 },
    { move: "translate-x-12 translate-y-0", x: 72, y: 40 },
    { move: "translate-x-12 translate-y-8", x: 72, y: 72 },
];

const TOOLS = [
    MousePointer2Icon,
    HandIcon,
    SquareIcon,
    CircleIcon,
    PenToolIcon,
    TypeIcon,
];

const LAYERS = [
    { name: "Title", swatch: "bg-tone-9", face: "fill-tone-9" },
    { name: "Picture", swatch: "bg-tone-1", face: "fill-tone-1" },
    { name: "Ground", swatch: "bg-tone-6", face: "fill-tone-6" },
];

const ALIGNS = [
    { name: "Left", icon: AlignStartVerticalIcon, side: 0 },
    { name: "Middle", icon: AlignCenterVerticalIcon, side: 0.5 },
    { name: "Right", icon: AlignEndVerticalIcon, side: 1 },
];

/** The shapes that get aligned, with the free space beside each, in pixels. */
const BARS = [
    { tone: "bg-tone-2", size: "w-24", free: 24 },
    { tone: "bg-tone-1", size: "w-16", free: 56 },
    { tone: "bg-tone-10", size: "w-20", free: 40 },
];

const SIZES = [
    { name: "16", size: "size-4" },
    { name: "24", size: "size-6" },
    { name: "32", size: "size-8" },
];

/** Renders the handles around a selected shape. */
function Handles() {
    return HANDLES.map((place) => (
        <span
            key={place}
            className={cn(
                "absolute size-2 border border-secondary bg-card",
                place,
            )}
        />
    ));
}

const INKS = ["text-light", "bg-tone-6 text-dark", "bg-tone-9 text-light"];

const DOTS = ["bg-light", "bg-tone-6", "bg-tone-9"];

const POSTER_HANDLES = [
    "-top-1 -left-1",
    "-top-1 -right-1",
    "-bottom-1 -left-1",
    "-right-1 -bottom-1",
];

/*** Cards about drawing. */
export const cards = {
    shapeCanvas: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between border-b px-3 py-2">
                        {TOOLS.map((Icon, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "rounded-md p-1.5",
                                    index === 0 &&
                                        "bg-secondary text-secondary-foreground",
                                )}
                            >
                                <Icon className="size-4" />
                            </span>
                        ))}
                    </div>
                    <div className="relative h-56 bg-muted-accent">
                        <svg className="absolute inset-0 size-full text-muted-dark">
                            <pattern
                                id="card-wall-dots"
                                width="16"
                                height="16"
                                patternUnits="userSpaceOnUse"
                            >
                                <circle
                                    cx="2"
                                    cy="2"
                                    r="1"
                                    fill="currentColor"
                                />
                            </pattern>
                            <rect
                                width="100%"
                                height="100%"
                                fill="url(#card-wall-dots)"
                            />
                        </svg>
                        <div className="absolute top-4 left-4 h-48 w-40 rounded-md bg-card shadow-md">
                            <Picture
                                number={85}
                                className="h-28 rounded-t-md"
                            />
                            <div className="space-y-1.5 p-3">
                                <span className="block h-2 w-24 rounded-full bg-muted-dark" />
                                <span className="block h-1.5 w-32 rounded-full bg-muted-light" />
                                <span className="block h-1.5 w-20 rounded-full bg-muted-light" />
                            </div>
                        </div>
                        <div
                            className={cn(
                                "absolute top-20 left-28 size-20 rounded-full bg-tone-7 transition-transform duration-700",
                                MOVESTO[step]!.move,
                            )}
                        >
                            <span className="absolute inset-0 border border-secondary">
                                <Handles />
                            </span>
                        </div>
                    </div>
                    <p className="flex justify-between border-t px-4 py-2 font-mono text-xs">
                        <span>X {MOVESTO[step]!.x}</span>
                        <span>Y {MOVESTO[step]!.y}</span>
                        <span>80 x 80</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    layersPanel: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <p className="text-lg leading-6 font-semibold">Layers</p>
                    <svg
                        viewBox="0 0 256 128"
                        className="h-32 w-full"
                        aria-hidden
                    >
                        {[2, 1, 0].map((index) => (
                            <g
                                key={index}
                                className="transition-transform duration-500"
                                style={{
                                    translate: `0 ${(index - 1) * 30 - (index === step ? 8 : 0)}px`,
                                }}
                            >
                                <path
                                    d="M128 36 L200 64 L128 92 L56 64 Z"
                                    className={cn(
                                        LAYERS[index]!.face,
                                        "stroke-card",
                                    )}
                                    strokeWidth="3"
                                    strokeLinejoin="round"
                                />
                            </g>
                        ))}
                    </svg>
                    {LAYERS.map(({ name, swatch }, index) => (
                        <p
                            key={name}
                            className={cn(
                                "flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors duration-300",
                                index === step && "bg-secondary-accent",
                            )}
                        >
                            <span className={cn("size-4 rounded-sm", swatch)} />
                            <span className="flex-1">{name}</span>
                            <EyeIcon className="size-4 text-muted-foreground" />
                        </p>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    alignTools: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="justify-center gap-2">
                        <div className="relative mx-auto w-30 space-y-2 py-2">
                            <span
                                className="absolute inset-y-0 w-0 border-s border-dashed border-danger transition-transform duration-500"
                                style={{
                                    translate: `${ALIGNS[step]!.side * 120}px 0`,
                                }}
                            />
                            {BARS.map(({ tone, size, free }) => (
                                <span
                                    key={tone}
                                    className={cn(
                                        "block h-6 rounded-md transition-transform duration-500",
                                        tone,
                                        size,
                                    )}
                                    style={{
                                        translate: `${ALIGNS[step]!.side * free}px 0`,
                                    }}
                                />
                            ))}
                        </div>
                        <p className="text-center text-xs text-muted-foreground">
                            Align the shapes
                        </p>
                    </Tile>
                    <Tile className="items-center justify-center gap-2 p-3">
                        {ALIGNS.map(({ name, icon: Icon }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "rounded-md border p-2 transition-colors duration-300",
                                    index === step &&
                                        "border-primary bg-primary text-primary-foreground",
                                )}
                            >
                                <Icon className="size-5" />
                            </span>
                        ))}
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    penTool: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile look="primary" className="gap-2">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Pen tool
                        </p>
                        <PenToolIcon className={cn("size-5", MOVES.float)} />
                    </div>
                    <svg viewBox="0 0 256 144" className="w-full" aria-hidden>
                        <path
                            d="M16 120 C48 120 56 32 104 32 S168 112 240 40"
                            fill="none"
                            strokeWidth="4"
                            strokeLinecap="round"
                            className="stroke-tone-6"
                        />
                        <g
                            className="transition-transform duration-700"
                            style={{
                                transformOrigin: "104px 32px",
                                rotate: step === 0 ? "0deg" : "24deg",
                            }}
                        >
                            <path d="M56 32 H152" stroke="currentColor" />
                            {[56, 152].map((x) => (
                                <circle
                                    key={x}
                                    cx={x}
                                    cy="32"
                                    r="5"
                                    fill="currentColor"
                                />
                            ))}
                        </g>
                        {[
                            [16, 120],
                            [104, 32],
                            [240, 40],
                        ].map(([x, y]) => (
                            <rect
                                key={x}
                                x={x! - 5}
                                y={y! - 5}
                                width="10"
                                height="10"
                                className="fill-tone-1"
                                stroke="currentColor"
                                strokeWidth="2"
                            />
                        ))}
                    </svg>
                    <p className="flex justify-between text-xs">
                        <span>3 points</span>
                        <span>Smooth</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    posterEditor: () => (
        <Steps count={INKS.length}>
            {(step) => (
                <Tile look="primary" className="p-3">
                    <div className="flex items-center justify-between">
                        <p className="font-semibold">Winter poster</p>
                        <Button
                            size="sm"
                            variant="outline"
                            className="bg-card text-foreground dark:bg-muted-accent"
                        >
                            <DownloadIcon /> Export
                        </Button>
                    </div>
                    <div className="relative mx-6 h-44">
                        <Picture number={105} className="h-44 rounded-sm" />
                        <div
                            className={cn(
                                "absolute inset-x-3 top-6 border border-light p-1 text-center font-serif transition-colors duration-300",
                                INKS[step],
                            )}
                        >
                            <p className="text-3xl font-semibold">
                                Night lights
                            </p>
                            {POSTER_HANDLES.map((place) => (
                                <span
                                    key={place}
                                    className={cn(
                                        "absolute size-2 border border-dark bg-light",
                                        place,
                                    )}
                                />
                            ))}
                        </div>
                        <p className="absolute inset-x-0 bottom-0 bg-overlay py-1.5 text-center text-xs text-light">
                            Sat, 9 January, Old Harbour
                        </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-card p-2 text-xs text-foreground dark:bg-muted-accent">
                        <span className="rounded-md border px-2 py-1 font-serif">
                            Serif
                        </span>
                        <span className="rounded-md border px-2 py-1 tabular-nums">
                            32 pt
                        </span>
                        <span className="ms-auto flex gap-1">
                            {DOTS.map((dot, index) => (
                                <span
                                    key={dot}
                                    className={cn(
                                        "grid size-6 place-items-center rounded-full border-2 border-transparent transition-colors duration-300",
                                        index === step && "border-foreground",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "size-4 rounded-full border",
                                            dot,
                                        )}
                                    />
                                </span>
                            ))}
                        </span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    iconSizes: () => (
        <Split ratio="2:1">
            <Tile className="gap-2 p-3">
                <div className="relative aspect-square text-tone-4-dark">
                    <svg
                        viewBox="0 0 24 24"
                        className="absolute inset-0 size-full"
                        aria-hidden
                    >
                        <g
                            className="text-muted-dark"
                            stroke="currentColor"
                            strokeWidth="0.1"
                            fill="none"
                        >
                            {[3, 6, 9, 12, 15, 18, 21].map((at) => (
                                <path key={at} d={`M${at} 0V24M0 ${at}H24`} />
                            ))}
                            <circle
                                cx="12"
                                cy="12"
                                r="10"
                                strokeDasharray="0.6 0.4"
                            />
                        </g>
                    </svg>
                    <LeafIcon
                        className="absolute inset-0 size-full"
                        strokeWidth={1.25}
                    />
                    {[
                        "top-1 right-1",
                        "bottom-1 left-1",
                        "top-1/2 left-1/2",
                    ].map((place, index) => (
                        <span
                            key={place}
                            className={cn(
                                "absolute size-2 border border-secondary bg-card",
                                place,
                                index === 2 && MOVES.beat,
                            )}
                        />
                    ))}
                </div>
                <p className="text-xs font-semibold">Leaf icon</p>
            </Tile>
            <Pile>
                {SIZES.map(({ name, size }) => (
                    <Tile
                        key={name}
                        className="items-center justify-center gap-1 p-1.5"
                    >
                        <LeafIcon className={size} />
                        <span className="text-xs text-muted-foreground">
                            {name}
                        </span>
                    </Tile>
                ))}
            </Pile>
        </Split>
    ),
    signature: () => (
        <Tile className="gap-1.5 border-0 bg-tone-6-accent text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
            <svg viewBox="0 0 256 64" className="w-full" aria-hidden>
                <path
                    d="M30 46C44 8 62 6 56 28S38 60 56 46s22-30 28-22-12 26 2 22 18-16 24-12-2 14 8 12 20-26 30-30-8 38 4 32 16-16 24-14 4 14 16 8 20-14 36-18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
                <path
                    d="M8 56H248"
                    stroke="currentColor"
                    strokeDasharray="4 4"
                />
                <path
                    d="M8 40l10 10M18 40L8 50"
                    stroke="currentColor"
                    strokeWidth="2"
                />
            </svg>
            <p className="flex justify-between text-xs">
                <span className="font-semibold">Sign here</span>
                <PenToolIcon className={cn("size-4", MOVES.nudge)} />
            </p>
        </Tile>
    ),
    drawingToolbar: () => (
        <Steps count={6} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-3 p-3">
                    <div className="flex justify-between">
                        {TOOLS.map((Icon, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "rounded-lg p-2 transition-colors duration-300",
                                    index === step &&
                                        "bg-secondary text-secondary-foreground",
                                )}
                            >
                                <Icon className="size-5" />
                            </span>
                        ))}
                    </div>
                    <div className="flex h-4 overflow-hidden rounded-full">
                        {[
                            "bg-tone-8",
                            "bg-tone-7",
                            "bg-tone-6",
                            "bg-tone-4",
                            "bg-tone-1",
                            "bg-tone-2",
                            "bg-tone-10",
                            "bg-tone-9",
                        ].map((tone) => (
                            <span key={tone} className={cn("flex-1", tone)} />
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    tracePhoto: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="relative h-80 justify-end border-0 p-0">
                    <Picture number={38} className="absolute inset-0 h-full" />
                    <svg
                        viewBox="0 0 288 320"
                        className="absolute inset-0 size-full text-light"
                        aria-hidden
                    >
                        <g
                            className="origin-center transition-transform duration-1000"
                            style={{ rotate: step === 0 ? "0deg" : "45deg" }}
                        >
                            <path
                                d="M144 60C176 60 168 104 184 120S232 128 232 160s-40 24-48 40-8 60-40 60-24-44-40-60-48-8-48-40 32-24 48-40S112 60 144 60Z"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                            />
                            {[
                                [144, 60],
                                [232, 160],
                                [144, 260],
                                [56, 160],
                            ].map(([x, y]) => (
                                <rect
                                    key={`${x} ${y}`}
                                    x={x! - 6}
                                    y={y! - 6}
                                    width="12"
                                    height="12"
                                    fill="currentColor"
                                />
                            ))}
                        </g>
                    </svg>
                    <div className="relative bg-linear-to-t from-dark to-transparent p-4 pt-12 text-light">
                        <p className="text-lg leading-6 font-semibold">
                            Trace a flower
                        </p>
                        <p>Draw over any picture</p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    exportImage: () => (
        <Steps count={3} every={2} start={2}>
            {(step) => (
                <Split ratio="1:2">
                    <Tile className="gap-0 p-2">
                        <Picture
                            number={2}
                            className="h-full min-h-20 grow rounded-lg"
                        />
                    </Tile>
                    <Tile className="gap-2 p-3">
                        <p className="font-semibold">Export</p>
                        <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs">
                            {["SVG", "PNG", "WEBP"].map((name, index) => (
                                <span
                                    key={name}
                                    className={cn(
                                        "rounded-md border py-1 transition-colors duration-300",
                                        index === step &&
                                            "border-primary bg-primary text-primary-foreground",
                                    )}
                                >
                                    {name}
                                </span>
                            ))}
                        </div>
                        <p className="flex justify-between text-xs text-muted-foreground">
                            <span>leaf-banner</span>
                            <span>2x</span>
                        </p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
};
