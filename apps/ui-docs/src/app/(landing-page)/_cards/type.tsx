import {
    AlignCenterIcon,
    AlignJustifyIcon,
    AlignLeftIcon,
    AlignRightIcon,
    QuoteIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

const GUIDES = [
    { y: 28, name: "cap" },
    { y: 58, name: "x" },
    { y: 128, name: "base" },
    { y: 156, name: "tail" },
];

const SCALE = [
    { name: "Display", px: 36, size: "text-4xl" },
    { name: "Title", px: 24, size: "text-2xl" },
    { name: "Heading", px: 18, size: "text-lg" },
    { name: "Body", px: 14, size: "text-sm" },
    { name: "Small", px: 12, size: "text-xs" },
];

const WEIGHTS = [
    { name: "Light", value: 300, weight: "font-light" },
    { name: "Regular", value: 400, weight: "font-normal" },
    { name: "Semibold", value: 600, weight: "font-semibold" },
    { name: "Black", value: 900, weight: "font-black" },
];

const ALIGNS = [
    { name: "Left", icon: AlignLeftIcon, share: 0 },
    { name: "Center", icon: AlignCenterIcon, share: 0.5 },
    { name: "Right", icon: AlignRightIcon, share: 1 },
    { name: "Justify", icon: AlignJustifyIcon, share: 0 },
];

const LINES = [92, 70, 100, 58, 84];

const FIGURES = [
    { name: "Tabular", sample: "1180", look: "tabular-nums" },
    { name: "Old style", sample: "1937", look: "font-serif oldstyle-nums" },
    { name: "Fraction", sample: "3/4", look: "diagonal-fractions" },
    { name: "Slashed", sample: "2040", look: "slashed-zero font-mono" },
];

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const PAPERS = [
    { name: "White", color: "bg-card" },
    { name: "Sand", color: "bg-tone-6-accent" },
    { name: "Mint", color: "bg-tone-3-accent" },
];

const FONTS = [
    { name: "Sans", font: "font-sans" },
    { name: "Serif", font: "font-serif" },
    { name: "Mono", font: "font-mono" },
];

const COLORS_WEIGHTS = [
    "font-light",
    "font-normal",
    "font-semibold",
    "font-bold",
];

/*** Cards about type. */
export const cards = {
    letterAnatomy: () => (
        <Tile className="border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-baseline justify-between">
                <p className="text-lg leading-6 font-semibold">Anatomy</p>
                <p className="text-xs">Serif, 128 px</p>
            </div>
            <svg viewBox="0 0 256 168" className="h-42 w-full">
                {GUIDES.map(({ y, name }) => (
                    <g key={name}>
                        <path
                            d={`M0 ${y}H220`}
                            className="stroke-tone-2"
                            strokeDasharray="4 4"
                        />
                        <text
                            x="256"
                            y={y + 4}
                            textAnchor="end"
                            fill="currentColor"
                            className="text-xs"
                        >
                            {name}
                        </text>
                    </g>
                ))}
                <text
                    x="106"
                    y="128"
                    textAnchor="middle"
                    fill="currentColor"
                    className="font-serif"
                    fontSize="136"
                >
                    Ag
                </text>
            </svg>
        </Tile>
    ),
    typeScale: () => (
        <Steps count={5} every={2} start={1}>
            {(step) => (
                <Tile className="gap-1 p-2">
                    {SCALE.map(({ name, px, size }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex h-11 items-center gap-3 rounded-lg px-3 transition-colors duration-300",
                                index === step &&
                                    "bg-tone-10-accent text-tone-10-dark",
                            )}
                        >
                            <span
                                className={cn(
                                    "w-14 leading-none font-semibold",
                                    size,
                                )}
                            >
                                Aa
                            </span>
                            <span className="flex-1">{name}</span>
                            <span className="font-mono text-xs">{px}px</span>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    fontWeights: () => (
        <Steps count={4} every={2} start={3}>
            {(step) => (
                <Tile look="primary">
                    <p
                        className={cn(
                            "h-20 text-center text-7xl leading-20",
                            WEIGHTS[step]!.weight,
                        )}
                    >
                        Forest
                    </p>
                    <div className="grid grid-cols-4 gap-1">
                        {WEIGHTS.map(({ name, value }, index) => (
                            <div key={name} className="space-y-1">
                                <span
                                    className={cn(
                                        "block h-1 rounded-full bg-current transition-opacity duration-300",
                                        index > step && "opacity-25",
                                    )}
                                />
                                <p className="text-xs font-semibold">{value}</p>
                                <p className="text-xs">{name}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    textAlignment: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-1 border-b bg-muted-accent p-2">
                        {ALIGNS.map(({ name, icon: Icon }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "flex size-8 items-center justify-center rounded-md transition-colors duration-300",
                                    index === step &&
                                        "bg-primary text-primary-foreground",
                                )}
                            >
                                <Icon className="size-4" />
                            </span>
                        ))}
                        <span className="ms-auto pe-2 text-xs font-semibold">
                            {ALIGNS[step]!.name}
                        </span>
                    </div>
                    <div className="space-y-2 p-4">
                        {LINES.map((width, index) => {
                            const full = step === 3 && index < 4;
                            const shift =
                                (ALIGNS[step]!.share * (100 - width)) / width;

                            return (
                                <span
                                    key={index}
                                    className="block h-2.5 origin-left rounded-full bg-foreground transition-transform duration-500"
                                    style={{
                                        width: `${width}%`,
                                        translate: `${shift * 100}% 0`,
                                        scale: `${full ? 100 / width : 1} 1`,
                                    }}
                                />
                            );
                        })}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    typePairs: () => (
        <Pile>
            <Tile className="gap-1 border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                <p className="font-serif text-3xl leading-9 font-bold">
                    Morning walk
                </p>
                <p>A serif heading over calm, plain words.</p>
                <p className="text-xs font-semibold">Serif + Sans</p>
            </Tile>
            <Split ratio="2:3">
                <Tile className="items-center justify-center gap-0 p-3">
                    <p className="text-4xl font-black">Rr</p>
                    <p className="font-mono text-xs">Rr 012</p>
                </Tile>
                <Tile look="secondary" className="gap-1 p-3">
                    <p className="text-lg leading-6 font-black">Build notes</p>
                    <p className="font-mono text-xs">pnpm add linen-ui</p>
                    <p className="text-xs">Sans + Mono</p>
                </Tile>
            </Split>
        </Pile>
    ),
    dropCap: () => (
        <Tile className="gap-0 p-0">
            <Picture number={92} className="h-24" />
            <div className="space-y-3 p-4 font-serif">
                <p className="text-center text-xs tracking-widest">
                    CHAPTER ONE
                </p>
                <p className="h-30 text-justify leading-6 hyphens-auto">
                    <span className="float-left me-2 text-7xl leading-16 font-bold text-tone-8-dark">
                        T
                    </span>
                    he old path goes down to the river, where the reeds stand in
                    a long green row and the water moves so slowly that you can
                    count the leaves on it.
                </p>
                <p className="border-t pt-2 text-center text-xs">12</p>
            </div>
        </Tile>
    ),
    pullQuote: () => (
        <Tile className="border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
            <QuoteIcon
                className={`size-8 fill-current ${MOVES.float} dark:text-tone-10-dark`}
            />
            <p className="font-serif text-2xl leading-8 italic">
                Good type is quiet. You read the words, not the letters.
            </p>
            <div className="flex items-center gap-3">
                <span className="size-10 overflow-hidden rounded-full">
                    <Picture number={48} className="h-full" />
                </span>
                <div>
                    <p className="font-semibold">Theme Designer</p>
                    <p className="text-xs">On reading with ease</p>
                </div>
            </div>
        </Tile>
    ),
    magazineCover: () => (
        <Tile className="gap-2 p-3">
            <p className="flex justify-between border-b-2 border-foreground pb-1 text-xs font-semibold">
                <span>ISSUE 4</span>
                <span>SPRING</span>
            </p>
            <p className="text-center font-serif text-5xl leading-12 font-black">
                CANOPY
            </p>
            <div className="relative h-36 overflow-hidden rounded-md">
                <Picture number={60} isMoving className="h-full" />
                <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 font-serif text-lg leading-6 font-semibold text-light">
                    Under the tall trees
                </p>
            </div>
            <div className="grid grid-cols-2 gap-3 font-serif text-xs">
                <p>Light falls in small coins on the ground below.</p>
                <p className="border-s ps-3">
                    Look up and count how many greens you can name.
                </p>
            </div>
        </Tile>
    ),
    bookReader: () => (
        <Steps count={3} every={4}>
            {(step) => (
                <Tile className={cn("gap-0 p-0", PAPERS[step]?.color)}>
                    <div className="flex flex-col gap-2 px-6 pt-4 pb-3 font-serif">
                        <p className="text-center text-xs text-muted-foreground italic">
                            Chapter 4, The lighthouse
                        </p>
                        <p className="text-base leading-6">
                            <span className="float-left pr-1.5 text-4xl leading-10">
                                T
                            </span>
                            he ferry left at dawn, and by noon the island was
                            only a dark line on the water. Nora kept the letter
                            in her coat and did not open it.
                        </p>
                        <p className="flex justify-between text-xs text-muted-foreground">
                            <span>Page 42 of 310</span>
                            <span>14%</span>
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 rounded-t-xl border-t bg-card p-4 shadow-lg">
                        <div className="flex items-center justify-between">
                            <ToggleGroup
                                label="Font"
                                size="sm"
                                options={["Serif", "Sans"]}
                                value={["Serif"]}
                            />
                            <div className="flex gap-1.5">
                                <Button
                                    size="icon-sm"
                                    variant="outline"
                                    aria-label="Smaller text"
                                >
                                    <span className="text-xs">A</span>
                                </Button>
                                <Button
                                    size="icon-sm"
                                    variant="outline"
                                    aria-label="Larger text"
                                >
                                    <span className="text-lg">A</span>
                                </Button>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {PAPERS.map((paper, index) => (
                                <span
                                    key={paper.name}
                                    className={cn(
                                        "rounded-md border py-1.5 text-center text-xs transition-colors duration-500",
                                        paper.color,
                                        index === step &&
                                            "border-foreground font-semibold",
                                    )}
                                >
                                    {paper.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    numberStyles: () => (
        <Split>
            {[FIGURES.slice(0, 2), FIGURES.slice(2)].map((pair, side) => (
                <Pile key={side}>
                    {pair.map(({ name, sample, look }, index) => (
                        <Tile
                            key={name}
                            className={cn(
                                "items-center gap-0 p-3",
                                side === index &&
                                    "border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground",
                            )}
                        >
                            <p className={cn("text-4xl font-semibold", look)}>
                                {sample}
                            </p>
                            <p className="text-xs">{name}</p>
                        </Tile>
                    ))}
                </Pile>
            ))}
        </Split>
    ),
    alphabet: () => (
        <Steps count={26} every={1} start={6}>
            {(step) => (
                <Tile look="secondary" className="p-3">
                    <div className="flex items-center gap-3">
                        <span className="flex size-16 items-center justify-center rounded-lg bg-card font-serif text-4xl font-bold text-foreground dark:bg-secondary-accent dark:text-secondary-dark">
                            {LETTERS[step]}
                        </span>
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Alphabet
                            </p>
                            <p className="text-xs">Letter {step + 1} of 26</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center font-serif">
                        {LETTERS.map((letter, index) => (
                            <span
                                key={letter}
                                className={cn(
                                    "rounded-md py-1 transition-colors duration-300",
                                    index === step &&
                                        "bg-card font-bold text-foreground dark:bg-secondary-accent dark:text-secondary-dark",
                                )}
                            >
                                {letter}
                            </span>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    textOverPicture: () => (
        <Tile className="relative h-56 justify-between text-light">
            <Picture
                number={120}
                isMoving
                className="absolute inset-0 h-full"
            />
            <div className="absolute inset-0 bg-overlay" />
            <p className="relative text-xs tracking-widest">
                TEXT OVER PICTURE
            </p>
            <div className="relative">
                <p className="font-serif text-7xl leading-18 italic">Bloom</p>
                <p className="border-t pt-2">
                    A dark layer keeps light words easy to read.
                </p>
            </div>
        </Tile>
    ),
    fontSpecimen: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile look="secondary" className="gap-2">
                    <div className="flex items-start justify-between">
                        <p
                            className={cn(
                                "text-8xl leading-none font-bold dark:text-secondary-dark",
                                FONTS[step]!.font,
                            )}
                        >
                            Aa
                        </p>
                        <span className="text-xs">{FONTS[step]!.name}</span>
                    </div>
                    <p
                        className={cn(
                            "h-12 text-sm wrap-anywhere",
                            FONTS[step]!.font,
                        )}
                    >
                        ABCDEFGHIJKLM abcdefghijklm 0123456789
                    </p>
                    <div className="grid grid-cols-4 gap-2 border-t pt-3 text-center">
                        {COLORS_WEIGHTS.map((weight, index) => (
                            <span key={weight}>
                                <span className={cn("block text-2xl", weight)}>
                                    Ag
                                </span>
                                <span className="text-xs">
                                    {[300, 400, 600, 700][index]}
                                </span>
                            </span>
                        ))}
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-semibold">Heading</p>
                        <p className="dark:text-muted-foreground">
                            Words that are easy to read.
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
