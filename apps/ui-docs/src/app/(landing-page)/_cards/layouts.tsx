import {
    ArrowRightIcon,
    CircleCheckIcon,
    CircleDashedIcon,
    CircleDotIcon,
    InboxIcon,
    LayersIcon,
    SearchIcon,
} from "lucide-react";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardTitle,
} from "@/components/ui/card";
import { Sparkline } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Stack } from "@/components/ui/stack";
import { Switch } from "@/components/ui/switch";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const HEADINGS = ["Overview", "Install", "Tokens", "Release"];

const SECTIONS = [
    "bg-tone-2-accent",
    "bg-tone-3-accent",
    "bg-tone-10-accent",
    "bg-tone-7-accent",
];

const WALL = [
    [
        { number: 1, height: "h-28" },
        { number: 49, height: "h-20" },
    ],
    [
        { number: 2, height: "h-16" },
        { number: 85, height: "h-32" },
    ],
    [
        { number: 78, height: "h-24" },
        { number: 22, height: "h-24" },
    ],
];

const SLOTS = ["Header", "Content", "Footer"];

const LAYERS = [
    { name: "Toast", z: "z-50", look: "bg-tone-4", at: "top-0" },
    { name: "Dialog", z: "z-40", look: "bg-tone-10", at: "top-8" },
    { name: "Menu", z: "z-30", look: "bg-tone-2", at: "top-16" },
    { name: "Header", z: "z-10", look: "bg-tone-1", at: "top-24" },
    { name: "Page", z: "z-0", look: "bg-muted", at: "top-32" },
];

const HEROES = ["Centred", "Split", "Cover"];

const RATIOS = [
    { name: "3 : 4", ratio: "portrait", number: 49 },
    { name: "1 : 1", ratio: "square", number: 2 },
    { name: "16 : 9", ratio: "video", number: 78 },
] as const;

const SCALE = [
    { name: "1", width: "w-1" },
    { name: "2", width: "w-2" },
    { name: "4", width: "w-4" },
    { name: "6", width: "w-6" },
    { name: "8", width: "w-8" },
    { name: "12", width: "w-12" },
];

/** Renders a short bar that stands for a line of words. */
function Line({ className }: { className?: string }) {
    return (
        <span className={cn("block h-1.5 rounded-full bg-muted", className)} />
    );
}

/** Renders a label with a line that points to its left. */
function Pointer({ name, className }: { name: string; className?: string }) {
    return (
        <span className={cn("flex items-center gap-1", className)}>
            <span className="size-1.5 rounded-full bg-tone-10" />
            <span className="h-px grow bg-tone-10" />
            <span className="text-xs font-semibold text-tone-10-dark">
                {name}
            </span>
        </span>
    );
}

const ISSUES = [
    { name: "Fix sign in on phones", id: "APP-214", state: "doing" },
    { name: "Add dark mode", id: "APP-209", state: "done" },
    { name: "Export to a file", id: "APP-198", state: "open" },
    { name: "Faster search", id: "APP-187", state: "open" },
];

/** Renders the mark of how far an issue is. */
function IssueMark({ state }: { state: string }) {
    if (state === "done")
        return <CircleCheckIcon className="size-4 text-success-dark" />;
    if (state === "doing")
        return <CircleDotIcon className="size-4 text-warn-dark" />;

    return <CircleDashedIcon className="size-4 text-muted-foreground" />;
}

/*** Cards about layouts. */
export const cards = {
    projectWorkspace: () => (
        <Steps count={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex gap-1.5 border-b p-3">
                        <span className="size-2 rounded-full bg-tone-8" />
                        <span className="size-2 rounded-full bg-tone-6" />
                        <span className="size-2 rounded-full bg-tone-4" />
                    </div>
                    <div className="grid grid-cols-[6rem_minmax(0,1fr)]">
                        <div className="space-y-1 bg-primary p-2 text-xs text-primary-foreground dark:bg-muted-accent dark:text-foreground">
                            <p className="flex items-center gap-1.5 p-1">
                                <InboxIcon className="size-4" /> Inbox
                                <span className="ms-auto font-semibold">4</span>
                            </p>
                            <p className="flex items-center gap-1.5 rounded-md bg-primary-foreground p-1 font-semibold text-primary dark:bg-muted-light dark:text-foreground">
                                <LayersIcon className="size-4" /> Issues
                            </p>
                            <p className="px-1 pt-2 font-semibold">Projects</p>
                            {[
                                { name: "Phones", dot: "bg-tone-2" },
                                { name: "Website", dot: "bg-tone-9" },
                                { name: "Billing", dot: "bg-tone-4" },
                            ].map(({ name, dot }) => (
                                <p
                                    key={name}
                                    className="flex items-center gap-1.5 px-1 py-0.5"
                                >
                                    <span
                                        className={cn("size-2 rounded-sm", dot)}
                                    />
                                    {name}
                                </p>
                            ))}
                        </div>
                        <div className="divide-y">
                            {ISSUES.map(({ name, id, state }, index) => (
                                <div key={id} className="flex gap-2 p-2">
                                    <span className="relative mt-0.5 size-4">
                                        <span
                                            className={cn(
                                                "absolute inset-0 transition-opacity duration-300",
                                                index === 0 &&
                                                    step === 1 &&
                                                    "opacity-0",
                                            )}
                                        >
                                            <IssueMark state={state} />
                                        </span>
                                        {index === 0 && (
                                            <span
                                                className={cn(
                                                    "absolute inset-0 transition-opacity duration-300",
                                                    step === 0 && "opacity-0",
                                                )}
                                            >
                                                <IssueMark state="done" />
                                            </span>
                                        )}
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold">
                                            {name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {id}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    bentoGrid: () => (
        <Tile className="gap-2 border-0 bg-tone-10-accent p-3 dark:border dark:bg-card">
            <p className="text-lg leading-6 font-semibold text-tone-10-dark dark:text-foreground">
                Bento grid
            </p>
            <div className="grid grid-cols-3 gap-2">
                <div className="relative col-span-2 row-span-2 overflow-hidden rounded-lg">
                    <Picture number={22} isMoving className="h-full" />
                    <Badge
                        variant="primary"
                        className="absolute bottom-2 left-2"
                    >
                        Cover
                    </Badge>
                </div>
                <div className="flex h-16 flex-col items-center justify-center gap-1 rounded-lg bg-card dark:bg-background">
                    <Switch aria-label="Dark theme" defaultChecked />
                    <p className="text-xs text-muted-foreground">Dark</p>
                </div>
                <div className="grid h-16 place-items-center rounded-lg bg-card dark:bg-background">
                    <Progress
                        shape="ring"
                        variant="success"
                        value={72}
                        label="Docs written"
                        className="size-10"
                    />
                </div>
                <div className="col-span-3 flex items-center justify-between gap-3 rounded-lg bg-card px-3 py-2 dark:bg-background">
                    <div>
                        <p className="text-2xl font-semibold">98</p>
                        <p className="text-xs text-muted-foreground">
                            Page score
                        </p>
                    </div>
                    <Sparkline
                        kind="area"
                        label="Page score by week"
                        values={[62, 68, 66, 78, 75, 86, 90, 98]}
                        className="h-8 w-40 text-tone-10-dark"
                    />
                </div>
                <div className="flex h-12 items-center justify-center rounded-lg bg-card dark:bg-background">
                    <p className="text-2xl font-semibold">Aa</p>
                </div>
                <div className="col-span-2 flex h-12 items-center justify-center gap-1 rounded-lg bg-card dark:bg-background">
                    {["bg-tone-2", "bg-tone-10", "bg-tone-9", "bg-tone-7"].map(
                        (color) => (
                            <span
                                key={color}
                                className={cn("size-6 rounded-full", color)}
                            />
                        ),
                    )}
                </div>
            </div>
        </Tile>
    ),
    spacingScale: () => (
        <Split ratio="3:2">
            <Tile className="gap-2 p-3">
                <p className="font-semibold">Stack</p>
                <Stack direction="column" gap="none">
                    <span className="h-6 rounded-md bg-tone-2-light" />
                    <span className="flex h-4 items-center justify-center gap-1 text-xs font-semibold text-tone-9-dark">
                        <span className="h-full border-l border-tone-9" /> 16
                    </span>
                    <span className="h-6 rounded-md bg-tone-2-light" />
                </Stack>
                <Stack direction="row" gap="none" align="center">
                    <span className="h-8 grow rounded-md bg-tone-10-light" />
                    <span className="w-8 text-center text-xs font-semibold text-tone-9-dark">
                        8
                    </span>
                    <span className="h-8 grow rounded-md bg-tone-10-light" />
                </Stack>
            </Tile>
            <Tile className="justify-between gap-1 border-0 bg-tone-3-accent p-3 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                <p className="font-semibold">Space</p>
                {SCALE.map(({ name, width }) => (
                    <p key={name} className="flex items-center gap-2 text-xs">
                        <span className="w-4 tabular-nums">{name}</span>
                        <span
                            className={cn("h-2 rounded-sm bg-tone-3", width)}
                        />
                    </p>
                ))}
            </Tile>
        </Split>
    ),
    stickySidebar: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Split ratio="2:3">
                    <Tile className="gap-1 p-3">
                        <p className="text-xs text-muted-foreground">
                            On this page
                        </p>
                        {HEADINGS.map((name, index) => (
                            <p
                                key={name}
                                className={cn(
                                    "border-l-2 py-1 pl-2 transition-colors",
                                    index === step
                                        ? "border-secondary font-semibold text-secondary-dark"
                                        : "text-muted-foreground",
                                )}
                            >
                                {name}
                            </p>
                        ))}
                    </Tile>
                    <Tile className="gap-0 p-0">
                        <div className="relative z-1 border-b bg-card p-2">
                            <p className="flex items-center justify-between font-semibold">
                                Docs <SearchIcon className="size-4" />
                            </p>
                        </div>
                        <Progress
                            value={(step + 1) * 25}
                            label="Read"
                            size="sm"
                            className="rounded-none border-0"
                        />
                        <div className="relative h-32 overflow-hidden">
                            <div
                                className="space-y-2 p-2 transition-transform duration-700"
                                style={{ translate: `0 ${step * -56}px` }}
                            >
                                {[...SECTIONS, ...SECTIONS.slice(0, 2)].map(
                                    (color, index) => (
                                        <div
                                            key={index}
                                            className="space-y-1.5"
                                        >
                                            <Line className="w-1/2" />
                                            <span
                                                className={cn(
                                                    "block h-9 rounded-md",
                                                    color,
                                                )}
                                            />
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    masonryGrid: () => (
        <Tile>
            <div className="flex items-center justify-between">
                <TileTitle title="Masonry" text="Any height fits" />
                <Badge variant="secondary-light">3 columns</Badge>
            </div>
            <div className="grid grid-cols-3 items-start gap-2">
                {WALL.map((column, index) => (
                    <div key={index} className="space-y-2">
                        {column.map(({ number, height }) => (
                            <Picture
                                key={number}
                                number={number}
                                isMoving={number === 85}
                                className={cn("rounded-lg", height)}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </Tile>
    ),
    cardAnatomy: () => (
        <Tile>
            <TileTitle title="Card anatomy" text="Three slots, one part" />
            <div className="flex gap-2">
                <Card size="xs" className="w-44 shrink-0 gap-0 p-0">
                    <div className="border-b border-dashed border-tone-10 p-3">
                        <CardTitle className="text-sm">Release 2.4</CardTitle>
                        <CardDescription className="text-xs">
                            Ready to ship
                        </CardDescription>
                    </div>
                    <CardContent className="gap-2 border-b border-dashed border-tone-10 p-3">
                        <Picture number={49} className="h-20 rounded-md" />
                        <Line className="w-full" />
                        <Line className="w-2/3" />
                    </CardContent>
                    <CardFooter className="p-3">
                        <Button size="xs">Publish</Button>
                        <Button size="xs" variant="ghost">
                            Later
                        </Button>
                    </CardFooter>
                </Card>
                <div className="flex grow flex-col">
                    {SLOTS.map((name, index) => (
                        <Pointer
                            key={name}
                            name={name}
                            className={["h-16", "h-32", "h-12"][index]!}
                        />
                    ))}
                </div>
            </div>
        </Tile>
    ),
    aspectRatios: () => (
        <Split ratio="1:1:1">
            {RATIOS.map(({ name, ratio, number }) => (
                <Tile key={name} className="justify-between gap-2 p-2">
                    <div className="flex grow items-center">
                        <AspectRatio ratio={ratio} className="rounded-md">
                            <Picture number={number} className="h-full" />
                        </AspectRatio>
                    </div>
                    <p className="text-center font-mono text-xs">{name}</p>
                </Tile>
            ))}
        </Split>
    ),
    layerOrder: () => (
        <Tile look="primary">
            <p className="text-lg leading-6 font-semibold">Layer order</p>
            <div className="relative h-52">
                {LAYERS.toReversed().map(({ name, z, look, at }) => (
                    <div key={name} className={cn("absolute inset-x-0", at)}>
                        <div className={cn(name === "Toast" && MOVES.float)}>
                            <span
                                className={cn(
                                    "absolute top-2 left-6 h-16 w-28 scale-y-75 -skew-x-12 rounded-lg border border-card shadow-lg",
                                    look,
                                )}
                            />
                        </div>
                        <p className="absolute top-6 right-0 flex w-24 justify-between text-xs">
                            <span className="font-semibold">{name}</span>
                            <span className="font-mono">{z}</span>
                        </p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    heroLayouts: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="border-0 bg-tone-7-accent dark:border dark:bg-card">
                    <div className="flex gap-1">
                        {HEROES.map((name, index) => (
                            <Button
                                key={name}
                                size="sm"
                                variant={index === step ? "primary" : "ghost"}
                                className="grow"
                            >
                                {name}
                            </Button>
                        ))}
                    </div>
                    <div className="overflow-hidden rounded-lg border bg-card dark:bg-background">
                        <p className="border-b p-2 font-mono text-xs text-muted-foreground">
                            site / home
                        </p>
                        <div className="relative h-44">
                            <div
                                className={cn(
                                    "absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 transition-opacity duration-500",
                                    step !== 0 && "opacity-0",
                                )}
                            >
                                <p className="text-lg leading-6 font-semibold">
                                    Build it once
                                </p>
                                <Line className="w-40" />
                                <Line className="w-28" />
                                <Button size="sm">
                                    Start <ArrowRightIcon />
                                </Button>
                            </div>
                            <div
                                className={cn(
                                    "absolute inset-0 grid grid-cols-2 items-center gap-3 p-3 transition-opacity duration-500",
                                    step !== 1 && "opacity-0",
                                )}
                            >
                                <div className="space-y-2">
                                    <p className="text-lg leading-6 font-semibold">
                                        Build it once
                                    </p>
                                    <Line className="w-full" />
                                    <Line className="w-2/3" />
                                    <Button size="sm">Start</Button>
                                </div>
                                <Picture
                                    number={85}
                                    className="h-32 rounded-lg"
                                />
                            </div>
                            <div
                                className={cn(
                                    "absolute inset-0 transition-opacity duration-500",
                                    step !== 2 && "opacity-0",
                                )}
                            >
                                <Picture number={1} className="h-full" />
                                <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-dark to-transparent p-3 text-light">
                                    <p className="text-lg leading-6 font-semibold">
                                        Build it once
                                    </p>
                                    <Button size="sm" className="self-start">
                                        Start <ArrowRightIcon />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
