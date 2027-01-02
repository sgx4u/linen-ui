import {
    AlarmClockIcon,
    BlocksIcon,
    CircleCheckIcon,
    CircleDotIcon,
    CrownIcon,
    FlagIcon,
    StarIcon,
    TimerIcon,
    TrophyIcon,
    ZapIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BarChart, Sparkline } from "@/components/ui/chart";
import { NumberInput } from "@/components/ui/number-input";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import {
    Stats,
    StatsLabel,
    StatsTrend,
    StatsValue,
} from "@/components/ui/stats";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const TICKETS = [
    {
        count: 8,
        name: "Open",
        icon: CircleDotIcon,
        look: "border-warn bg-warn-accent text-warn-dark",
        line: [3, 5, 4, 6, 8],
    },
    {
        count: 3,
        name: "Late",
        icon: AlarmClockIcon,
        look: "border-danger bg-danger-accent text-danger-dark",
        line: [6, 5, 5, 4, 3],
    },
    {
        count: 41,
        name: "Done",
        icon: CircleCheckIcon,
        look: "border-success bg-success-accent text-success-dark",
        line: [12, 19, 26, 33, 41],
    },
];

/** The chapters of the docs, with how much of each is written at every step. */
const CHAPTERS = [
    { name: "Start", tone: "bg-tone-3", done: [60, 80, 100, 100] },
    { name: "Colors", tone: "bg-tone-10", done: [30, 55, 70, 100] },
    { name: "Forms", tone: "bg-tone-7", done: [10, 20, 55, 100] },
];

const READY = [25, 52, 75, 100];

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const EXAMPLES = [8, 5, 9, 6, 3, 7, 4];

const TARGETS = [6, 4, 8];

const VITALS = [
    {
        name: "Largest paint",
        unit: "s",
        values: ["1.8", "1.4", "2.1"],
        places: [36, 28, 42],
    },
    {
        name: "Input delay",
        unit: "ms",
        values: ["90", "90", "90"],
        places: [22, 22, 22],
    },
    {
        name: "Layout shift",
        unit: "",
        values: ["0.04", "0.04", "0.04"],
        places: [20, 20, 20],
    },
];

const MEASURES = [
    {
        name: "Visits",
        value: "840",
        trend: "up",
        days: [120, 160, 150, 190, 220],
    },
    {
        name: "Copies",
        value: "312",
        trend: "up",
        days: [40, 52, 78, 66, 76],
    },
    {
        name: "Errors",
        value: "14",
        trend: "down",
        days: [6, 4, 2, 1, 1],
    },
] as const;

const PODIUM = [
    {
        who: "TD",
        part: "Card",
        views: 82,
        height: "h-16",
        tone: "bg-tone-2-accent text-tone-2-dark",
        place: 2,
    },
    {
        who: "DW",
        part: "Button",
        views: 97,
        height: "h-24",
        tone: "bg-tone-6-accent text-tone-6-dark",
        place: 1,
    },
    {
        who: "PB",
        part: "Tabs",
        views: 64,
        height: "h-12",
        tone: "bg-tone-7-accent text-tone-7-dark",
        place: 3,
    },
];

/*** Cards about one number. */
export const cards = {
    docsProgress: () => (
        <Steps count={4} start={2} every={3}>
            {(step) => (
                <Tile className="items-center gap-4">
                    <div className="relative grid place-items-center">
                        <Progress
                            shape="ring"
                            value={READY[step]!}
                            variant="secondary"
                            label="Docs ready"
                            className="size-36"
                        />
                        <div className="absolute text-center">
                            <p className="text-3xl font-bold">{READY[step]}%</p>
                            <p className="text-xs text-muted-foreground">
                                docs ready
                            </p>
                        </div>
                    </div>
                    <div className="w-full space-y-2 border-t pt-3">
                        {CHAPTERS.map(({ name, tone, done }) => (
                            <div key={name} className="flex items-center gap-3">
                                <span className="w-12 text-xs">{name}</span>
                                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted-accent">
                                    <span
                                        className={`block h-full origin-left rounded-full transition-transform duration-500 ${tone}`}
                                        style={{ scale: `${done[step]}% 1` }}
                                    />
                                </span>
                                <span className="w-8 text-end text-xs text-muted-foreground">
                                    {done[step]}%
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    pagesWritten: () => (
        <Tile className="gap-3">
            <div className="flex items-start justify-between">
                <Stats>
                    <StatsLabel>Pages written</StatsLabel>
                    <div className="flex items-baseline gap-2">
                        <StatsValue>48</StatsValue>
                        <StatsTrend trend="up">+6</StatsTrend>
                    </div>
                </Stats>
                <div className={`relative h-14 w-12 ${MOVES.float}`}>
                    <span className="absolute inset-0 rotate-12 rounded-md border bg-tone-3-accent" />
                    <span className="absolute inset-0 rotate-6 rounded-md border bg-tone-2-accent" />
                    <span className="absolute inset-0 space-y-1.5 rounded-md border bg-card p-1.5 shadow-sm">
                        <span className="block h-1 w-full rounded-full bg-tone-3" />
                        <span className="block h-1 w-6 rounded-full bg-muted" />
                        <span className="block h-1 w-full rounded-full bg-muted" />
                        <span className="block h-1 w-4 rounded-full bg-muted" />
                    </span>
                </div>
            </div>
            <Sparkline
                label="Pages written"
                kind="area"
                values={[20, 24, 23, 29, 33, 40, 48]}
                color="var(--tone-3-dark)"
                showLast
                className="h-16 w-full"
            />
            <div className="flex justify-between border-t pt-2 text-xs text-muted-foreground">
                {DAYS.map((day, index) => (
                    <span key={index}>{day}</span>
                ))}
            </div>
        </Tile>
    ),
    averageRating: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-4">
                    <div className="flex items-center gap-4">
                        <p className="text-5xl font-bold">4.6</p>
                        <div>
                            <Rating
                                label="Docs"
                                labelHidden
                                value={4.5}
                                size="sm"
                                readOnly
                            />
                            <p className="text-muted-foreground">
                                How clear the docs are
                            </p>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        {[
                            [72, 76, 70],
                            [48, 40, 52],
                            [20, 26, 16],
                            [9, 6, 12],
                            [4, 7, 5],
                        ].map((values, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-2 text-xs"
                            >
                                <span className="w-2">{5 - index}</span>
                                <StarIcon className="size-3 fill-tone-6 stroke-tone-6" />
                                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted-accent">
                                    <span
                                        className="block h-full origin-left rounded-full bg-tone-6 transition-transform duration-500"
                                        style={{ scale: `${values[step]}% 1` }}
                                    />
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    newAndSaved: () => (
        <Steps count={4}>
            {(step) => (
                <Split>
                    <Tile look="secondary" className="justify-between">
                        <div className="flex items-center justify-between">
                            <p className="text-3xl font-bold">12</p>
                            <BlocksIcon className="size-5 dark:text-secondary-dark" />
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                            {Array.from({ length: 12 }, (_, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "aspect-square rounded-sm bg-current transition-opacity duration-300 dark:bg-secondary",
                                        index > 7 + step && "opacity-25",
                                    )}
                                />
                            ))}
                        </div>
                        <p>New parts</p>
                    </Tile>
                    <Tile className="justify-between border-0 bg-tone-6-accent text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="flex items-center justify-between">
                            <p className="text-3xl font-bold">
                                <NumberTicker value={26 + step} />
                            </p>
                            <StarIcon className="size-5 fill-current dark:text-tone-6-dark" />
                        </div>
                        <div className="flex justify-center -space-x-2">
                            {["DW", "TD", "PB"].map((who) => (
                                <Avatar key={who} size="sm">
                                    <AvatarFallback>{who}</AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                        <p>Saved ones</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    pageSpeed: () => (
        <Steps count={3}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile look="primary" className="items-center gap-2">
                        <div className="flex w-full items-center justify-between">
                            <p className="text-xs">First page</p>
                            <ZapIcon className={`size-4 ${MOVES.beat}`} />
                        </div>
                        <svg viewBox="0 0 120 66" className="w-full">
                            <path
                                d="M10 60a50 50 0 0 1 100 0"
                                fill="none"
                                strokeWidth="10"
                                strokeLinecap="round"
                                className="stroke-tone-4"
                            />
                            <path
                                d="M85 17a50 50 0 0 1 25 43"
                                fill="none"
                                strokeWidth="10"
                                strokeLinecap="round"
                                className="stroke-tone-8"
                            />
                            <g
                                className="transition-transform duration-700"
                                style={{
                                    transformOrigin: "60px 60px",
                                    rotate: `${[-55, -40, -62][step]}deg`,
                                }}
                            >
                                <path
                                    d="M57 60 60 20l3 40z"
                                    fill="currentColor"
                                />
                            </g>
                            <circle cx="60" cy="60" r="6" fill="currentColor" />
                        </svg>
                        <p className="text-2xl font-semibold">
                            {["0.8", "0.9", "0.7"][step]} s
                        </p>
                    </Tile>
                    <Pile>
                        <Tile className="items-center justify-center p-3">
                            <div className="relative grid place-items-center">
                                <Progress
                                    shape="ring"
                                    value={96}
                                    variant="success"
                                    label="Score"
                                    className="size-14"
                                />
                                <span className="absolute font-semibold">
                                    96
                                </span>
                            </div>
                        </Tile>
                        <Tile className="items-center justify-center gap-0 border-0 bg-tone-4-accent p-3 text-tone-4-dark dark:border dark:bg-card">
                            <p className="text-lg font-semibold">42 KB</p>
                            <p className="text-xs">sent</p>
                        </Tile>
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    taskCounts: () => (
        <Split ratio="1:1:1">
            {TICKETS.map(({ count, name, icon: Icon, look, line }) => (
                <Tile
                    key={name}
                    className={`gap-2 p-3 ${look} dark:border-border dark:bg-card`}
                >
                    <div className="flex items-center justify-between">
                        <p className="text-2xl font-semibold">{count}</p>
                        <Icon className="size-4 self-start" />
                    </div>
                    <p className="text-xs font-medium">{name}</p>
                    <Sparkline
                        label={name}
                        kind="bar"
                        values={line}
                        color="currentColor"
                        className="h-8 w-full"
                    />
                </Tile>
            ))}
        </Split>
    ),
    targetProgress: () => (
        <Steps count={3} every={3}>
            {(step) => {
                const target = TARGETS[step]!;

                return (
                    <Tile>
                        <div className="flex items-start justify-between">
                            <TileTitle title="Examples" text="On each page" />
                            <Badge variant="secondary-light">
                                {EXAMPLES.filter((one) => one >= target).length}{" "}
                                of 7 met
                            </Badge>
                        </div>
                        <div className="relative flex h-32 items-end gap-2">
                            {EXAMPLES.map((count, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "flex-1 rounded-t-md transition-colors duration-500",
                                        count >= target
                                            ? "bg-tone-2"
                                            : "bg-tone-2-accent",
                                    )}
                                    style={{ height: `${count * 10}%` }}
                                />
                            ))}
                            <div
                                className="absolute inset-0 flex items-end transition-transform duration-500"
                                style={{ translate: `0 ${target * -10}%` }}
                            >
                                <span className="w-full border-t-2 border-dashed border-foreground" />
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-t pt-3">
                            <p className="font-semibold">Target</p>
                            <div className="w-32">
                                <NumberInput
                                    label="Target"
                                    labelHidden
                                    controls="split"
                                    size="sm"
                                    value={target}
                                />
                            </div>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    webVitals: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile look="primary" className="gap-4">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Page speed
                        </p>
                        <Badge variant="success">All good</Badge>
                    </div>
                    {VITALS.map(({ name, unit, values, places }) => (
                        <div key={name} className="flex flex-col gap-1.5">
                            <div className="flex items-baseline justify-between">
                                <p className="text-xs">{name}</p>
                                <p className="font-semibold">
                                    {values[step]} {unit}
                                </p>
                            </div>
                            <div className="relative flex h-2 gap-0.5">
                                <span className="w-1/2 rounded-s-full bg-success" />
                                <span className="w-1/4 bg-warn" />
                                <span className="w-1/4 rounded-e-full bg-danger" />
                                <div
                                    className="absolute inset-0 transition-transform duration-700"
                                    style={{ translate: `${places[step]}% 0` }}
                                >
                                    <span className="absolute -inset-y-1 left-0 w-1.5 rounded-full border border-primary bg-primary-foreground dark:border-card dark:bg-foreground" />
                                </div>
                            </div>
                        </div>
                    ))}
                    <p className="text-xs">The green band is the good range.</p>
                </Tile>
            )}
        </Steps>
    ),
    mostReadPages: () => (
        <Tile className="gap-0 pb-0">
            <div className="flex items-center justify-between">
                <TileTitle title="Most read" text="Pages this week" />
                <TrophyIcon
                    className={`size-6 text-tone-6-dark ${MOVES.sway}`}
                />
            </div>
            <div className="mt-4 grid grid-cols-3 items-end gap-1.5">
                {PODIUM.map(({ who, part, views, height, tone, place }) => (
                    <div key={who} className="flex flex-col items-center gap-1">
                        {place === 1 && (
                            <CrownIcon className="size-4 text-tone-6-dark" />
                        )}
                        <Avatar size="sm">
                            <AvatarFallback>{who}</AvatarFallback>
                        </Avatar>
                        <p className="text-xs font-medium">{part}</p>
                        <div
                            className={`flex w-full flex-col items-center justify-center rounded-t-lg ${height} ${tone} dark:bg-muted-accent`}
                        >
                            <p className="text-2xl font-bold">{place}</p>
                            {place < 3 && <p className="text-xs">{views}</p>}
                        </div>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    metricExplorer: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="grid grid-cols-3 gap-1.5">
                        {MEASURES.map(({ name, value, trend }, index) => (
                            <Stats
                                key={name}
                                className={cn(
                                    "gap-0 rounded-lg border p-2 transition-colors duration-300",
                                    index === step &&
                                        "border-tone-2 bg-tone-2-accent",
                                )}
                            >
                                <StatsLabel className="text-xs">
                                    {name}
                                </StatsLabel>
                                <StatsValue>{value}</StatsValue>
                                <StatsTrend trend={trend} />
                            </Stats>
                        ))}
                    </div>
                    <BarChart
                        label={MEASURES[step]!.name}
                        labelHidden
                        showLegend={false}
                        animate={false}
                        height={144}
                        labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
                        series={[
                            {
                                name: MEASURES[step]!.name,
                                values: MEASURES[step]!.days,
                            },
                        ]}
                    />
                </Tile>
            )}
        </Steps>
    ),
    demoGoal: () => (
        <Steps count={4} start={2}>
            {(step) => (
                <Tile className="border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-3xl font-bold">
                                {36 + step}
                                <span className="text-lg font-semibold">
                                    {" "}
                                    of 50
                                </span>
                            </p>
                            <p>parts have a demo</p>
                        </div>
                        <FlagIcon
                            className={`size-6 ${MOVES.sway} dark:text-tone-3-dark`}
                        />
                    </div>
                    <div className="grid grid-cols-10 gap-1.5">
                        {Array.from({ length: 50 }, (_, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "aspect-square rounded-full transition-colors duration-300",
                                    index < 36 + step
                                        ? "bg-tone-3-dark"
                                        : "bg-card dark:bg-muted-accent",
                                )}
                            />
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    pictureCount: () => (
        <Tile className="relative h-80 justify-end p-0">
            <Picture number={14} isMoving className="absolute inset-0 h-full" />
            <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent" />
            <div className="relative space-y-2 p-4 text-light">
                <p className="text-7xl font-bold">150</p>
                <p className="text-lg leading-6 font-semibold">
                    pictures to build with
                </p>
                <div className="flex gap-1.5">
                    <Badge>Leaves</Badge>
                    <Badge>Flowers</Badge>
                    <Badge>Sky</Badge>
                </div>
            </div>
        </Tile>
    ),
    fastestBuild: () => (
        <Tile className="relative flex-row items-center gap-0 border-0 bg-tone-9-accent p-0 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex flex-1 items-center gap-3 p-4">
                <TimerIcon
                    className={`size-8 ${MOVES.beat} dark:text-tone-9-dark`}
                />
                <div>
                    <p className="text-xs">Fastest build</p>
                    <p className="text-3xl font-bold">4.2 s</p>
                </div>
            </div>
            <div className="flex h-24 w-20 flex-col items-center justify-center border-s-2 border-dashed border-tone-9-dark">
                <p className="text-xs">before</p>
                <p className="text-lg font-semibold line-through">5.8 s</p>
            </div>
            <span className="absolute -top-2 right-18 size-4 rounded-full bg-background dark:bg-muted-accent" />
            <span className="absolute right-18 -bottom-2 size-4 rounded-full bg-background dark:bg-muted-accent" />
        </Tile>
    ),
};
