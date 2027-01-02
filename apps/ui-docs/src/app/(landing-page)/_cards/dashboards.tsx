import {
    BellRingIcon,
    FileTextIcon,
    SearchIcon,
    TrendingUpIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    AreaChart,
    BarChart,
    CalendarHeatmap,
    Sparkline,
} from "@/components/ui/chart";
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const PERIODS = [
    {
        name: "7 days",
        total: "1,284",
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        values: [140, 210, 188, 246, 220, 120, 160],
    },
    {
        name: "30 days",
        total: "5,120",
        labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
        values: [610, 740, 690, 820, 760, 900, 600],
    },
    {
        name: "90 days",
        total: "14.8k",
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
        values: [1500, 1900, 1750, 2300, 2600, 2400, 2350],
    },
];

const PAGES = [
    { path: "/docs/button", views: 412, part: "1 1" },
    { path: "/docs/dialog", views: 338, part: "0.82 1" },
    { path: "/docs/theming", views: 265, part: "0.64 1" },
    { path: "/docs/table", views: 190, part: "0.46 1" },
    { path: "/docs/install", views: 121, part: "0.29 1" },
];

const STATS = [
    {
        name: "Visitors",
        value: "842",
        change: "+6%",
        values: [5, 7, 6, 9, 8, 11, 12],
    },
    {
        name: "Copied code",
        value: "317",
        change: "+3%",
        values: [8, 6, 7, 7, 9, 8, 10],
    },
    {
        name: "Searches",
        value: "96",
        change: "-2%",
        values: [9, 10, 8, 8, 7, 8, 6],
    },
];

const LIVE = [
    [40, 55, 35, 70, 60, 45, 80, 65, 50, 75, 90, 70],
    [55, 35, 70, 60, 45, 80, 65, 50, 75, 90, 70, 85],
    [35, 70, 60, 45, 80, 65, 50, 75, 90, 70, 85, 60],
];

const SEARCHES = [
    { word: "dialog", count: 64, values: [3, 4, 4, 6, 7, 9], up: true },
    { word: "dark mode", count: 51, values: [4, 5, 4, 6, 6, 8], up: true },
    { word: "form", count: 38, values: [7, 7, 6, 5, 5, 4], up: false },
    { word: "date picker", count: 22, values: [2, 3, 3, 3, 5, 6], up: true },
];

const EDITS = Array.from({ length: 77 }, (_, index) => ({
    date: new Date(Date.UTC(2026, 9, 5 + index)).toISOString().slice(0, 10),
    value: index % 7 > 4 ? index % 3 : (index * 7 + (index % 5) * 3) % 11,
}));

const FUNNEL = [
    { name: "Visit", count: 900, now: 100, before: 100 },
    { name: "Docs", count: 610, now: 68, before: 100 },
    { name: "Copy", count: 320, now: 36, before: 68 },
    { name: "Install", count: 140, now: 16, before: 36 },
];

const REGIONS = [
    { name: "Europe", time: "0.8 s", load: 32, variant: "success" },
    { name: "US East", time: "1.1 s", load: 44, variant: "success" },
    { name: "India", time: "1.9 s", load: 76, variant: "warn" },
    { name: "Brazil", time: "2.4 s", load: 96, variant: "danger" },
] as const;

const GOALS = [
    {
        name: "Docs",
        done: [72, 80, 88],
        look: "bg-tone-10-accent text-tone-10-dark",
        ring: "text-tone-10-dark",
    },
    {
        name: "Tests",
        done: [54, 61, 66],
        look: "bg-tone-3-accent text-tone-3-dark",
        ring: "text-tone-3-dark",
    },
    {
        name: "Demos",
        done: [36, 44, 58],
        look: "bg-tone-7-accent text-tone-7-dark",
        ring: "text-tone-7-dark",
    },
];

const FEED = [
    { who: "DW", text: "Edited Theming", when: "2 min" },
    { who: "TD", text: "New tokens", when: "18 min" },
    { who: "PB", text: "Added a page", when: "1 h" },
];

const CHANNELS = [
    { name: "Online", sum: "$27,020", share: "56%", dot: "bg-tone-2" },
    { name: "Store", sum: "$15,440", share: "32%", dot: "bg-tone-10" },
    { name: "Phone", sum: "$5,790", share: "12%", dot: "bg-tone-7" },
];

const TICKETS = [
    {
        who: "Maya",
        initials: "MA",
        text: "I was charged twice",
        when: "2 min ago",
        status: "New",
        look: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        who: "Leo",
        initials: "LE",
        text: "Where is my parcel?",
        when: "11 min ago",
        status: "Open",
        look: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        who: "Ana",
        initials: "AN",
        text: "Change my email",
        when: "26 min ago",
        status: "Solved",
        look: "bg-tone-4-accent text-tone-4-dark",
    },
];

/*** Cards about the panels of a dashboard. */
export const cards = {
    pageViews: () => (
        <Steps count={3} every={3}>
            {(step) => {
                const { name, total, labels, values } = PERIODS[step]!;

                return (
                    <Tile>
                        <TileTitle title="Page views" text="Docs website" />
                        <ToggleGroup
                            label="Period"
                            variant="outline"
                            size="xs"
                            options={PERIODS.map((period) => period.name)}
                            value={[name]}
                        />
                        <p className="flex items-baseline gap-2">
                            <span className="text-3xl font-semibold">
                                {total}
                            </span>
                            <span className="text-muted-foreground">views</span>
                        </p>
                        <AreaChart
                            label="Page views"
                            labelHidden
                            animate={false}
                            labels={labels}
                            height={140}
                            formatValue={(value) =>
                                value < 1000 ? `${value}` : `${value / 1000}k`
                            }
                            series={[
                                {
                                    name: "Views",
                                    values,
                                    color: "var(--tone-10-dark)",
                                },
                            ]}
                        />
                    </Tile>
                );
            }}
        </Steps>
    ),
    topPages: () => (
        <Steps count={5} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <div className="flex items-center justify-between">
                        <TileTitle title="Top pages" />
                        <Badge variant="muted-light">This week</Badge>
                    </div>
                    <ul className="flex flex-col gap-1">
                        {PAGES.map(({ path, views, part }, index) => (
                            <li
                                key={path}
                                className="relative flex items-center gap-2 rounded-md px-2 py-1.5"
                            >
                                <span
                                    className={cn(
                                        "absolute inset-0 origin-left rounded-md transition-colors duration-300",
                                        index === step
                                            ? "bg-tone-2-light"
                                            : "bg-tone-2-accent",
                                    )}
                                    style={{ scale: part }}
                                />
                                <FileTextIcon className="relative size-4 text-tone-2-dark" />
                                <span className="relative grow font-mono text-xs">
                                    {path}
                                </span>
                                <span className="relative font-semibold">
                                    {views}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Tile>
            )}
        </Steps>
    ),
    monthlyRevenue: () => (
        <Tile>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs text-muted-foreground">
                        Revenue in December
                    </p>
                    <p className="text-3xl font-semibold tabular-nums">
                        $48,250
                    </p>
                </div>
                <Badge variant="success-light">
                    <TrendingUpIcon className="size-3" /> 12%
                </Badge>
            </div>
            <BarChart
                label="Revenue by month"
                labelHidden
                animate={false}
                showGrid={false}
                height={128}
                labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
                series={[
                    {
                        name: "Revenue",
                        values: [31200, 34800, 33100, 39600, 43080, 48250],
                        color: "var(--tone-2-dark)",
                    },
                ]}
                formatValue={(value) => `$${value / 1000}k`}
            />
            <div className="space-y-2 border-t pt-3">
                {CHANNELS.map(({ name, sum, share, dot }) => (
                    <p key={name} className="flex items-center gap-2">
                        <span className={cn("size-2 rounded-full", dot)} />
                        <span className="flex-1">{name}</span>
                        <span className="font-semibold tabular-nums">
                            {sum}
                        </span>
                        <span className="w-8 text-end text-xs text-muted-foreground tabular-nums">
                            {share}
                        </span>
                    </p>
                ))}
            </div>
        </Tile>
    ),
    weeklyStats: () => (
        <Tile look="primary" className="gap-2">
            <TileTitle title="This week" />
            <ul className="flex flex-col">
                {STATS.map(({ name, value, change, values }) => (
                    <li
                        key={name}
                        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t py-2"
                    >
                        <div>
                            <p className="text-xs">{name}</p>
                            <p className="text-2xl font-semibold">{value}</p>
                        </div>
                        <Sparkline
                            label={name}
                            showLast
                            values={values}
                            color="currentColor"

                            className="h-8 w-20 text-tone-1-light dark:text-tone-1-dark"
                        />
                        <span className="w-10 text-right font-semibold">
                            {change}
                        </span>
                    </li>
                ))}
            </ul>
            <p className="text-xs">Compared with last week</p>
        </Tile>
    ),
    liveVisitors: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile look="secondary">
                    <div className="flex items-center justify-between">
                        <p className="flex items-center gap-2 font-semibold">
                            <span
                                className={cn(
                                    "size-2 rounded-full bg-success",
                                    MOVES.blink,
                                )}
                            />
                            Live now
                        </p>
                        <p className="text-2xl font-semibold">
                            {[24, 27, 22][step]}
                        </p>
                    </div>
                    <div className="flex h-16 items-end gap-1">
                        {LIVE[step]!.map((height, index) => (
                            <span
                                key={index}
                                className="h-full flex-1 origin-bottom rounded-xs bg-secondary-foreground transition-transform duration-500 dark:bg-secondary"
                                style={{ scale: `1 ${height / 100}` }}
                            />
                        ))}
                    </div>
                    <p className="flex justify-between border-t pt-2 text-xs">
                        <span>Visitors each minute</span>
                        <span>Last 12 min</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    topSearches: () => (
        <Tile>
            <TileTitle title="What people search" />
            <InputGroup>
                <InputGroupAddon className="px-3">
                    <SearchIcon className="size-4" />
                </InputGroupAddon>
                <span className="grow px-3 py-2 text-muted-foreground">
                    Filter words
                </span>
            </InputGroup>
            <Table density="compact" aria-label="Search words">
                <TableHeader>
                    <TableRow>
                        <TableHead>Word</TableHead>
                        <TableHead align="end">Times</TableHead>
                        <TableHead align="end">Trend</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {SEARCHES.map(({ word, count, values, up }) => (
                        <TableRow key={word}>
                            <TableCell>{word}</TableCell>
                            <TableCell align="end">{count}</TableCell>
                            <TableCell align="end">
                                <Sparkline
                                    label={`${word} trend`}
                                    showLast
                                    values={values}
                                    color={
                                        up
                                            ? "var(--success-dark)"
                                            : "var(--danger-dark)"
                                    }
                                    className="w-16"
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Tile>
    ),
    editHistory: () => (
        <Tile className="gap-2">
            <div className="flex items-start justify-between">
                <TileTitle title="Edits" text="Last 11 weeks" />
                <p className="text-2xl font-semibold">307</p>
            </div>
            <CalendarHeatmap
                label="Edits each day"
                labelHidden
                days={EDITS}
                color="var(--tone-4-dark)"
                className="[&_th]:bg-card [&_th]:shadow-none"
            />
        </Tile>
    ),
    installFunnel: () => (
        <Tile className="border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
            <TileTitle title="Visit to install" text="Last 30 days" />
            <div className="grid grid-cols-4 gap-2 text-center">
                {FUNNEL.map(({ name, count, now, before }) => (
                    <div key={name}>
                        <p className="font-semibold">{count}</p>
                        <div className="relative h-32">
                            <span
                                className="absolute inset-0 origin-bottom rounded-md bg-tone-2-light"
                                style={{ scale: `1 ${before / 100}` }}
                            />
                            <span
                                className="absolute inset-0 origin-bottom rounded-md bg-tone-2-dark"
                                style={{ scale: `1 ${now / 100}` }}
                            />
                        </div>
                        <p className="text-xs dark:text-muted-foreground">
                            {name}
                        </p>
                    </div>
                ))}
            </div>
            <p className="rounded-md bg-card px-3 py-2 font-mono text-xs text-foreground dark:bg-muted-accent">
                npm install linen-ui
                <span className={cn("ml-0.5 inline-block", MOVES.blink)}>
                    _
                </span>
            </p>
        </Tile>
    ),
    supportTickets: () => (
        <div className="space-y-4">
            <Split ratio="1:1:1">
                <Tile className="gap-0 p-3">
                    <p className="text-2xl font-semibold">14</p>
                    <p className="text-xs text-muted-foreground">Open now</p>
                </Tile>
                <Tile className="gap-0 p-3">
                    <p className="text-2xl font-semibold">8m</p>
                    <p className="text-xs text-muted-foreground">First reply</p>
                </Tile>
                <Tile className="gap-0 border-0 bg-tone-4-accent p-3 text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-2xl font-semibold">96%</p>
                    <p className="text-xs">Happy</p>
                </Tile>
            </Split>
            <Tile className="gap-0 p-0">
                <p className="flex items-center justify-between border-b px-4 py-3 font-semibold">
                    Newest tickets
                    <span className="flex items-center gap-1 text-xs font-medium text-success-dark">
                        <span
                            className={cn(
                                "size-2 rounded-full bg-success",
                                MOVES.blink,
                            )}
                        />
                        Live
                    </span>
                </p>
                {TICKETS.map(
                    ({ who, initials, text, when, status, look }, index) => (
                        <div
                            key={who}
                            className={cn(
                                "flex items-center gap-2 px-3 py-2",
                                index === 0 && "bg-muted-accent",
                            )}
                        >
                            <Avatar size="sm" label={who}>
                                <AvatarFallback>{initials}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-medium">{text}</p>
                                <p className="text-xs text-muted-foreground">
                                    {who}, {when}
                                </p>
                            </div>
                            <span
                                className={cn(
                                    "rounded-full px-2 py-0.5 text-xs font-medium",
                                    look,
                                )}
                            >
                                {status}
                            </span>
                        </div>
                    ),
                )}
            </Tile>
        </div>
    ),
    loadTimeByRegion: () => (
        <Tile className="gap-2">
            <TileTitle title="Load time" text="By region" />
            <Table density="compact" aria-label="Load time by region">
                <TableHeader>
                    <TableRow>
                        <TableHead>Region</TableHead>
                        <TableHead>Speed</TableHead>
                        <TableHead align="end">Time</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {REGIONS.map(({ name, time, load, variant }) => (
                        <TableRow key={name}>
                            <TableCell>{name}</TableCell>
                            <TableCell>
                                <Progress
                                    label={`${name} load time`}
                                    value={load}
                                    variant={variant}
                                    size="sm"
                                    className="w-20"
                                />
                            </TableCell>
                            <TableCell align="end">{time}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Tile>
    ),
    teamGoals: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Split ratio="1:1:1">
                    {GOALS.map(({ name, done, look, ring }) => (
                        <Tile
                            key={name}
                            className={cn(
                                "items-center gap-1 border-0 px-1.5 py-3",
                                look,
                                "dark:border dark:bg-card",
                            )}
                        >
                            <Progress
                                label={`${name} goal`}
                                shape="ring"
                                size="lg"
                                value={done[step]}
                                className={cn("text-2xl", ring)}
                            />
                            <p className="font-semibold">{done[step]}%</p>
                            <p className="text-xs">{name}</p>
                        </Tile>
                    ))}
                </Split>
            )}
        </Steps>
    ),
    recentActivity: () => (
        <Split ratio="3:2">
            <Tile className="p-3">
                <p className="font-semibold">Activity</p>
                <ul className="flex flex-col gap-3">
                    {FEED.map(({ who, text, when }) => (
                        <li key={who} className="flex items-center gap-2">
                            <Avatar size="sm">
                                <AvatarFallback>{who}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-xs font-semibold">{text}</p>
                                <p className="text-xs text-muted-foreground">
                                    {when}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </Tile>
            <Pile>
                <Tile className="gap-1 p-3">
                    <p className="text-2xl font-semibold">46</p>
                    <p className="text-xs text-muted-foreground">Edits today</p>
                    <Sparkline
                        label="Edits today"
                        kind="bar"
                        showLast
                        values={[3, 5, 4, 8, 6, 9, 7, 11]}
                        color="var(--tone-10-dark)"
                        className="h-8 w-full"
                    />
                </Tile>
                <Tile className="p-0">
                    <Picture number={95} isMoving className="h-16" />
                </Tile>
            </Pile>
        </Split>
    ),
    errorRate: () => (
        <Tile look="primary" className="gap-0 p-0">
            <div className="flex flex-col gap-3 p-4">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 text-lg font-semibold">
                        <BellRingIcon className={cn("size-4", MOVES.sway)} />
                        Error rate
                    </p>
                    <Badge variant="danger">Above 2%</Badge>
                </div>
                <svg viewBox="0 0 254 80" className="w-full" fill="none">
                    <path
                        d="M0 62 28 56 56 64 84 48 112 54 140 40 168 46 196 22 224 14 250 28"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M0 32h254"
                        className="stroke-tone-8"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                    />
                    <circle cx="224" cy="14" r="5" className="fill-tone-8" />
                </svg>
            </div>
            <div className="flex items-center gap-2 bg-card p-4 text-foreground dark:bg-muted-accent">
                <div className="grow">
                    <p className="font-semibold">Tell the team</p>
                    <p className="text-xs text-muted-foreground">
                        When over 2% for 5 min
                    </p>
                </div>
                <Switch aria-label="Alert rule" defaultChecked />
            </div>
        </Tile>
    ),
};
