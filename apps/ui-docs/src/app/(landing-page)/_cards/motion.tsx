import {
    ArrowRightIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PlayIcon,
    RotateCcwIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { CompareSlider } from "@/components/ui/compare-slider";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Slider } from "@/components/ui/slider";

import { cn } from "linen-ui";

import { Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const TRACKS = [
    { name: "Fade", bar: "left-0 w-3/5", look: "bg-tone-2" },
    { name: "Move", bar: "left-1/5 w-3/5", look: "bg-tone-10" },
    { name: "Scale", bar: "left-2/5 w-3/5", look: "bg-tone-7" },
];

const CELLS = [
    "bg-tone-1",
    "bg-tone-2",
    "bg-tone-10",
    "bg-tone-2",
    "bg-tone-10",
    "bg-tone-9",
    "bg-tone-10",
    "bg-tone-9",
    "bg-tone-8",
];

const SLIDES = [
    { number: 41, name: "Forest floor" },
    { number: 55, name: "Quiet lake" },
    { number: 63, name: "Night orbit" },
    { number: 132, name: "High clouds" },
];

const ITEMS = [
    { initials: "DW", name: "Write motion guide", state: "Done" },
    { initials: "TD", name: "Tune spring tokens", state: "Done" },
    { initials: "PB", name: "Animate drawer", state: "Review" },
    { initials: "DW", name: "Test less motion", state: "Next" },
];

const DURATIONS = [
    { name: "instant", time: 100, scale: "0.15 1", look: "bg-tone-1" },
    { name: "fast", time: 150, scale: "0.3 1", look: "bg-tone-3" },
    { name: "normal", time: 250, scale: "0.5 1", look: "bg-tone-2" },
    { name: "slow", time: 400, scale: "0.75 1", look: "bg-tone-10" },
    { name: "slower", time: 600, scale: "1 1", look: "bg-tone-9" },
];

/** Renders bars that stand for lines of text. */
function Lines({ widths }: { widths: string[] }) {
    return (
        <div className="flex flex-col gap-1.5">
            {widths.map((width, index) => (
                <span
                    key={index}
                    className={cn("h-1.5 rounded-full bg-muted", width)}
                />
            ))}
        </div>
    );
}

/*** Cards about motion and media. */
export const cards = {
    easingCurve: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Ease out
                        </p>
                        <Badge variant="secondary">250 ms</Badge>
                    </div>
                    <svg viewBox="0 0 256 136" className="w-full">
                        {[8, 36, 64, 92, 120].map((y) => (
                            <path
                                key={y}
                                d={`M8 ${y}H248`}
                                className="stroke-muted-foreground"
                                strokeOpacity={0.3}
                            />
                        ))}
                        <path
                            d="M8 120L248 8"
                            className="stroke-muted-foreground"
                            strokeDasharray="4 4"
                        />
                        <path
                            d="M8 120C56 30 56 8 248 8"
                            fill="none"
                            strokeWidth={3}
                            strokeLinecap="round"
                            className="stroke-tone-6"
                        />
                        <path
                            d="M8 120L56 30M248 8H56"
                            className="stroke-tone-1"
                        />
                        <circle cx={56} cy={30} r={4} className="fill-tone-1" />
                        <circle cx={56} cy={8} r={4} className="fill-tone-1" />
                        <g
                            className={cn(
                                step > 0 &&
                                    "transition-transform duration-1000 ease-linear",
                            )}
                            style={{
                                transform: `translateX(${step ? 240 : 0}px)`,
                            }}
                        >
                            <g
                                className={cn(
                                    step > 0 &&
                                        "transition-transform duration-1000 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                                )}
                                style={{
                                    transform: `translateY(${step ? -112 : 0}px)`,
                                }}
                            >
                                <circle
                                    cx={8}
                                    cy={120}
                                    r={7}
                                    className="fill-tone-9"
                                />
                            </g>
                        </g>
                    </svg>
                    <p className="font-mono text-xs">
                        cubic-bezier(0.2, 0.8, 0.2, 1)
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    animationTimeline: () => (
        <Steps count={4} start={3} every={1}>
            {(step) => (
                <Tile>
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Card entrance
                        </p>
                        <ButtonGroup label="Playback">
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="Play"
                            >
                                <PlayIcon />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="Replay"
                            >
                                <RotateCcwIcon />
                            </Button>
                        </ButtonGroup>
                    </div>
                    <div className="grid h-28 place-items-center rounded-lg bg-muted-accent">
                        <div
                            className={cn(
                                "flex w-44 items-center gap-2 rounded-lg border bg-card p-3 shadow-lg transition-[opacity,translate,scale] duration-700",
                                step === 0 && "translate-y-4 opacity-0",
                                step < 2 && "scale-90",
                                step === 1 && "translate-y-2",
                            )}
                        >
                            <Avatar>
                                <AvatarFallback className="bg-tone-10-accent text-tone-10-dark">
                                    PB
                                </AvatarFallback>
                            </Avatar>
                            <div className="grow">
                                <Lines widths={["w-full", "w-2/3"]} />
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-y-2 text-xs">
                        <span />
                        <div className="flex justify-between font-mono text-muted-foreground">
                            <span>0</span>
                            <span>200</span>
                            <span>400 ms</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            {TRACKS.map(({ name }) => (
                                <span key={name} className="h-5 leading-5">
                                    {name}
                                </span>
                            ))}
                        </div>
                        <div className="relative flex flex-col gap-2">
                            {TRACKS.map(({ name, bar, look }) => (
                                <div
                                    key={name}
                                    className="relative h-5 rounded-md bg-muted-accent"
                                >
                                    <span
                                        className={cn(
                                            "absolute inset-y-1 rounded-full",
                                            bar,
                                            look,
                                        )}
                                    />
                                </div>
                            ))}
                            <div
                                className="absolute inset-0 transition-transform duration-1000 ease-linear"
                                style={{ translate: `${step * 33}% 0` }}
                            >
                                <span className="absolute -inset-y-1 left-0 w-0.5 rounded-full bg-danger" />
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    springSettings: () => (
        <Split ratio="3:2">
            <Tile className="p-3">
                <TileTitle title="Spring" />
                {[
                    { name: "Stiffness", value: 72, shown: "260" },
                    { name: "Damping", value: 34, shown: "18" },
                    { name: "Mass", value: 20, shown: "1.0" },
                ].map(({ name, value, shown }) => (
                    <div key={name}>
                        <p className="flex justify-between text-xs">
                            <span className="text-muted-foreground">
                                {name}
                            </span>
                            <span className="font-mono">{shown}</span>
                        </p>
                        <Slider label={name} labelHidden defaultValue={value} />
                    </div>
                ))}
            </Tile>
            <Steps count={2} every={2}>
                {(step) => (
                    <Tile className="items-center justify-between border-0 bg-tone-10-accent p-3 text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="relative w-full grow">
                            <span className="absolute inset-x-0 top-6 border-t border-dashed border-tone-10" />
                            <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-tone-10-light" />
                            <span
                                className={cn(
                                    "absolute top-6 left-1/2 size-12 -translate-x-1/2 rounded-xl bg-tone-10 shadow-lg transition-transform duration-700 ease-[cubic-bezier(0.34,1.8,0.5,1)]",
                                    step === 1 && "translate-y-20 rotate-45",
                                )}
                            />
                        </div>
                        <p className="text-xs font-semibold">Bouncy</p>
                    </Tile>
                )}
            </Steps>
        </Split>
    ),
    rollingNumber: () => (
        <Split>
            <Steps count={3} start={1}>
                {(step) => (
                    <Tile className="items-center justify-center gap-1 p-3">
                        <NumberTicker
                            value={[24, 120, 60][step] ?? 60}
                            className="text-5xl font-semibold tabular-nums"
                        />
                        <p className="text-muted-foreground">fps</p>
                        <Badge variant="success-light">Smooth</Badge>
                    </Tile>
                )}
            </Steps>
            <Steps count={3} start={2} every={2}>
                {(step) => (
                    <Tile className="items-center p-3">
                        <div className="grid grid-cols-3 gap-1.5">
                            {CELLS.map((look, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "size-8 rounded-lg transition-[opacity,scale] duration-500",
                                        look,
                                        step === 0 && "scale-50",
                                    )}
                                    style={{
                                        transitionDelay: `${((index % 3) + Math.floor(index / 3)) * 100}ms`,
                                    }}
                                />
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Stagger 100 ms
                        </p>
                    </Tile>
                )}
            </Steps>
        </Split>
    ),
    pictureCarousel: () => (
        <Steps count={4}>
            {(step) => (
                <Tile>
                    <TileTitle title="Carousel" text="The next one peeks in" />
                    <div className="overflow-hidden">
                        <div
                            className="flex gap-2 transition-transform duration-700"
                            style={{ translate: `${step * -216}px 0` }}
                        >
                            {SLIDES.map(({ number, name }) => (
                                <div
                                    key={number}
                                    className="relative w-52 shrink-0 overflow-hidden rounded-lg"
                                >
                                    <Picture number={number} className="h-32" />
                                    <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 font-semibold text-light">
                                        {name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="Previous"
                        >
                            <ChevronLeftIcon />
                        </Button>
                        <div className="flex gap-1.5">
                            {SLIDES.map(({ number }, index) => (
                                <span
                                    key={number}
                                    className={cn(
                                        "size-2 rounded-full transition-[background-color,scale]",
                                        index === step
                                            ? "scale-150 bg-primary"
                                            : "bg-muted",
                                    )}
                                />
                            ))}
                        </div>
                        <Button size="icon-sm" aria-label="Next">
                            <ChevronRightIcon />
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    staggeredList: () => (
        <Steps count={4} start={3} every={1}>
            {(step) => (
                <Tile className="gap-2 border-0 bg-tone-4-accent dark:border dark:bg-card">
                    <p className="text-lg leading-6 font-semibold text-tone-4-dark dark:text-foreground">
                        One by one
                    </p>
                    {ITEMS.map(({ initials, name, state }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex items-center gap-2 rounded-lg border bg-card p-2 transition-[opacity,translate] duration-500 dark:bg-muted-accent",
                                step < index && "translate-x-6 opacity-0",
                            )}
                        >
                            <Avatar size="sm">
                                <AvatarFallback className="bg-tone-4-accent text-tone-4-dark">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <span className="grow truncate">{name}</span>
                            <Badge
                                size="sm"
                                variant={
                                    state === "Done"
                                        ? "success-light"
                                        : "muted-light"
                                }
                            >
                                {state}
                            </Badge>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    compareSlider: () => (
        <Tile className="gap-2 p-2">
            <CompareSlider
                label="Compare the two pictures"
                beforeLabel="Before"
                afterLabel="After"
                before={<Picture number={55} className="h-44 grayscale" />}
                after={<Picture number={55} className="h-44 saturate-200" />}
            />
            <div className="flex items-center justify-between px-2 pb-1">
                <p className="font-semibold">Compare slider</p>
                <Badge variant="secondary-light">Drag</Badge>
            </div>
        </Tile>
    ),
    durationTokens: () => (
        <Steps count={2} every={2}>
            {(step) => (
                <Tile className="gap-2 border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                    <TileTitle title="Duration tokens" />
                    {DURATIONS.map(({ name, time, scale, look }) => (
                        <div
                            key={name}
                            className="grid grid-cols-[3.5rem_minmax(0,1fr)_3rem] items-center gap-2 font-mono text-xs"
                        >
                            <span>{name}</span>
                            <span className="h-3 overflow-hidden rounded-full bg-card dark:bg-muted-accent">
                                <span
                                    className={cn(
                                        "block h-full origin-left rounded-full transition-transform",
                                        look,
                                    )}
                                    style={{
                                        scale: step ? "0.04 1" : scale,
                                        transitionDuration: `${time * 3}ms`,
                                    }}
                                />
                            </span>
                            <span className="text-right">{time} ms</span>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    pageTransition: () => (
        <Steps count={2}>
            {(step) => (
                <Tile look="secondary">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Page transition
                        </p>
                        <Badge variant="muted">Slide</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex h-48 w-28 flex-col gap-2 rounded-xl border bg-card p-2 text-foreground shadow-lg dark:bg-background">
                            <p className="text-xs font-semibold">Library</p>
                            {["bg-tone-2", "bg-tone-10", "bg-tone-7"].map(
                                (look, index) => (
                                    <div
                                        key={look}
                                        className={cn(
                                            "flex items-center gap-1.5 rounded-lg p-1.5 transition-colors",
                                            index === 0 && "bg-muted-accent",
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "size-6 shrink-0 rounded-md",
                                                look,
                                            )}
                                        />
                                        <div className="grow">
                                            <Lines
                                                widths={["w-full", "w-2/3"]}
                                            />
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                        <ArrowRightIcon className="size-6" />
                        <div className="relative h-48 w-28 overflow-hidden rounded-xl border bg-card text-foreground shadow-lg dark:bg-background">
                            <div className="flex flex-col gap-2 p-2">
                                <p className="text-xs font-semibold">Home</p>
                                <span className="h-14 rounded-lg bg-tone-1-accent" />
                                <Lines widths={["w-full", "w-2/3"]} />
                                <span className="h-14 rounded-lg bg-tone-10-accent" />
                            </div>
                            <div
                                className={cn(
                                    "absolute inset-0 flex flex-col gap-2 bg-card p-2 transition-transform duration-700 dark:bg-background",
                                    step === 1 && "translate-x-full",
                                )}
                            >
                                <p className="text-xs font-semibold">Detail</p>
                                <Picture
                                    number={41}
                                    className="h-20 rounded-lg"
                                />
                                <Lines widths={["w-full", "w-2/3"]} />
                                <Button size="xs">Open</Button>
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    parallaxLayers: () => (
        <Steps count={2}>
            {(step) => (
                <Tile className="relative h-80 justify-end border-0 p-0">
                    <Picture
                        number={132}
                        className={cn(
                            "absolute inset-0 h-full scale-125 transition-transform duration-2000",
                            step === 1 && "-translate-y-3",
                        )}
                    />
                    <div
                        className={cn(
                            "absolute top-12 left-6 w-44 overflow-hidden rounded-xl border bg-card shadow-lg transition-transform duration-2000",
                            step === 1 && "-translate-y-8",
                        )}
                    >
                        <Picture number={55} className="h-20" />
                        <div className="p-3">
                            <Lines widths={["w-full", "w-2/3"]} />
                        </div>
                    </div>
                    <div
                        className={cn(
                            "absolute top-36 right-4 flex items-center gap-2 rounded-xl border bg-card p-3 shadow-lg transition-transform duration-2000",
                            step === 1 && "-translate-y-16",
                        )}
                    >
                        <Avatar size="sm">
                            <AvatarFallback className="bg-tone-2-accent text-tone-2-dark">
                                DW
                            </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">Front layer</span>
                    </div>
                    <div className="relative bg-linear-to-t from-dark to-transparent p-4 pt-12 text-light">
                        <p className="text-lg leading-6 font-semibold">
                            Parallax card
                        </p>
                        <p>Three layers, three speeds</p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
