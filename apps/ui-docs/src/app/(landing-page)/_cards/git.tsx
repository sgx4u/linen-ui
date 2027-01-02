import {
    ArchiveIcon,
    ArrowRightIcon,
    CheckIcon,
    GitMergeIcon,
    GitPullRequestIcon,
    LockIcon,
    ShieldCheckIcon,
    TagIcon,
} from "lucide-react";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import {
    Picture,
    PictureSizes,
    Pile,
    Split,
    Tile,
    TileTitle,
} from "../_components/Tile";

const LOG = [
    { text: "Add card picture", sha: "a81f2c", x: 16, color: "fill-tone-2" },
    { text: "Merge dark mode", sha: "7d04be", x: 16, color: "fill-tone-2" },
    { text: "Fix focus ring", sha: "c3e9a1", x: 40, color: "fill-tone-10" },
    { text: "Try new colors", sha: "5b7716", x: 64, color: "fill-tone-7" },
    { text: "Add theme toggle", sha: "f29d04", x: 40, color: "fill-tone-10" },
    { text: "Start the gallery", sha: "0c6ab8", x: 16, color: "fill-tone-2" },
];

const TAGS = [
    {
        name: "v1.2.0",
        note: "Tour and trace",
        color: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        name: "v1.1.0",
        note: "New charts",
        color: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "v1.0.0",
        note: "First release",
        color: "bg-tone-3-accent text-tone-3-dark",
    },
];

const NOTES = [
    { kind: "New", text: "Gallery with a lightbox", variant: "success-light" },
    { kind: "Fix", text: "Focus stays in dialogs", variant: "warn-light" },
    { kind: "Docs", text: "A page for every part", variant: "secondary-light" },
] as const;

const CHANGED = [
    {
        letter: "M",
        name: "button.tsx",
        add: 5,
        color: "bg-tone-6-accent text-tone-6-dark",
    },
    {
        letter: "A",
        name: "gallery.tsx",
        add: 5,
        color: "bg-tone-4-accent text-tone-4-dark",
    },
    {
        letter: "D",
        name: "old-theme.css",
        add: 0,
        color: "bg-tone-8-accent text-tone-8-dark",
    },
    {
        letter: "R",
        name: "menu.test.tsx",
        add: 2,
        color: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        letter: "M",
        name: "README.md",
        add: 4,
        color: "bg-tone-6-accent text-tone-6-dark",
    },
];

const LEVELS = [
    "bg-muted",
    "bg-tone-4-accent",
    "bg-tone-4-light",
    "bg-tone-4",
    "bg-tone-4-dark",
];

const DAYS = [
    { day: "M", height: "h-8" },
    { day: "T", height: "h-16" },
    { day: "W", height: "h-12" },
    { day: "T", height: "h-24" },
    { day: "F", height: "h-20" },
    { day: "S", height: "h-4" },
    { day: "S", height: "h-6" },
];

const RULES = ["Pull request only", "Checks must pass", "No force push"];

const STASHES = [
    {
        name: "wip: menu icons",
        box: "mx-6 bg-tone-10-accent text-tone-10-dark dark:bg-muted-accent",
    },
    {
        name: "wip: table sort",
        box: "mx-3 bg-tone-9-accent text-tone-9-dark dark:bg-muted-accent",
    },
];

/** Renders a person, named by a role, as a small round picture. */
function Person({ role, number }: { role: string; number: number }) {
    return (
        <Avatar label={role} size="sm">
            <PictureSizes number={number}>
                <AvatarImage
                    src={`/assets/images/nature/${number}.webp`}
                    alt=""
                />
            </PictureSizes>
        </Avatar>
    );
}

/*** Cards about git. */
export const cards = {
    commitGraph: () => (
        <Steps count={6} every={2}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="flex items-center justify-between px-1">
                        <span className="text-lg font-semibold">History</span>
                        <Badge variant="secondary-light">3 branches</Badge>
                    </div>
                    <div className="relative">
                        <svg
                            viewBox="0 0 80 240"
                            className="absolute top-0 left-0 h-60 w-20"
                            fill="none"
                            strokeWidth="3"
                        >
                            <path d="M16 20V220" className="stroke-tone-2" />
                            <path
                                d="M16 60C16 80 40 80 40 100V180C40 200 16 200 16 220"
                                className="stroke-tone-10"
                            />
                            <path
                                d="M40 100C40 120 64 120 64 140C64 160 40 160 40 180"
                                className="stroke-tone-7"
                            />
                            {LOG.map(({ sha, x, color }, index) => (
                                <circle
                                    key={sha}
                                    cx={x}
                                    cy={20 + index * 40}
                                    r="7"
                                    className={color}
                                />
                            ))}
                        </svg>
                        {LOG.map(({ text, sha }, index) => (
                            <div
                                key={sha}
                                className={cn(
                                    "grid h-10 grid-cols-[5rem_1fr] content-center rounded-lg transition-colors duration-300",
                                    index === step && "bg-secondary-accent",
                                )}
                            >
                                <span className="col-start-2 leading-4">
                                    {text}
                                </span>
                                <code className="col-start-2 font-mono text-xs leading-4 text-muted-foreground">
                                    {sha}
                                </code>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    pullRequest: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex flex-col gap-3 p-4">
                        <div className="flex items-center justify-between">
                            <Badge variant="success">
                                <GitPullRequestIcon className="size-3" /> Open
                            </Badge>
                            <span className="text-muted-foreground">#42</span>
                        </div>
                        <TileTitle title="Add a dark theme" />
                        <div className="flex items-center gap-2 font-mono text-xs">
                            <span className="rounded-md bg-tone-10-accent px-2 py-1 text-tone-10-dark">
                                dark-theme
                            </span>
                            <ArrowRightIcon className="size-4" />
                            <span className="rounded-md bg-tone-2-accent px-2 py-1 text-tone-2-dark">
                                develop
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="flex -space-x-2">
                                <Person role="Theme Designer" number={71} />
                                <Person role="Docs Writer" number={102} />
                            </span>
                            <span className="text-xs font-semibold">
                                <span className="text-success-dark">+128</span>{" "}
                                <span className="text-danger-dark">-36</span>
                            </span>
                        </div>
                        <span className="flex gap-1">
                            <span className="h-2 flex-4 rounded-full bg-success" />
                            <span className="h-2 flex-1 rounded-full bg-danger" />
                        </span>
                    </div>
                    <ul className="space-y-2 border-t bg-secondary-accent p-4 dark:bg-muted-accent">
                        {["Build", "Tests", "Review"].map((name, index) => (
                            <li key={name} className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        "flex size-5 items-center justify-center rounded-full transition-colors duration-300",
                                        index < step
                                            ? "bg-success text-success-foreground"
                                            : "border bg-card text-muted-foreground",
                                    )}
                                >
                                    <CheckIcon className="size-3" />
                                </span>
                                {name}
                            </li>
                        ))}
                    </ul>
                </Tile>
            )}
        </Steps>
    ),
    reviewComment: () => (
        <Tile className="border-0 bg-tone-1-accent text-tone-1-dark dark:border dark:bg-card dark:text-foreground">
            <div className="rounded-lg bg-card py-2 font-mono text-xs leading-6 text-foreground dark:bg-muted-accent">
                <p className="px-3">const label = name;</p>
                <p className="bg-tone-6-accent px-3 text-tone-6-dark">
                    const size = &quot;big&quot;;
                </p>
            </div>
            <div className="flex gap-2">
                <Person role="Page Builder" number={111} />
                <div className="flex-1 rounded-lg rounded-tl-none bg-card p-3 text-foreground shadow-lg dark:bg-muted-accent">
                    <p className="text-xs font-semibold">Page Builder</p>
                    <p>Can this be &quot;lg&quot;?</p>
                </div>
            </div>
            <p className="flex items-center gap-2">
                <span className="w-8" />
                <CheckIcon
                    className={cn("size-4 dark:text-success-dark", MOVES.beat)}
                />
                Fixed and approved
            </p>
        </Tile>
    ),
    mergedBranches: () => (
        <Steps count={2} start={1} every={3}>
            {(step) => (
                <Tile look="primary" className="items-center">
                    <svg viewBox="0 0 200 88" className="h-22 w-50" fill="none">
                        <path
                            d="M20 20H80C120 20 116 56 156 56H188M20 68H188"
                            stroke="currentColor"
                            strokeWidth="3"
                        />
                        <path
                            d="M20 20H80C120 20 116 68 156 68"
                            className={cn(
                                "stroke-tone-10 transition-opacity duration-500",
                                step === 0 && "opacity-0",
                            )}
                            strokeWidth="4"
                        />
                        {[20, 60].map((x) => (
                            <circle
                                key={x}
                                cx={x}
                                cy="20"
                                r="7"
                                className="fill-tone-10"
                            />
                        ))}
                        {[20, 70, 120].map((x) => (
                            <circle
                                key={x}
                                cx={x}
                                cy="68"
                                r="7"
                                className="fill-tone-1"
                            />
                        ))}
                        <circle
                            cx="168"
                            cy="68"
                            r="11"
                            className={cn(
                                "fill-tone-4 transition-opacity duration-500",
                                step === 0 && "opacity-0",
                            )}
                        />
                    </svg>
                    <span
                        className={cn(
                            "flex w-full items-center justify-center gap-2 rounded-lg py-2 font-semibold transition-colors duration-300",
                            step === 0
                                ? "bg-success text-success-foreground"
                                : "bg-secondary text-secondary-foreground",
                        )}
                    >
                        <GitMergeIcon className="size-4" />
                        {step === 0 ? "Merge branch" : "Merged"}
                    </span>
                </Tile>
            )}
        </Steps>
    ),
    versionTags: () => (
        <Tile>
            <div className="flex items-center justify-between">
                <TileTitle title="Tags" />
                <TagIcon className={cn("size-5", MOVES.sway)} />
            </div>
            <div className="flex flex-col gap-2">
                {TAGS.map(({ name, note, color }) => (
                    <div
                        key={name}
                        className={cn(
                            "relative flex h-12 items-center justify-between rounded-r-lg ps-8 pe-3 [clip-path:polygon(1.5rem_0,100%_0,100%_100%,1.5rem_100%,0_50%)]",
                            color,
                            "dark:bg-muted-accent",
                        )}
                    >
                        <span className="absolute left-4 size-2 rounded-full bg-card" />
                        <code className="font-mono font-semibold">{name}</code>
                        <span className="text-xs">{note}</span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    latestRelease: () => (
        <Tile className="gap-0 p-0">
            <div className="relative h-32">
                <Picture number={74} isMoving className="h-full" />
                <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-4 text-light">
                    <span className="text-xs">Latest release</span>
                    <span className="text-4xl font-semibold">v1.0.0</span>
                </div>
            </div>
            <ul className="space-y-3 p-4">
                {NOTES.map(({ kind, text, variant }) => (
                    <li key={kind} className="flex items-center gap-2">
                        <span className="w-16 whitespace-nowrap">
                            <Badge variant={variant}>{kind}</Badge>
                        </span>
                        {text}
                    </li>
                ))}
            </ul>
        </Tile>
    ),
    mergeConflict: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-2 border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                    <TileTitle title="1 conflict" />
                    <div className="overflow-hidden rounded-lg bg-card font-mono text-xs leading-6 text-foreground *:px-3 dark:bg-muted-accent">
                        <p>&lt;&lt;&lt;&lt;&lt;&lt;&lt; yours</p>
                        <p
                            className={cn(
                                "bg-tone-2-accent text-tone-2-dark transition-opacity duration-300",
                                step === 2 && "opacity-0",
                            )}
                        >
                            color: teal;
                        </p>
                        <p>=======</p>
                        <p
                            className={cn(
                                "bg-tone-10-accent text-tone-10-dark transition-opacity duration-300",
                                step === 1 && "opacity-0",
                            )}
                        >
                            color: grape;
                        </p>
                        <p>&gt;&gt;&gt;&gt;&gt;&gt;&gt; theirs</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center text-xs font-semibold">
                        {["Keep yours", "Keep theirs"].map((name, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "rounded-md py-1.5 transition-colors duration-300",
                                    step === index + 1
                                        ? "bg-tone-7-dark text-tone-7-accent"
                                        : "bg-card dark:bg-muted-accent",
                                )}
                            >
                                {name}
                            </span>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    commitCalendar: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Tile>
                    <p className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold">Commits</span>
                        <span className="text-muted-foreground">
                            this season
                        </span>
                    </p>
                    <div className="grid grid-flow-col grid-rows-7 gap-1">
                        {Array.from({ length: 112 }, (_, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "aspect-square rounded-xs transition-colors duration-300",
                                    index < (step + 1) * 28
                                        ? LEVELS[
                                              ((index * index + 3 * index) %
                                                  11) %
                                                  5
                                          ]
                                        : LEVELS[0],
                                )}
                            />
                        ))}
                    </div>
                    <p className="flex items-center justify-end gap-1 text-xs">
                        Less
                        {LEVELS.map((level) => (
                            <span
                                key={level}
                                className={cn("size-3 rounded-xs", level)}
                            />
                        ))}
                        More
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    changedFiles: () => (
        <Tile className="gap-2">
            <TileTitle title="5 changed files" text="Ready to commit" />
            <ul className="divide-y">
                {CHANGED.map(({ letter, name, add, color }) => (
                    <li key={name} className="flex h-9 items-center gap-2">
                        <span
                            className={cn(
                                "flex size-6 items-center justify-center rounded-md text-xs font-semibold",
                                color,
                            )}
                        >
                            {letter}
                        </span>
                        <code className="font-mono text-xs">{name}</code>
                        <span className="ms-auto flex gap-0.5">
                            {[0, 1, 2, 3, 4].map((index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "size-2 rounded-xs",
                                        index < add
                                            ? "bg-success"
                                            : "bg-danger",
                                    )}
                                />
                            ))}
                        </span>
                    </li>
                ))}
            </ul>
        </Tile>
    ),
    protectedBranch: () => (
        <Tile className="relative h-80 justify-end gap-2 border-0 p-3">
            <Picture
                number={102}
                isMoving
                className="absolute inset-0 h-full"
            />
            <div className="absolute inset-0 bg-overlay" />
            <div className="absolute inset-x-0 top-6 flex flex-col items-center gap-2 text-light">
                <ShieldCheckIcon className={cn("size-16", MOVES.float)} />
                <code className="font-mono text-lg font-semibold">develop</code>
                <span className="text-xs">Protected branch</span>
            </div>
            {RULES.map((rule) => (
                <p
                    key={rule}
                    className="relative flex items-center gap-2 rounded-lg bg-card p-3"
                >
                    <LockIcon className="size-4 text-tone-4-dark" />
                    {rule}
                </p>
            ))}
        </Tile>
    ),
    stashList: () => (
        <Tile className="gap-0 border-0 bg-secondary-accent dark:border dark:bg-card">
            {STASHES.map(({ name, box }) => (
                <div
                    key={name}
                    className={cn(
                        "-mb-2 h-10 rounded-t-lg border px-3 py-1 font-mono text-xs",
                        box,
                    )}
                >
                    {name}
                </div>
            ))}
            <div className="relative flex items-center gap-3 rounded-lg border bg-card p-3 shadow-lg dark:bg-muted-accent">
                <ArchiveIcon
                    className={cn("size-8 text-tone-10-dark", MOVES.float)}
                />
                <div>
                    <p className="font-semibold">3 stashes</p>
                    <p className="text-xs text-muted-foreground">
                        Pop the top one
                    </p>
                </div>
            </div>
        </Tile>
    ),
    weeklyCommits: () => (
        <Split ratio="3:2">
            <Tile className="justify-end gap-2 p-3">
                <span className="font-semibold">This week</span>
                <div className="flex items-end justify-between">
                    {DAYS.map(({ day, height }, index) => (
                        <span
                            key={index}
                            className="flex flex-col items-center gap-1 text-xs"
                        >
                            <span
                                className={cn(
                                    "w-4 rounded-sm bg-tone-2",
                                    height,
                                )}
                            />
                            {day}
                        </span>
                    ))}
                </div>
            </Tile>
            <Pile>
                <Tile className="justify-center gap-0 border-0 bg-tone-4-accent p-3 text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                    <span className="text-2xl font-semibold">24</span>
                    <span className="text-xs">commits</span>
                </Tile>
                <Tile look="primary" className="justify-center gap-0 p-3">
                    <span className="text-2xl font-semibold">6</span>
                    <span className="text-xs">merged</span>
                </Tile>
            </Pile>
        </Split>
    ),
    newCommit: () => (
        <Tile className="gap-2 p-3">
            <code className="flex items-center gap-2 rounded-md bg-primary px-3 py-2 font-mono text-xs text-primary-foreground dark:bg-muted-accent dark:text-foreground">
                <span className="text-success-light dark:text-success-dark">
                    $
                </span>
                git commit -m &quot;Add tree&quot;
                <span className={cn("h-4 w-1.5 bg-current", MOVES.blink)} />
            </code>
            <div className="flex items-center gap-2 text-xs">
                <span className="size-3 rounded-full bg-tone-4" />
                <span className="h-0.5 w-6 bg-tone-4" />
                <span className="size-3 rounded-full bg-tone-4" />
                <span className="h-0.5 w-6 bg-tone-4" />
                <span className="size-4 rounded-full border-4 border-tone-4" />
                <code className="ms-auto font-mono text-muted-foreground">
                    9e1c4d saved
                </code>
            </div>
        </Tile>
    ),
};
