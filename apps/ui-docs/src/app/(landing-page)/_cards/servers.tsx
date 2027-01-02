import {
    ArchiveIcon,
    CheckIcon,
    DatabaseIcon,
    ExternalLinkIcon,
    GitBranchIcon,
    GlobeIcon,
    HistoryIcon,
    KeyRoundIcon,
    LockIcon,
    RotateCcwIcon,
    ZapIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkline } from "@/components/ui/chart";
import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile } from "../_components/Tile";

const DAYS = Array.from({ length: 30 }, (_, day) =>
    day === 11 ? "bg-tone-6" : day === 23 ? "bg-tone-8" : "bg-tone-4",
);

const MAP = [
    "....####.........######.......",
    "..########.....############...",
    "..#######.....#############...",
    "...#####......####.#######....",
    "....##.........####..##.#.....",
    ".....###......######..#.......",
    "......####.....####......##...",
    "......#####....###......####..",
    ".......###......##.......###..",
    ".......##..................#..",
];

const REGIONS = [
    { x: 5, y: 2 },
    { x: 16, y: 1 },
    { x: 25, y: 7 },
];

const LOGS = [
    { code: "200", path: "/docs", time: "12 ms", look: "fill-tone-4" },
    { code: "200", path: "/cards", time: "31 ms", look: "fill-tone-4" },
    { code: "304", path: "/theme.css", time: "4 ms", look: "fill-tone-1" },
    { code: "404", path: "/old-page", time: "9 ms", look: "fill-tone-6" },
    { code: "200", path: "/search", time: "48 ms", look: "fill-tone-4" },
    { code: "200", path: "/gallery", time: "22 ms", look: "fill-tone-4" },
    { code: "500", path: "/upload", time: "90 ms", look: "fill-tone-8" },
    { code: "200", path: "/upload", time: "64 ms", look: "fill-tone-4" },
];

const STAGES = ["Install", "Test", "Build", "Deploy"];

const SERVICES = [
    { name: "Website", bars: "bg-tone-4", state: "Working", warn: false },
    { name: "Search", bars: "bg-tone-4", state: "Working", warn: false },
    { name: "Uploads", bars: "bg-tone-6", state: "Slow", warn: true },
];

const SPEEDS = [
    "h-4",
    "h-9",
    "h-16",
    "h-20",
    "h-14",
    "h-9",
    "h-6",
    "h-4",
    "h-3",
    "h-2",
];

/** Renders a half circle that is filled as far as `value`, from 0 to 100. */
function Gauge({ value, look }: { value: number; look: string }) {
    return (
        <svg
            viewBox="0 0 100 54"
            fill="none"
            strokeWidth="10"
            className="w-full"
        >
            <path d="M8 50 A42 42 0 0 1 92 50" className="stroke-muted" />
            <path
                d="M8 50 A42 42 0 0 1 92 50"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - value}
                strokeLinecap="round"
                className={cn("[transition:stroke-dashoffset_700ms]", look)}
            />
        </svg>
    );
}

const UPDATES = [
    { time: "14:41", title: "Fix is rolling out" },
    { time: "14:20", title: "Cause found in the queue" },
    { time: "14:05", title: "We are looking into it" },
];

const INCIDENT_SERVICES = [
    {
        name: "Checkout",
        state: "Down",
        look: "bg-danger-accent dark:text-danger-dark",
    },
    {
        name: "Payments",
        state: "Slow",
        look: "bg-warn-accent dark:text-warn-dark",
    },
    {
        name: "Website",
        state: "Working",
        look: "bg-success-accent dark:text-success-dark",
    },
];

const LOAD = [18, 22, 20, 31, 27, 35, 30, 42, 38, 47, 41, 52, 44, 39, 48, 43];

/*** Cards about servers. */
export const cards = {
    uptimeHistory: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-3xl font-semibold">99.9%</p>
                            <p className="text-muted-foreground">
                                Docs site, 30 days
                            </p>
                        </div>
                        <Badge variant="success-light">
                            <span
                                className={cn(
                                    "size-2 rounded-full bg-success",
                                    MOVES.blink,
                                )}
                            />
                            Up
                        </Badge>
                    </div>
                    <div className="flex h-10 gap-0.5">
                        {DAYS.map((color, day) => (
                            <span
                                key={day}
                                className={cn(
                                    "flex-1 rounded-full transition-opacity duration-700",
                                    color,
                                    step === 1 && day === 29 && "opacity-30",
                                )}
                            />
                        ))}
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>A month ago</span>
                        <span>Today</span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    serverRegions: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Three regions
                        </p>
                        <GlobeIcon className="size-5 dark:text-tone-2-dark" />
                    </div>
                    <svg viewBox="0 0 232 80" className="w-full">
                        {MAP.flatMap((row, y) =>
                            [...row].map((cell, x) =>
                                cell === "#" ? (
                                    <circle
                                        key={`${x}-${y}`}
                                        cx={x * 8 + 4}
                                        cy={y * 8 + 4}
                                        r="2.5"
                                        className="fill-tone-2"
                                    />
                                ) : null,
                            ),
                        )}
                        {REGIONS.map((region, index) => (
                            <g key={region.x}>
                                <circle
                                    cx={region.x * 8 + 4}
                                    cy={region.y * 8 + 4}
                                    r="9"
                                    className={cn(
                                        "fill-none stroke-tone-9 transition-opacity duration-500",
                                        index !== step && "opacity-0",
                                    )}
                                    strokeWidth="2"
                                />
                                <circle
                                    cx={region.x * 8 + 4}
                                    cy={region.y * 8 + 4}
                                    r="5"
                                    className="fill-tone-9"
                                />
                            </g>
                        ))}
                    </svg>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs text-foreground">
                        {[
                            ["West", "18 ms"],
                            ["North", "12 ms"],
                            ["South", "41 ms"],
                        ].map(([name, time], index) => (
                            <div
                                key={name}
                                className={cn(
                                    "rounded-md border border-card bg-card py-1 transition-colors dark:bg-muted-accent",
                                    index === step && "border-tone-9",
                                )}
                            >
                                <p className="font-semibold">{time}</p>
                                <p className="text-muted-foreground">{name}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    serviceIncident: () => (
        <div className="flex flex-col gap-4">
            <Tile className="gap-0 p-0">
                <div className="flex items-start gap-3 bg-danger-accent p-4 text-danger-dark dark:bg-muted-accent dark:text-foreground">
                    <span
                        className={cn(
                            "mt-1.5 size-3 rounded-full bg-danger",
                            MOVES.blink,
                        )}
                    />
                    <div>
                        <p className="text-lg leading-6 font-semibold">
                            Card payments fail
                        </p>
                        <p className="text-xs">Since 14:02, for 39 minutes</p>
                    </div>
                </div>
                <Timeline size="sm" className="p-4 pb-2">
                    {UPDATES.map(({ time, title }, index) => (
                        <TimelineItem
                            key={time}
                            status={index === 0 ? "active" : "completed"}
                        >
                            <TimelineStep />
                            {index < UPDATES.length - 1 && (
                                <TimelineConnector />
                            )}
                            <TimelineContent>
                                <p className="font-medium">{title}</p>
                                <p className="text-xs text-muted-foreground">
                                    {time}
                                </p>
                            </TimelineContent>
                        </TimelineItem>
                    ))}
                </Timeline>
            </Tile>
            <Split ratio="1:1:1">
                {INCIDENT_SERVICES.map(({ name, state, look }) => (
                    <Tile
                        key={name}
                        className={cn(
                            "gap-0.5 border-0 p-3 dark:border dark:bg-card",
                            look,
                        )}
                    >
                        <p className="text-xs">{name}</p>
                        <p className="font-semibold">{state}</p>
                    </Tile>
                ))}
            </Split>
        </div>
    ),
    requestRate: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="secondary" className="gap-2 px-0 pb-0">
                    <div className="flex items-end justify-between px-4">
                        <div>
                            <p className="text-4xl font-semibold tabular-nums">
                                {[128, 164, 147, 182][step]}
                            </p>
                            <p>requests a second</p>
                        </div>
                        <ZapIcon
                            className={cn(
                                "size-8 fill-current dark:text-secondary-dark",
                                MOVES.beat,
                            )}
                        />
                    </div>
                    <Sparkline
                        label="Requests a second"
                        kind="area"
                        values={[40, 62, 55, 90, 70, 110, 96, 128, 118, 164]}
                        color="currentColor"

                        className="h-20 w-full text-secondary-foreground dark:text-secondary-dark"
                    />
                </Tile>
            )}
        </Steps>
    ),
    databaseUsage: () => (
        <div className="flex flex-col gap-4">
            <Tile look="primary">
                <div className="flex items-center gap-2">
                    <DatabaseIcon className="size-6" />
                    <div className="grow">
                        <p className="text-lg leading-6 font-semibold">
                            shop-db
                        </p>
                        <p className="text-xs">Frankfurt, version 17</p>
                    </div>
                    <Badge variant="success">Healthy</Badge>
                </div>
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-semibold">6.4 GB</span>
                        <span className="text-xs">of 10 GB</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-primary-dark dark:bg-muted-light">
                        <div
                            className="h-full origin-left bg-tone-3-light dark:bg-tone-3"
                            style={{ scale: "0.64 1" }}
                        />
                    </div>
                </div>
                <div className="rounded-lg border border-primary-dark p-3 dark:border-border">
                    <Steps count={3} every={2}>
                        {(step) => (
                            <>
                                <p className="flex justify-between text-xs">
                                    <span>Connections</span>
                                    <span className="font-semibold tabular-nums">
                                        {LOAD[13 + step]} now
                                    </span>
                                </p>
                                <Sparkline
                                    label="Connections"
                                    kind="area"
                                    showLast
                                    values={LOAD.slice(step, step + 14)}
                                    color="currentColor"

                                    className="mt-2 h-10 w-full text-tone-1-light dark:text-tone-1-dark"
                                />
                            </>
                        )}
                    </Steps>
                </div>
            </Tile>
            <Split ratio="3:2">
                <Tile className="gap-1.5 p-3">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <HistoryIcon className="size-4" />
                        Last backup
                    </span>
                    <p className="font-semibold">Today, 03:00</p>
                </Tile>
                <Tile className="justify-center p-3">
                    <Button size="sm" variant="secondary">
                        Restore
                    </Button>
                </Tile>
            </Split>
        </div>
    ),
    siteDeployment: () => (
        <Tile className="gap-0 p-0">
            <div className="p-2">
                <div className="relative overflow-hidden rounded-lg">
                    <Picture number={97} className="h-36" />
                    <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                        <p className="text-lg leading-6 font-semibold">
                            Fresh coffee, every morning
                        </p>
                        <p className="text-xs">Open daily from 07:30</p>
                    </div>
                    <Badge
                        variant="success"
                        className="absolute top-2 right-2 gap-1"
                    >
                        <CheckIcon className="size-3.5" />
                        Ready
                    </Badge>
                </div>
            </div>
            <div className="flex flex-col gap-3 px-4 pt-1 pb-4">
                <div>
                    <p className="font-semibold">Add the winter menu</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <GitBranchIcon className="size-4" />
                        main, built in 48 s
                    </p>
                </div>
                <div className="flex items-center gap-2 border-t pt-3">
                    <Avatar size="sm" label="Maya">
                        <AvatarFallback className="bg-tone-10-accent text-tone-10-dark">
                            MA
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">
                        Deployed by Maya, 4 min ago
                    </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <Button size="sm">
                        <ExternalLinkIcon />
                        Visit
                    </Button>
                    <Button size="sm" variant="outline">
                        <RotateCcwIcon />
                        Roll back
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    serverLog: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-0 p-0 font-mono text-xs">
                    <div className="flex items-center gap-1.5 border-b px-4 py-3">
                        <span className="size-3 rounded-full bg-tone-8" />
                        <span className="size-3 rounded-full bg-tone-6" />
                        <span className="size-3 rounded-full bg-tone-4" />
                        <span className="ms-2">server log</span>
                    </div>
                    <div className="px-4 py-3">
                        {LOGS.slice(step, step + 5).map((line, index) => (
                            <div
                                key={index}
                                className="flex h-6 items-center gap-2"
                            >
                                <svg viewBox="0 0 8 8" className="size-2">
                                    <circle
                                        cx="4"
                                        cy="4"
                                        r="4"
                                        className={line.look}
                                    />
                                </svg>
                                <span>{line.code}</span>
                                <span className="truncate">{line.path}</span>
                                <span className="ms-auto opacity-70">
                                    {line.time}
                                </span>
                            </div>
                        ))}
                        <div className="flex h-6 items-center gap-1.5">
                            <span>$</span>
                            <span
                                className={cn(
                                    "h-4 w-2 bg-current",
                                    MOVES.blink,
                                )}
                            />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    buildPipeline: () => (
        <Steps count={5} start={2} every={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-center justify-between">
                        <p className="flex items-center gap-1.5 font-semibold">
                            <GitBranchIcon className="size-4" /> main
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Build 214
                        </p>
                    </div>
                    <div className="relative grid grid-cols-4">
                        <div className="absolute inset-x-8 top-4 h-0.5 bg-muted">
                            <div
                                className="h-full origin-left bg-success transition-transform duration-700"
                                style={{
                                    scale: `${Math.min(step, 3) / 3} 1`,
                                }}
                            />
                        </div>
                        {STAGES.map((stage, index) => (
                            <div
                                key={stage}
                                className="relative flex flex-col items-center gap-1.5"
                            >
                                <span
                                    className={cn(
                                        "grid size-8 place-items-center rounded-full border-2 text-xs font-semibold transition-colors duration-500",
                                        index < step
                                            ? "border-success bg-success text-success-foreground"
                                            : index === step
                                              ? "border-warn bg-warn-accent text-warn-dark"
                                              : "bg-card text-muted-foreground",
                                    )}
                                >
                                    {index < step ? (
                                        <CheckIcon className="size-4" />
                                    ) : (
                                        index + 1
                                    )}
                                </span>
                                <span className="text-xs">{stage}</span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    memoryAndProcessor: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Split>
                    {[
                        {
                            name: "Memory",
                            values: [62, 68, 57],
                            look: "stroke-tone-10",
                            note: "5 of 8 GB",
                        },
                        {
                            name: "Processor",
                            values: [34, 52, 28],
                            look: "stroke-tone-1",
                            note: "4 cores",
                        },
                    ].map((meter) => (
                        <Tile
                            key={meter.name}
                            className="items-center gap-1 p-3"
                        >
                            <p className="font-semibold">{meter.name}</p>
                            <Gauge
                                value={meter.values[step]!}
                                look={meter.look}
                            />
                            <p className="text-2xl font-semibold tabular-nums">
                                {meter.values[step]}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {meter.note}
                            </p>
                        </Tile>
                    ))}
                </Split>
            )}
        </Steps>
    ),
    systemStatus: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center gap-2 bg-success-accent p-4 text-success-dark dark:bg-muted-accent dark:text-foreground">
                <span className="grid size-8 place-items-center rounded-full bg-success text-success-foreground">
                    <CheckIcon className={cn("size-4", MOVES.beat)} />
                </span>
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        All systems up
                    </p>
                    <p className="text-xs">Checked a minute ago</p>
                </div>
            </div>
            {SERVICES.map((service) => (
                <div
                    key={service.name}
                    className="space-y-1.5 border-t px-4 py-3"
                >
                    <div className="flex justify-between">
                        <p className="font-semibold">{service.name}</p>
                        <p
                            className={cn(
                                "text-xs",
                                service.warn
                                    ? "text-warn-dark"
                                    : "text-success-dark",
                            )}
                        >
                            {service.state}
                        </p>
                    </div>
                    <div className="flex h-4 gap-0.5">
                        {Array.from({ length: 24 }, (_, hour) => (
                            <span
                                key={hour}
                                className={cn(
                                    "flex-1 rounded-sm",
                                    service.warn && hour > 20
                                        ? service.bars
                                        : "bg-tone-4",
                                )}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </Tile>
    ),
    latencyChart: () => (
        <Tile className="border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-baseline justify-between">
                <p className="text-lg leading-6 font-semibold">Latency</p>
                <p className="text-xs">last hour</p>
            </div>
            <div className="flex h-20 items-end gap-1">
                {SPEEDS.map((height, index) => (
                    <span
                        key={index}
                        className={cn(
                            "flex-1 rounded-t-sm",
                            index > 6 ? "bg-tone-7" : "bg-tone-3",
                            height,
                        )}
                    />
                ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-foreground">
                {[
                    ["Half", "24 ms"],
                    ["Most", "61 ms"],
                    ["Slowest", "190 ms"],
                ].map(([name, time]) => (
                    <div
                        key={name}
                        className="rounded-md bg-card p-2 dark:bg-muted-accent"
                    >
                        <p className="text-xs text-muted-foreground">{name}</p>
                        <p className="font-semibold">{time}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    domains: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center gap-2 bg-muted-accent px-3 py-2">
                <span className="size-3 rounded-full bg-tone-8" />
                <span className="size-3 rounded-full bg-tone-6" />
                <span className="size-3 rounded-full bg-tone-4" />
                <span className="flex flex-1 items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs">
                    <LockIcon className="size-3 text-success-dark" />
                    docs.example.org
                </span>
            </div>
            <div className="relative h-24">
                <Picture number={40} isMoving className="h-full" />
                <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent" />
                <p className="absolute bottom-3 left-4 text-lg leading-6 font-semibold text-light">
                    Your site is live
                </p>
            </div>
            <div className="space-y-2 p-4">
                {["www.example.org", "docs.example.org"].map((domain) => (
                    <div
                        key={domain}
                        className="flex items-center justify-between"
                    >
                        <p>{domain}</p>
                        <Badge variant="success-light">Secure</Badge>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    nightlyBackup: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile>
                    <div className="relative h-36">
                        <div className="absolute inset-x-6 top-0 h-24 rounded-lg border bg-tone-6-accent dark:bg-muted-accent" />
                        <div className="absolute inset-x-3 top-3 h-24 rounded-lg border bg-tone-7-accent dark:bg-muted-light" />
                        <div className="absolute inset-x-0 top-6 h-30 overflow-hidden rounded-lg border">
                            <Picture number={43} className="h-full" />
                            <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-card px-2 py-1 text-xs font-semibold">
                                <ArchiveIcon className="size-3" /> 02:00
                            </span>
                        </div>
                    </div>
                    <div>
                        <p className="text-lg leading-6 font-semibold">
                            Backed up last night
                        </p>
                        <p className="text-muted-foreground">
                            Pages, pictures and themes
                        </p>
                    </div>
                    <div className="flex gap-1.5">
                        {["M", "T", "W", "T", "F", "S", "S"].map(
                            (day, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "grid h-8 flex-1 place-items-center rounded-md text-xs font-semibold transition-colors",
                                        index < 4 + step
                                            ? "bg-success-accent text-success-dark"
                                            : "bg-muted-accent text-muted-foreground",
                                    )}
                                >
                                    {day}
                                </span>
                            ),
                        )}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    deployKey: () => (
        <Split ratio="1:2">
            <Tile className="overflow-hidden p-0">
                <Picture number={136} className="h-full" />
            </Tile>
            <Tile className="gap-2">
                <p className="flex items-center gap-1.5 font-semibold">
                    <KeyRoundIcon className="size-4" /> Deploy key
                </p>
                <p className="rounded-md bg-muted-accent px-2 py-1.5 font-mono text-xs">
                    •••• •••• k7f2
                </p>
                <p className="text-xs text-muted-foreground">Used today</p>
            </Tile>
        </Split>
    ),
};
