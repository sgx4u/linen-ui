import { Fragment } from "react";

import {
    ArrowDownIcon,
    BellIcon,
    FileTextIcon,
    FlameIcon,
    FootprintsIcon,
    MoonIcon,
    MountainIcon,
    TimerIcon,
    ZapIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AreaChart,
    BarChart,
    LineChart,
    RadarChart,
    Sparkline,
} from "@/components/ui/chart";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const REVIEWS = [
    { day: "Mon", count: 4 },
    { day: "Tue", count: 7 },
    { day: "Wed", count: 5 },
    { day: "Thu", count: 9 },
    { day: "Fri", count: 6 },
];

const SLOW = [
    { name: "Browser tests", time: "84 s", size: "1 1", icon: TimerIcon },
    { name: "Size limits", time: "41 s", size: "0.49 1", icon: FileTextIcon },
    { name: "Lint", time: "19 s", size: "0.23 1", icon: FlameIcon },
];

const EDITS = [
    { day: "Mon", counts: [2, 7, 5, 3, 0] },
    { day: "Tue", counts: [4, 9, 8, 4, 1] },
    { day: "Wed", counts: [3, 6, 9, 7, 2] },
    { day: "Thu", counts: [5, 8, 6, 5, 0] },
    { day: "Fri", counts: [2, 5, 4, 1, 0] },
];

const STAGES = [
    { name: "Ideas", count: 64, width: 254, color: "fill-tone-1" },
    { name: "Sketched", count: 31, width: 196, color: "fill-tone-2" },
    { name: "Built", count: 18, width: 142, color: "fill-tone-10" },
    { name: "Shipped", count: 9, width: 92, color: "fill-tone-9" },
];

const BUBBLES = [
    { name: "Forms", x: 58, y: 66, r: 52, color: "fill-tone-2-accent" },
    { name: "Layout", x: 132, y: 45, r: 34, color: "fill-tone-5-accent" },
    { name: "Nav", x: 128, y: 111, r: 30, color: "fill-tone-7-accent" },
    { name: "Data", x: 46, y: 140, r: 24, color: "fill-tone-10-accent" },
];

/** Renders a half dial with a needle, from 0 to 100. */
function Dial({ value, color }: { value: number; color: string }) {
    return (
        <svg viewBox="0 0 100 56" className="w-full">
            <path
                d="M8 50a42 42 0 0 1 84 0"
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                className="stroke-muted"
            />
            <path
                d="M8 50a42 42 0 0 1 84 0"
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${value} 100`}
                className={color}
            />
            <g
                className="transition-transform duration-700"
                style={{
                    transform: `rotate(${value * 1.8 - 90}deg)`,
                    transformOrigin: "50px 50px",
                }}
            >
                <path d="M47 50 50 18l3 32z" className="fill-foreground" />
            </g>
            <circle cx="50" cy="50" r="5" className="fill-foreground" />
        </svg>
    );
}

const STEP_DAYS = [
    { day: "Mon", height: 0.62 },
    { day: "Tue", height: 0.84 },
    { day: "Wed", height: 0.48 },
    { day: "Thu", height: 0.91 },
    { day: "Fri", height: 0.7 },
    { day: "Sat", height: 0.96 },
    { day: "Sun", height: 0.7 },
];

/** The minutes of the night in order: 0 awake, 1 dream, 2 light, 3 deep. */
const NIGHT = [
    [2, 32],
    [3, 48],
    [2, 40],
    [1, 18],
    [0, 4],
    [2, 46],
    [3, 34],
    [2, 52],
    [1, 34],
    [0, 5],
    [2, 58],
    [1, 46],
    [2, 36],
    [0, 3],
] as const;

const SLEEP_STAGES = [
    { name: "Awake", time: "12 min", fill: "fill-tone-7", dot: "bg-tone-7" },
    { name: "Dream", time: "1 h 38", fill: "fill-tone-9", dot: "bg-tone-9" },
    { name: "Light", time: "4 h 24", fill: "fill-tone-2", dot: "bg-tone-2" },
    { name: "Deep", time: "1 h 22", fill: "fill-tone-10", dot: "bg-tone-10" },
];

/** Renders the sleep chart: a bar for each stretch, on the row of its stage. */
function NightChart() {
    return (
        <svg viewBox="0 0 456 96" preserveAspectRatio="none" className="h-24">
            {NIGHT.map(([stage, minutes], index) => {
                const x = NIGHT.slice(0, index).reduce(
                    (sum, [, length]) => sum + length,
                    0,
                );

                return (
                    <rect
                        key={index}
                        x={x}
                        y={stage * 25}
                        width={Math.max(minutes - 2, 6)}
                        height="20"
                        rx="3"
                        className={SLEEP_STAGES[stage]!.fill}
                    />
                );
            })}
        </svg>
    );
}

const ENERGY = [
    { name: "Solar", values: [9, 12, 7, 14, 11, 15, 13], tone: 6 },
    { name: "Grid", values: [6, 4, 9, 3, 5, 2, 3], tone: 2 },
];

const PRICES = [
    {
        range: "1D",
        change: "+$3.15 (1.76%) today",
        values: [179, 180, 178, 181, 180, 183, 181, 182.4],
    },
    {
        range: "1W",
        change: "+$6.80 (3.87%) this week",
        values: [175, 177, 174, 176, 179, 178, 181, 182.4],
    },
    {
        range: "1M",
        change: "+$11.20 (6.54%) this month",
        values: [171, 169, 173, 172, 176, 180, 179, 182.4],
    },
    {
        range: "1Y",
        change: "+$38.60 (26.84%) this year",
        values: [144, 151, 148, 160, 157, 169, 174, 182.4],
    },
];

const COUNTRIES = [
    { name: "United States", share: 46 },
    { name: "United Kingdom", share: 21 },
    { name: "Germany", share: 13 },
];

/*** Cards about numbers drawn as a picture. */
export const cards = {
    weeklyBuilds: () => (
        <Tile className="gap-2">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-muted-foreground">Builds this week</p>
                    <p className="text-2xl font-semibold">183</p>
                </div>
                <Badge variant="success-light">
                    <span
                        className={cn(
                            "size-1.5 rounded-full bg-success",
                            MOVES.blink,
                        )}
                    />
                    +12%
                </Badge>
            </div>
            <AreaChart
                label="Builds this week"
                labelHidden
                labels={DAYS}
                showGrid={false}
                height={110}
                series={[
                    {
                        name: "Builds",
                        values: [12, 28, 16, 34, 22, 40, 31],
                        color: "var(--tone-2-dark)",
                    },
                ]}
            />
            <div className="grid grid-cols-3 border-t pt-3 text-center">
                {[
                    ["171", "Passed"],
                    ["9", "Fixed"],
                    ["3", "Failed"],
                ].map(([count, name]) => (
                    <div key={name}>
                        <p className="font-semibold">{count}</p>
                        <p className="text-xs text-muted-foreground">{name}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    stepCounter: () => (
        <Steps count={2} every={3} start={1}>
            {(step) => (
                <div className="flex flex-col gap-4">
                    <Tile className="border-0 bg-tone-4-accent text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs">Today, Sun 10 January</p>
                                <p className="text-2xl font-semibold">
                                    {step === 1 ? "7,012" : "6,480"} steps
                                </p>
                            </div>
                            <FootprintsIcon className="size-6 dark:text-tone-4-dark" />
                        </div>
                        <div className="relative grid h-28 grid-cols-7 gap-2">
                            {STEP_DAYS.map(({ day, height }, index) => (
                                <div
                                    key={day}
                                    className="flex h-28 flex-col items-center gap-1"
                                >
                                    <div className="flex h-24 w-full overflow-hidden rounded-md bg-card dark:bg-muted-accent">
                                        <div
                                            className={cn(
                                                "h-full w-full origin-bottom transition-transform duration-700",
                                                index === 6
                                                    ? "bg-tone-4-dark"
                                                    : "bg-tone-4",
                                            )}
                                            style={{
                                                scale: `1 ${index === 6 && step === 0 ? 0.65 : height}`,
                                            }}
                                        />
                                    </div>
                                    <span className="text-xs">{day}</span>
                                </div>
                            ))}
                            <div className="absolute inset-x-0 top-5 border-t border-dashed border-foreground" />
                        </div>
                        <p className="text-xs">
                            Dashed line: your goal of 8,000 steps
                        </p>
                    </Tile>
                    <Split>
                        <Tile className="gap-0 p-3">
                            <p className="text-xs text-muted-foreground">
                                Distance
                            </p>
                            <p className="text-2xl font-semibold">4.9 km</p>
                        </Tile>
                        <Tile className="gap-0 p-3">
                            <p className="text-xs text-muted-foreground">
                                Burned
                            </p>
                            <p className="text-2xl font-semibold">286 kcal</p>
                        </Tile>
                    </Split>
                </div>
            )}
        </Steps>
    ),
    reviewsByDay: () => (
        <Steps count={5} start={3} every={2}>
            {(step) => (
                <Tile className="border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex items-end justify-between">
                        <TileTitle title="Reviews" />
                        <p className="text-xs">
                            <span className="text-2xl font-semibold">
                                {REVIEWS[step]!.count}
                            </span>{" "}
                            on {REVIEWS[step]!.day}
                        </p>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                        {REVIEWS.map(({ day, count }, index) => (
                            <div
                                key={day}
                                className="flex flex-col items-center gap-1"
                            >
                                <div className="flex h-24 w-full flex-col-reverse items-center gap-0.5">
                                    {Array.from({ length: 9 }, (_, block) => (
                                        <span
                                            key={block}
                                            className={cn(
                                                "h-2 w-full rounded-sm transition-colors duration-300",
                                                block >= count
                                                    ? "bg-card dark:bg-muted-accent"
                                                    : index === step
                                                      ? "bg-tone-10-dark"
                                                      : "bg-tone-10-light",
                                            )}
                                        />
                                    ))}
                                </div>
                                <span className="text-xs">{day}</span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    slowestChecks: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-end justify-between p-4 pb-2">
                <div>
                    <p className="text-muted-foreground">Slowest check</p>
                    <p className="text-2xl font-semibold">84 s</p>
                </div>
                <Badge variant="success-light">
                    <ArrowDownIcon className="size-3" />
                    28 s
                </Badge>
            </div>
            <div className="px-4 pb-3">
                <LineChart
                    label="Slowest check this week"
                    labelHidden
                    labels={DAYS}
                    showGrid={false}
                    showDots
                    height={124}
                    series={[
                        {
                            name: "Seconds",
                            values: [96, 104, 88, 112, 92, 90, 84],
                            color: "var(--tone-7-dark)",
                        },
                    ]}
                />
            </div>
            <ul className="flex flex-col gap-3 border-t bg-secondary-accent p-4 dark:bg-muted-accent">
                {SLOW.map(({ name, time, size, icon: Icon }) => (
                    <li key={name} className="flex items-center gap-2">
                        <Icon className="size-4 text-tone-7-dark" />
                        <div className="grow">
                            <p className="flex justify-between text-xs">
                                <span>{name}</span>
                                <span className="font-semibold">{time}</span>
                            </p>
                            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full origin-left rounded-full bg-tone-7"
                                    style={{ scale: size }}
                                />
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </Tile>
    ),
    radarComparison: () => (
        <Tile className="items-center gap-2">
            <TileTitle title="How two themes feel" />
            <RadarChart
                label="How two themes feel"
                labelHidden
                animate={false}
                showLegend={false}
                labels={["Calm", "Bold", "Warm", "Sharp", "Light"]}
                height={200}
                series={[
                    {
                        name: "Ocean",
                        values: [8, 4, 3, 6, 7],
                        color: "var(--tone-2-dark)",
                    },
                    {
                        name: "Sunset",
                        values: [4, 7, 9, 3, 5],
                        color: "var(--tone-7-dark)",
                    },
                ]}
            />
            <div className="flex gap-2">
                <span className="flex items-center gap-1.5 rounded-full bg-tone-2-accent px-3 py-1 text-xs font-semibold text-tone-2-dark">
                    <span className="size-2 rounded-full bg-tone-2-dark" />
                    Ocean
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-tone-7-accent px-3 py-1 text-xs font-semibold text-tone-7-dark">
                    <span className="size-2 rounded-full bg-tone-7-dark" />
                    Sunset
                </span>
            </div>
        </Tile>
    ),
    trendLines: () => (
        <Split>
            {[
                {
                    name: "Types",
                    time: "9 s",
                    saved: "5 s faster",
                    look: "border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card",
                    color: "var(--tone-2-dark)",
                    values: [14, 13, 13, 11, 12, 10, 9],
                },
                {
                    name: "Tests",
                    time: "48 s",
                    saved: "10 s slower",
                    look: "border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card",
                    color: "var(--tone-7-dark)",
                    values: [38, 42, 40, 45, 41, 46, 48],
                },
            ].map(({ name, time, saved, look, color, values }) => (
                <Tile key={name} className={cn("gap-1 p-3", look)}>
                    <p className="flex items-baseline justify-between">
                        <span>{name}</span>
                        <span className="text-2xl font-semibold">{time}</span>
                    </p>
                    <Sparkline
                        label={name}
                        kind="area"
                        showLast
                        values={values}
                        color={color}
                        className="h-8 w-full"
                    />
                    <p className="text-xs">{saved}</p>
                </Tile>
            ))}
        </Split>
    ),
    commitsByDay: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="justify-between">
                        <TileTitle title="Commits" text="By weekday" />
                        <div>
                            <div className="flex h-28 items-end gap-1.5">
                                {[
                                    [40, 65, 50, 100, 75, 90],
                                    [60, 45, 75, 100, 55, 70],
                                    [50, 80, 60, 100, 90, 45],
                                ][step]!.map((height, index) => (
                                    <span
                                        key={index}
                                        className={cn(
                                            "h-full flex-1 origin-bottom rounded-sm transition-transform duration-500",
                                            index === 3
                                                ? "bg-tone-10-dark"
                                                : "bg-tone-10-light",
                                        )}
                                        style={{ scale: `1 ${height}%` }}
                                    />
                                ))}
                            </div>
                            <div className="flex gap-1.5 pt-1 text-center text-xs text-muted-foreground">
                                {["M", "T", "W", "T", "F", "S"].map(
                                    (day, index) => (
                                        <span key={index} className="flex-1">
                                            {day}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    </Tile>
                    <Pile>
                        <Tile className="relative justify-end gap-0 p-0">
                            <Picture
                                number={95}
                                isMoving
                                className="absolute inset-0 h-full"
                            />
                            <div className="relative bg-linear-to-t from-dark to-transparent p-3 pt-8 text-light">
                                <p className="text-2xl font-semibold">31</p>
                                <p className="text-xs">Best day</p>
                            </div>
                        </Tile>
                        <Tile
                            look="secondary"
                            className="justify-center gap-0 p-3"
                        >
                            <p className="text-2xl font-semibold">17</p>
                            <p className="text-xs">Average</p>
                        </Tile>
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    sleepStages: () => (
        <Tile look="primary">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs">Last night</p>
                    <p className="text-2xl font-semibold">7 h 24 min</p>
                </div>
                <MoonIcon className="size-6 dark:text-tone-10-dark" />
            </div>
            <div className="flex flex-col gap-1 rounded-lg bg-background p-3 text-foreground dark:bg-muted-accent">
                <NightChart />
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>23:12</span>
                    <span>01:00</span>
                    <span>03:00</span>
                    <span>05:00</span>
                    <span>06:48</span>
                </div>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {SLEEP_STAGES.map(({ name, time, dot }) => (
                    <li key={name} className="flex items-center gap-1.5">
                        <span className={cn("size-2 rounded-full", dot)} />
                        <span className="grow">{name}</span>
                        <span className="font-semibold">{time}</span>
                    </li>
                ))}
            </ul>
            <p className="border-t pt-3 text-xs">
                Bedtime 23:12, woke up 06:48
            </p>
        </Tile>
    ),
    gauges: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Split>
                    <Tile className="items-center gap-1 p-3">
                        <Dial
                            value={[82, 91, 74][step]!}
                            color="stroke-tone-4"
                        />
                        <p className="text-2xl font-semibold">
                            {[82, 91, 74][step]}
                        </p>
                        <p className="text-xs text-muted-foreground">Speed</p>
                    </Tile>
                    <Tile className="items-center gap-1 p-3">
                        <Dial
                            value={[46, 38, 61][step]!}
                            color="stroke-tone-7"
                        />
                        <p className="text-2xl font-semibold">
                            {[46, 38, 61][step]}
                        </p>
                        <p className="text-xs text-muted-foreground">Weight</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    hourlyHeatmap: () => (
        <Tile className="gap-2">
            <TileTitle title="Quiet hours" text="Edits by day and time" />
            <div className="grid grid-cols-6 items-center gap-1 text-center text-xs">
                {["", "8", "11", "14", "17", "20"].map((hour) => (
                    <span key={hour} className="text-muted-foreground">
                        {hour}
                    </span>
                ))}
                {EDITS.map(({ day, counts }) => (
                    <Fragment key={day}>
                        <span className="text-muted-foreground">{day}</span>
                        {counts.map((count, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "rounded-sm py-1 font-semibold",
                                    count > 6
                                        ? "bg-tone-4-dark text-card"
                                        : count > 3
                                          ? "border border-tone-4-dark bg-tone-4-accent text-tone-4-dark"
                                          : "bg-tone-4-accent text-tone-4-dark",
                                )}
                            >
                                {count}
                            </span>
                        ))}
                    </Fragment>
                ))}
            </div>
            <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                Less
                <span className="size-3 rounded-xs bg-tone-4-accent" />
                <span className="size-3 rounded-xs border border-tone-4-dark bg-tone-4-accent" />
                <span className="size-3 rounded-xs bg-tone-4-dark" />
                More
            </p>
        </Tile>
    ),
    podcastListeners: () => (
        <div className="flex flex-col gap-4">
            <Tile className="gap-2 border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                <div className="flex items-center gap-3">
                    <Picture number={114} className="size-12 rounded-lg" />
                    <div className="grow">
                        <p className="text-2xl font-semibold">24,860</p>
                        <p className="text-xs">Listeners in December</p>
                    </div>
                    <Badge variant="success-light">+18%</Badge>
                </div>
                <div className="rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent">
                    <AreaChart
                        label="Listeners in December"
                        labelHidden
                        animate={false}
                        showGrid={false}
                        height={88}
                        labels={["1 Dec", "8", "15", "22", "31 Dec"]}
                        series={[
                            {
                                name: "Listeners",
                                values: [3900, 4700, 4400, 5600, 6260],
                                color: "var(--tone-10-dark)",
                            },
                        ]}
                    />
                </div>
            </Tile>
            <Split ratio="1:1:1">
                {COUNTRIES.map(({ name, share }) => (
                    <Tile key={name} className="gap-0 p-3">
                        <p className="text-2xl font-semibold">{share}%</p>
                        <p className="text-xs text-muted-foreground">{name}</p>
                    </Tile>
                ))}
            </Split>
        </div>
    ),
    ideaFunnel: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-2">
                    <TileTitle title="Idea to release" />
                    <p className="text-xs">
                        {STAGES[step]!.count} of 64 are{" "}
                        {["on the list", "drawn", "built", "live"][step]}
                    </p>
                    <svg viewBox="0 0 254 172" className="w-full">
                        {STAGES.map(({ name, width, color }, index) => {
                            const next = STAGES[index + 1]?.width ?? 68;
                            const y = index * 44;

                            return (
                                <path
                                    key={name}
                                    d={`M${127 - width / 2} ${y}h${width}L${127 + next / 2} ${y + 40}h-${next}z`}
                                    className={cn(
                                        "transition-opacity duration-500",
                                        color,
                                        index !== step && "opacity-60",
                                    )}
                                />
                            );
                        })}
                    </svg>
                    <div className="grid grid-cols-4 text-center">
                        {STAGES.map(({ name, count }, index) => (
                            <p
                                key={name}
                                className={cn(
                                    "border-t-2 pt-1 text-xs",
                                    index === step
                                        ? "border-tone-6"
                                        : "border-transparent",
                                )}
                            >
                                <span className="block text-lg font-semibold">
                                    {count}
                                </span>
                                {name}
                            </p>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    bubbleChart: () => (
        <Split ratio="2:1">
            <Tile className="gap-2 p-3">
                <p className="font-semibold">Parts by group</p>
                <svg viewBox="0 0 164 166" className="w-full">
                    {BUBBLES.map(({ name, x, y, r, color }, index) => (
                        <g
                            key={name}
                            className={cn(index === 1 && MOVES.float)}
                        >
                            <circle cx={x} cy={y} r={r} className={color} />
                            <text
                                x={x}
                                y={y + 4}
                                textAnchor="middle"
                                className="fill-foreground text-xs font-semibold"
                            >
                                {name}
                            </text>
                        </g>
                    ))}
                </svg>
            </Tile>
            <Tile className="relative justify-between p-0">
                <Picture number={94} className="absolute inset-0 h-full" />
                <MountainIcon className="relative m-3 size-5 text-dark" />
                <div className="relative bg-linear-to-t from-dark to-transparent p-3 pt-12 text-light">
                    <p className="text-2xl font-semibold">5</p>
                    <p className="text-xs">groups</p>
                </div>
            </Tile>
        </Split>
    ),
    homeEnergy: () => (
        <div className="flex flex-col gap-4">
            <Tile className="gap-2">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-muted-foreground">
                            Home energy, this week
                        </p>
                        <p className="text-2xl font-semibold">113 kWh</p>
                    </div>
                    <ZapIcon className="size-6 text-tone-6-dark" />
                </div>
                <BarChart
                    label="Energy from solar and grid"
                    labelHidden
                    stacked
                    animate={false}
                    showGrid={false}
                    height={112}
                    labels={["M", "T", "W", "T", "F", "S", "S"]}
                    series={ENERGY.map(({ name, values, tone }) => ({
                        name,
                        values,
                        color: `var(--tone-${tone})`,
                    }))}
                />
            </Tile>
            <Split ratio="2:3">
                <Tile className="justify-center gap-0 border-0 bg-tone-6-accent p-3 text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-2xl font-semibold">81</p>
                    <p className="text-xs">kWh solar</p>
                </Tile>
                <Tile className="gap-0 p-3">
                    <p className="text-xs text-muted-foreground">Money saved</p>
                    <p className="text-2xl font-semibold">$14.58</p>
                </Tile>
            </Split>
        </div>
    ),
    sharePrice: () => (
        <Steps count={4} every={3}>
            {(step) => (
                <Tile>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-muted-foreground">Shares</p>
                            <p className="text-2xl font-semibold">$182.40</p>
                        </div>
                        <BellIcon className="size-5 text-muted-foreground" />
                    </div>
                    <p className="font-medium text-success-dark">
                        {PRICES[step]!.change}
                    </p>
                    <Sparkline
                        label="Share price"
                        kind="area"
                        showLast
                        color="var(--success-dark)"
                        values={PRICES[step]!.values}
                        className="h-24 w-full"
                    />
                    <div className="grid grid-cols-4 gap-1 text-center text-xs font-medium">
                        {PRICES.map(({ range }, index) => (
                            <span
                                key={range}
                                className={cn(
                                    "rounded-md py-1 transition-colors",
                                    index === step
                                        ? "bg-success-accent text-success-dark"
                                        : "text-muted-foreground",
                                )}
                            >
                                {range}
                            </span>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Button variant="success">Buy</Button>
                        <Button variant="outline">Sell</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
