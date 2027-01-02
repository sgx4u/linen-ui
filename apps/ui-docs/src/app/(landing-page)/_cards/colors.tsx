import {
    ArrowRightIcon,
    CheckIcon,
    CircleCheckIcon,
    PipetteIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const TONES = [
    "bg-tone-1",
    "bg-tone-2",
    "bg-tone-3",
    "bg-tone-4",
    "bg-tone-5",
    "bg-tone-6",
    "bg-tone-7",
    "bg-tone-8",
    "bg-tone-9",
    "bg-tone-10",
];

const THEMES = [
    {
        title: "Ocean",
        text: "Calm and clear",
        tones: ["bg-tone-2", "bg-tone-1", "bg-tone-1-light"],
    },
    {
        title: "Forest",
        text: "Quiet and green",
        tones: ["bg-tone-3", "bg-tone-5", "bg-tone-5-light"],
    },
    {
        title: "Evening",
        text: "Warm and soft",
        tones: ["bg-tone-10", "bg-tone-9", "bg-tone-9-light"],
    },
];

/** The tiles of the palette, with the size of each. */
const MOSAIC = [
    "col-span-3 row-span-2",
    "col-span-2",
    "",
    "",
    "col-span-2",
    "col-span-2",
    "",
    "col-span-2",
    "col-span-2",
    "col-span-2",
];

/** The three looks of the gradient, as layers that fade over each other. */
const GRADIENTS = [
    {
        name: "Dusk",
        paint: "from-tone-2 via-tone-10 to-tone-9",
        stops: ["bg-tone-2", "bg-tone-10", "bg-tone-9"],
    },
    {
        name: "Dawn",
        paint: "from-tone-10 via-tone-9 to-tone-7",
        stops: ["bg-tone-10", "bg-tone-9", "bg-tone-7"],
    },
    {
        name: "Lagoon",
        paint: "from-tone-2 via-tone-1 to-tone-3",
        stops: ["bg-tone-2", "bg-tone-1", "bg-tone-3"],
    },
];

/** The ten slices of the color wheel. */
const SLICES = [
    "stroke-tone-8",
    "stroke-tone-7",
    "stroke-tone-6",
    "stroke-tone-5",
    "stroke-tone-4",
    "stroke-tone-3",
    "stroke-tone-1",
    "stroke-tone-2",
    "stroke-tone-10",
    "stroke-tone-9",
];

const SCHEMES = [
    {
        name: "Triad",
        turn: 0,
        dots: ["bg-tone-8", "bg-tone-4", "bg-tone-2"],
    },
    {
        name: "Shifted",
        turn: 72,
        dots: ["bg-tone-6", "bg-tone-1", "bg-tone-9"],
    },
    {
        name: "Cooler",
        turn: 144,
        dots: ["bg-tone-4", "bg-tone-2", "bg-tone-8"],
    },
];

const PAIRS = [
    { ratio: "12.6", tone: "bg-tone-2-accent text-tone-2-dark" },
    { ratio: "8.4", tone: "bg-tone-3-accent text-tone-3-dark" },
    { ratio: "7.2", tone: "bg-tone-10-accent text-tone-10-dark" },
];

/** The paint chips, from the one at the back to the one in front. */
const CHIPS = [
    { name: "Sky", tone: "bg-tone-1", turn: "-36deg" },
    { name: "Sea", tone: "bg-tone-2", turn: "-18deg" },
    { name: "Fern", tone: "bg-tone-3", turn: "0deg" },
    { name: "Sun", tone: "bg-tone-6", turn: "18deg" },
    { name: "Rose", tone: "bg-tone-9", turn: "36deg" },
];

const TOKENS = [
    { name: "--primary", swatch: "bg-primary" },
    { name: "--secondary", swatch: "bg-secondary" },
    { name: "--success", swatch: "bg-success" },
    { name: "--muted", swatch: "bg-muted-dark" },
];

/** Colors found in the picture, with the place of each pin. */
const PICKS = [
    { tone: "bg-tone-6", place: "top-6 left-12", flex: "flex-4" },
    { tone: "bg-tone-7", place: "top-20 left-40", flex: "flex-3" },
    { tone: "bg-tone-2", place: "top-8 left-52", flex: "flex-2" },
    { tone: "bg-tone-10", place: "top-24 left-20", flex: "flex-1" },
];

/** From light to dark, each with words that are easy to read on it. */
const GRAPES = [
    "bg-tone-10-accent text-tone-10-dark",
    "bg-tone-10-light text-tone-10-dark",
    "bg-tone-10 text-light",
    "bg-tone-10-dark text-background",
    "bg-primary text-primary-foreground",
];

/*** Cards about a theme: its colors, corners and letters. */
export const cards = {
    tonePalette: () => (
        <Steps count={10} every={2}>
            {(step) => (
                <Tile className="gap-3">
                    <div className="flex items-center justify-between">
                        <TileTitle title="Palette" text="Ten tones" />
                        <span className="flex -space-x-1.5">
                            {["bg-tone-8", "bg-tone-6", "bg-tone-2"].map(
                                (tone) => (
                                    <span
                                        key={tone}
                                        className={cn(
                                            "size-6 rounded-full border-2 border-card",
                                            tone,
                                        )}
                                    />
                                ),
                            )}
                        </span>
                    </div>
                    <div className="grid h-40 grid-cols-6 grid-rows-4 gap-1">
                        {MOSAIC.map((size, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "rounded-md transition-colors duration-700",
                                    size,
                                    TONES[(index + step) % TONES.length],
                                )}
                            />
                        ))}
                    </div>
                    <p className="flex justify-between text-xs text-muted-foreground">
                        <span className="font-mono">tone-{step + 1}</span>
                        Main color
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    themePreview: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex h-16">
                        {THEMES[step]!.tones.map((tone, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "transition-colors duration-500",
                                    ["flex-3", "flex-2", "flex-1"][index],
                                    tone,
                                )}
                            />
                        ))}
                    </div>
                    <div className="mx-4 -mt-6 space-y-1.5 rounded-lg border bg-card p-3 shadow-md">
                        <div className="flex items-center gap-1.5">
                            {THEMES[step]!.tones.map((tone, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "size-3 rounded-full transition-colors duration-500",
                                        tone,
                                    )}
                                />
                            ))}
                        </div>
                        <span className="block h-1.5 w-40 rounded-full bg-muted-dark" />
                        <span className="block h-1.5 w-28 rounded-full bg-muted-light" />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                        <TileTitle
                            title={THEMES[step]!.title}
                            text={THEMES[step]!.text}
                        />
                        <Button size="sm" variant="outline">
                            Use it
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    colorShades: () => (
        <Steps count={5} start={2}>
            {(step) => (
                <Split ratio="2:3">
                    <Tile className="gap-0 p-0">
                        {GRAPES.map((tone, index) => (
                            <span
                                key={tone}
                                className={cn(
                                    "flex h-10 items-center justify-end px-3",
                                    tone,
                                )}
                            >
                                <CheckIcon
                                    className={cn(
                                        "size-4 transition-opacity duration-300",
                                        index !== step && "opacity-0",
                                    )}
                                />
                            </span>
                        ))}
                    </Tile>
                    <Pile>
                        <Tile className="gap-2">
                            <p className="flex items-center justify-between font-semibold">
                                Grape
                                <span className="text-xs text-muted-foreground">
                                    {(step + 1) * 100}
                                </span>
                            </p>
                            <p
                                className={cn(
                                    "rounded-md px-3 py-1.5 text-lg font-semibold transition-colors duration-300",
                                    GRAPES[step],
                                )}
                            >
                                Aa
                            </p>
                        </Tile>
                        <Tile className="flex-row items-center justify-between gap-2 border-success bg-success-accent text-success-dark dark:border-border dark:bg-card dark:text-foreground">
                            <span>
                                <span className="block text-xs">Contrast</span>
                                <span className="font-semibold">
                                    Easy to read
                                </span>
                            </span>
                            <CircleCheckIcon className="size-5 dark:text-success-dark" />
                        </Tile>
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    gradientEditor: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative h-40">
                        {GRADIENTS.map(({ name, paint }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "absolute inset-0 bg-linear-to-br transition-opacity duration-700",
                                    paint,
                                    index !== step && "opacity-0",
                                )}
                            />
                        ))}
                        <span className="absolute top-3 left-3 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground">
                            {GRADIENTS[step]!.name}
                        </span>
                        <svg
                            viewBox="0 0 256 160"
                            className="absolute inset-0 size-full text-light"
                            aria-hidden
                        >
                            <path
                                d="M56 56 L200 124"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeDasharray="6 5"
                            />
                            <circle
                                cx="56"
                                cy="56"
                                r="8"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                            />
                            <circle
                                cx="200"
                                cy="124"
                                r="8"
                                fill="currentColor"
                            />
                        </svg>
                    </div>
                    <div className="space-y-3 p-4">
                        <div className="relative flex h-4 overflow-hidden rounded-full">
                            {GRADIENTS[step]!.stops.map((stop, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "flex-1 transition-colors duration-700",
                                        stop,
                                    )}
                                />
                            ))}
                        </div>
                        <p className="flex justify-between font-mono text-xs text-muted-foreground">
                            <span>0%</span>
                            <span>135deg</span>
                            <span>100%</span>
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    colorWheel: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="items-center">
                    <div className="flex w-full items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Color wheel
                        </p>
                        <Badge variant="muted-light">
                            {SCHEMES[step]!.name}
                        </Badge>
                    </div>
                    <svg viewBox="0 0 200 200" className="size-48" aria-hidden>
                        {SLICES.map((slice, index) => (
                            <circle
                                key={slice}
                                cx="100"
                                cy="100"
                                r="74"
                                fill="none"
                                strokeWidth="36"
                                pathLength="100"
                                strokeDasharray="9.4 90.6"
                                strokeDashoffset={-index * 10}
                                className={slice}
                            />
                        ))}
                        <g
                            className="origin-center transition-transform duration-700"
                            style={{ rotate: `${SCHEMES[step]!.turn}deg` }}
                        >
                            <path
                                d="M100 44 L148.5 128 L51.5 128 Z"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeDasharray="5 4"
                            />
                            {[
                                [100, 44],
                                [148.5, 128],
                                [51.5, 128],
                            ].map(([x, y]) => (
                                <circle
                                    key={x}
                                    cx={x}
                                    cy={y}
                                    r="7"
                                    className="fill-card"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                />
                            ))}
                        </g>
                    </svg>
                    <div className="grid w-full grid-cols-3 gap-2">
                        {SCHEMES[step]!.dots.map((tone, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "h-8 rounded-md transition-colors duration-700",
                                    tone,
                                )}
                            />
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    contrastCheck: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile
                        className={cn(
                            "justify-between border-0",
                            PAIRS[step]!.tone,
                        )}
                    >
                        <p className="text-6xl font-bold">Aa</p>
                        <p>Words on a soft ground</p>
                    </Tile>
                    <Pile>
                        <Tile className="gap-0 p-3">
                            <p className="text-2xl font-semibold tabular-nums">
                                {PAIRS[step]!.ratio}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                to 1
                            </p>
                        </Tile>
                        <Tile className="gap-1.5 p-3">
                            {["AA text", "AAA text"].map((name) => (
                                <p
                                    key={name}
                                    className="flex items-center justify-between text-xs"
                                >
                                    {name}
                                    <CircleCheckIcon className="size-4 text-success-dark" />
                                </p>
                            ))}
                        </Tile>
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    photoPalette: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative">
                        <Picture number={84} className="h-40" />
                        {PICKS.map(({ tone, place }, index) => (
                            <span
                                key={tone}
                                className={cn(
                                    "absolute size-6 rounded-full border-2 border-light shadow-md transition-transform duration-300",
                                    tone,
                                    place,
                                    index === step && "scale-150",
                                )}
                            />
                        ))}
                    </div>
                    <div className="flex h-12">
                        {PICKS.map(({ tone, flex }) => (
                            <span key={tone} className={cn(tone, flex)} />
                        ))}
                    </div>
                    <div className="flex items-center gap-3 p-4">
                        <PipetteIcon className="size-5" />
                        <TileTitle
                            title="From a picture"
                            text="Four colors found"
                        />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    paintChips: () => (
        <Steps count={2} every={3} start={1}>
            {(step) => (
                <Tile className="items-center gap-2 border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="relative h-36 w-full">
                        {CHIPS.map(({ name, tone, turn }) => (
                            <span
                                key={name}
                                className="absolute top-2 left-1/2 -ms-8 flex h-32 w-16 origin-bottom flex-col justify-between overflow-hidden rounded-lg border bg-card text-foreground shadow-md transition-transform duration-700 dark:bg-muted-accent"
                                style={{
                                    rotate:
                                        step === 1 ? turn : `calc(${turn} / 3)`,
                                }}
                            >
                                <span className={cn("h-20", tone)} />
                                <span className="p-1.5 text-xs font-semibold">
                                    {name}
                                </span>
                            </span>
                        ))}
                    </div>
                    <p className="font-semibold">Paint chips</p>
                </Tile>
            )}
        </Steps>
    ),
    colorTokens: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-2">
                    <p className="font-mono text-xs">globals.css</p>
                    {TOKENS.map(({ name, swatch }, index) => (
                        <div
                            key={name}
                            className="flex items-center gap-3 rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent"
                        >
                            <span className={cn("size-8 rounded-md", swatch)} />
                            <code className="flex-1 text-xs">{name}</code>
                            <CheckIcon
                                className={cn(
                                    "size-4 transition-opacity duration-300",
                                    index !== step && "opacity-0",
                                )}
                            />
                        </div>
                    ))}
                    <p className="flex items-center justify-between text-xs">
                        Change once
                        <ArrowRightIcon className={cn("size-4", MOVES.nudge)} />
                        used everywhere
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    colorMixer: () => (
        <Tile className="flex-row items-center justify-between bg-light text-dark dark:bg-card dark:text-foreground">
            <div className="flex -space-x-6">
                {["bg-tone-1", "bg-tone-9", "bg-tone-6"].map((tone, index) => (
                    <span
                        key={tone}
                        className={cn(
                            "size-16 rounded-full mix-blend-multiply dark:mix-blend-screen",
                            tone,
                            index === 1 && MOVES.float,
                        )}
                    />
                ))}
            </div>
            <div className="text-end">
                <p className="text-lg leading-6 font-semibold">Mix</p>
                <p className="text-xs">Three make many</p>
            </div>
        </Tile>
    ),
};
