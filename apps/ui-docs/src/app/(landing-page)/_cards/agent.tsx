import {
    ArrowUpIcon,
    BotIcon,
    CheckIcon,
    FilePenIcon,
    FileTextIcon,
    GitPullRequestIcon,
    HistoryIcon,
    MicIcon,
    MoonIcon,
    PaintbrushIcon,
    PaperclipIcon,
    PenLineIcon,
    SearchIcon,
    ShieldQuestionIcon,
    SparklesIcon,
    TestTubeIcon,
} from "lucide-react";

import { Agent, AgentPlan, AgentTool } from "@/components/ui/agent";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

import { cn } from "linen-ui";

import { MOVES, SoundBars, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const PLAN = ["Add the switch", "Save the choice", "Check every page"];

const CHANGED = [
    { name: "theme.css", add: 14, remove: 3 },
    { name: "switch.tsx", add: 22, remove: 0 },
    { name: "header.tsx", add: 4, remove: 1 },
];

const IDEAS = ["A pricing page", "A gallery", "A docs page"];

const OUTLINE = [
    { title: "Install", lines: ["w-full", "w-5/6"] },
    { title: "Add a button", lines: ["w-full", "w-2/3"] },
    { title: "Change colors", lines: ["w-11/12", "w-1/2"] },
];

const SOURCES = [
    { title: "Color tokens", page: "Docs / Colors" },
    { title: "Dark theme", page: "Docs / Themes" },
    { title: "Contrast", page: "Docs / Access" },
];

const TRACE = [
    {
        icon: SearchIcon,
        title: "Searched the docs",
        note: "6 pages",
        tone: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        icon: FileTextIcon,
        title: "Read theme.css",
        note: "82 lines",
        tone: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        icon: PenLineIcon,
        title: "Edited 3 files",
        note: "+40 and -4",
        tone: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        icon: TestTubeIcon,
        title: "Ran the tests",
        note: "24 passed",
        tone: "bg-tone-4-accent text-tone-4-dark",
    },
];

const HELPERS = [
    { name: "Reviewer", icon: SearchIcon, tone: "bg-tone-2-accent" },
    { name: "Writer", icon: PenLineIcon, tone: "bg-tone-6-accent" },
    { name: "Tester", icon: TestTubeIcon, tone: "bg-tone-4-accent" },
];

const ACTIONS = [
    { name: "Nora", initials: "NP", task: "Send the new price list" },
    { name: "Ivan", initials: "IV", task: "Book the photo studio" },
];

/*** Cards about a talk with an AI agent. */
export const cards = {
    agentPlan: () => (
        <Steps count={4} start={2}>
            {(step) => (
                <Tile className="gap-3">
                    <div className="flex items-center justify-between">
                        <TileTitle title="The plan" text="Three steps" />
                        <span className="flex size-10 items-center justify-center rounded-full bg-tone-10-accent text-tone-10-dark">
                            <MoonIcon className="size-5" />
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        {PLAN.map((name, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "h-2 rounded-full transition-colors duration-300",
                                    index < step ? "bg-success" : "bg-muted",
                                )}
                            />
                        ))}
                    </div>
                    <Agent>
                        <AgentPlan
                            title="Add dark mode"
                            items={PLAN.map((title, index) => ({
                                title,
                                status: index < step ? "done" : "pending",
                            }))}
                        />
                    </Agent>
                </Tile>
            )}
        </Steps>
    ),
    approvalRequest: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-start gap-3 bg-tone-6-accent p-4 text-tone-6-dark dark:bg-muted-accent dark:text-foreground">
                <ShieldQuestionIcon
                    className={`size-8 shrink-0 dark:text-tone-6-dark ${MOVES.sway}`}
                />
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Open a pull request?
                    </p>
                    <p>dark-mode into develop</p>
                </div>
            </div>
            <div className="space-y-1.5 p-4 pbe-3 font-mono text-xs">
                {CHANGED.map(({ name, add, remove }) => (
                    <p key={name} className="flex items-center gap-2">
                        <FilePenIcon className="size-3.5 text-muted-foreground" />
                        <span className="grow">{name}</span>
                        <span className="text-success-dark">+{add}</span>
                        <span className="w-6 text-end text-danger-dark">
                            -{remove}
                        </span>
                    </p>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-3 p-4 pbs-0">
                <Button variant="outline" size="sm">
                    Not yet
                </Button>
                <Button size="sm">
                    <GitPullRequestIcon /> Open it
                </Button>
            </div>
        </Tile>
    ),
    tripSuggestion: () => (
        <Steps count={2} start={1}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <p className="ms-auto w-fit rounded-xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
                        A weekend by the sea in March?
                    </p>
                    <div className="overflow-hidden rounded-xl rounded-bl-sm border">
                        <Picture number={117} className="h-28" />
                        <div
                            className={cn(
                                "space-y-2 p-3 transition-opacity duration-300",
                                step < 1 && "opacity-0",
                            )}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="font-semibold">
                                        Valencia, Spain
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Fri 12 to Sun 14 March
                                    </p>
                                </div>
                                <p className="text-end">
                                    <span className="block text-lg leading-6 font-semibold">
                                        $186
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        per person
                                    </span>
                                </p>
                            </div>
                            <p>Flight and two nights near the beach.</p>
                            <div className="flex gap-2">
                                <Button size="sm" className="flex-1">
                                    Book
                                </Button>
                                <Button size="sm" variant="outline">
                                    Change dates
                                </Button>
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    startPrompt: () => (
        <Tile className="relative h-80 justify-end gap-3 p-3">
            <Picture number={86} isMoving className="absolute inset-0 h-full" />
            <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent" />
            <div className="relative px-1 text-light">
                <SparklesIcon className={`size-6 ${MOVES.beat}`} />
                <p className="pbs-2 text-2xl leading-7 font-semibold">
                    What shall we build today?
                </p>
            </div>
            <div className="relative flex flex-wrap gap-1.5">
                {IDEAS.map((idea) => (
                    <span
                        key={idea}
                        className="rounded-full bg-overlay px-3 py-1 text-xs text-light"
                    >
                        {idea}
                    </span>
                ))}
            </div>
            <div className="relative rounded-xl border bg-card p-3 text-foreground">
                <p className="text-muted-foreground">
                    Ask about a part
                    <span
                        className={`ms-0.5 inline-block h-4 w-0.5 bg-foreground align-middle ${MOVES.blink}`}
                    />
                </p>
                <div className="flex items-center gap-3 pbs-3">
                    <PaperclipIcon className="size-4 text-muted-foreground" />
                    <MicIcon className="size-4 text-muted-foreground" />
                    <span className="ms-auto flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <ArrowUpIcon className="size-4" />
                    </span>
                </div>
            </div>
        </Tile>
    ),
    generatedCover: () => (
        <Tile className="p-2">
            <div className="relative">
                <Picture number={22} isMoving className="h-40 rounded-md" />
                <span className="absolute inset-s-2 inset-be-2 rounded-full bg-overlay px-3 py-1 text-xs text-light">
                    New cover for the Colors page
                </span>
            </div>
            <Agent className="px-1 pbe-1">
                <AgentTool icon={<FileTextIcon />} title="Read the docs page" />
                <AgentTool icon={<PaintbrushIcon />} title="Drew a cover" />
                <AgentTool
                    icon={<FilePenIcon />}
                    title="Added it"
                    description="+4"
                />
            </Agent>
        </Tile>
    ),
    writingProgress: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Split ratio="1:2">
                    <Pile>
                        <Tile
                            look="secondary"
                            className="items-center justify-center p-3"
                        >
                            <PenLineIcon
                                className={`size-8 ${MOVES.float} dark:text-secondary-dark`}
                            />
                        </Tile>
                        <Tile className="items-center justify-center gap-0 p-3">
                            <p className="text-2xl font-semibold tabular-nums">
                                {[120, 260, 410, 520][step]}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                words
                            </p>
                        </Tile>
                    </Pile>
                    <Tile className="gap-2">
                        <p className="font-semibold">Writing the guide</p>
                        {OUTLINE.map(({ title, lines }, index) => (
                            <div key={title} className="space-y-1">
                                <p
                                    className={cn(
                                        "text-xs font-medium transition-colors duration-300",
                                        index <= step
                                            ? "text-foreground"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {title}
                                </p>
                                {lines.map((width) => (
                                    <div
                                        key={width}
                                        className={cn(
                                            "h-1.5 overflow-hidden rounded-full bg-muted-accent",
                                            width,
                                        )}
                                    >
                                        <div
                                            className="h-full origin-left rounded-full bg-muted transition-transform duration-700"
                                            style={{
                                                scale:
                                                    index <= step
                                                        ? "1 1"
                                                        : "0 1",
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>
                        ))}
                        <Progress
                            value={[25, 50, 75, 100][step]!}
                            label="The guide"
                            variant="secondary"
                            size="sm"
                        />
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    typeOrSpeak: () => (
        <Split ratio="3:2">
            <Tile look="soft" className="gap-2 p-3">
                <p className="flex items-center gap-1.5 font-semibold">
                    <SparklesIcon
                        className={`size-4 text-secondary-dark ${MOVES.beat}`}
                    />
                    Type it
                </p>
                <p className="rounded-lg rounded-es-none border bg-card px-3 py-2 text-xs dark:bg-muted-accent">
                    Make this page shorter
                </p>
                <div className="flex gap-1">
                    <span className="h-1.5 w-2/5 rounded-full bg-muted" />
                    <span className="h-1.5 w-1/4 rounded-full bg-muted" />
                </div>
            </Tile>
            <Tile
                look="primary"
                className="items-center justify-center gap-2 p-3"
            >
                <span className="flex size-12 items-center justify-center rounded-full bg-primary-foreground text-primary dark:bg-primary dark:text-primary-foreground">
                    <MicIcon className="size-5" />
                </span>
                <SoundBars />
                <span className="font-semibold">Say it</span>
            </Tile>
        </Split>
    ),
    meetingSummary: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="border-0 bg-tone-10-accent dark:border dark:bg-card">
                    <div className="text-tone-10-dark dark:text-foreground">
                        <p className="text-lg leading-6 font-semibold">
                            Spring launch check-in
                        </p>
                        <p className="text-xs">Today, 10:00, 28 minutes</p>
                    </div>
                    <ul className="list-disc space-y-1 ps-4">
                        <li>Launch moves to Monday 15 March</li>
                        <li>New photos are needed for the shop</li>
                    </ul>
                    <div className="space-y-2 rounded-lg bg-card p-3 dark:bg-background">
                        <p className="text-xs font-semibold text-muted-foreground">
                            Action items
                        </p>
                        {ACTIONS.map(({ name, initials, task }, index) => (
                            <div key={name} className="flex items-center gap-2">
                                <Checkbox
                                    aria-label={task}
                                    checked={index < step}
                                    readOnly
                                />
                                <p className="flex-1 text-xs">
                                    <span className="block font-semibold">
                                        {task}
                                    </span>
                                    {name}
                                </p>
                                <Avatar size="sm" label={name}>
                                    <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    citedSources: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-3">
                    <p>
                        The dark theme swaps the color tokens
                        {SOURCES.map(({ title }, index) => (
                            <span
                                key={title}
                                className={cn(
                                    "ms-1 inline-flex size-5 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-300",
                                    index === step
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-foreground",
                                )}
                            >
                                {index + 1}
                            </span>
                        ))}
                    </p>
                    <div className="space-y-2">
                        {SOURCES.map(({ title, page }, index) => (
                            <div
                                key={title}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg border p-2 transition-colors duration-300",
                                    index === step && "bg-muted-accent",
                                )}
                            >
                                <span className="flex h-12 w-9 shrink-0 flex-col gap-1 rounded-sm border bg-card p-1">
                                    <span className="h-1.5 rounded-full bg-primary" />
                                    <span className="h-1 rounded-full bg-muted" />
                                    <span className="h-1 w-2/3 rounded-full bg-muted" />
                                    <span className="h-1 rounded-full bg-muted" />
                                </span>
                                <span className="grow">
                                    <span className="block font-semibold">
                                        {title}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {page}
                                    </span>
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {index + 1}
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    reviewChange: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile look="primary" className="gap-3">
                    <p className="flex items-center justify-between">
                        <span className="font-semibold">Keep this change?</span>
                        <span className="font-mono text-xs">card.tsx</span>
                    </p>
                    <div className="overflow-hidden rounded-lg bg-card font-mono text-xs text-foreground dark:bg-muted-accent">
                        <p className="p-2">{"<Card"}</p>
                        <p className="bg-danger-accent px-2 py-1 text-danger-dark">
                            - radius=&quot;sm&quot;
                        </p>
                        <p className="bg-success-accent px-2 py-1 text-success-dark">
                            + radius=&quot;xl&quot;
                        </p>
                        <p className="p-2">{"/>"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <span
                            className={cn(
                                "rounded-md border border-primary-foreground py-1.5 text-center transition-opacity duration-300 dark:border-border",
                                step === 1 && "opacity-40",
                            )}
                        >
                            Undo
                        </span>
                        <span className="flex items-center justify-center gap-1.5 rounded-md bg-primary-foreground py-1.5 font-semibold text-primary dark:bg-primary dark:text-primary-foreground">
                            <CheckIcon
                                className={cn(
                                    "size-4 transition-transform duration-300",
                                    step === 1 && "scale-150",
                                )}
                            />
                            Keep
                        </span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    toolsUsed: () => (
        <Steps count={5} start={4} every={2}>
            {(step) => (
                <Tile className="gap-0">
                    <div className="flex items-center justify-between pbe-3">
                        <TileTitle title="Tools used" />
                        <span className="text-xs text-muted-foreground">
                            38 s
                        </span>
                    </div>
                    {TRACE.map(({ icon: Icon, title, note, tone }, index) => (
                        <div key={title} className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <span
                                    className={cn(
                                        "flex size-9 shrink-0 items-center justify-center rounded-full transition-opacity duration-300",
                                        tone,
                                        index >= step && "opacity-30",
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                                {index < TRACE.length - 1 && (
                                    <span className="h-4 w-0.5 bg-muted" />
                                )}
                            </div>
                            <div
                                className={cn(
                                    "grow transition-opacity duration-300",
                                    index >= step && "opacity-30",
                                )}
                            >
                                <p className="font-medium">{title}</p>
                                <p className="text-xs text-muted-foreground">
                                    {note}
                                </p>
                            </div>
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    imageGeneration: () => (
        <Steps count={3} start={2}>
            {(step) => (
                <Tile className="p-3">
                    <p className="rounded-lg bg-muted-accent px-3 py-2 text-xs">
                        A soft cover with round shapes, pale blue
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                        {[88, 77].map((number, index) => (
                            <div
                                key={number}
                                className={cn(
                                    "rounded-lg border-2 p-0.5 transition-colors duration-300",
                                    index === step % 2
                                        ? "border-primary"
                                        : "border-transparent",
                                )}
                            >
                                <Picture
                                    number={number}
                                    className="h-24 rounded-md"
                                />
                            </div>
                        ))}
                        {["from-tone-1-accent", "from-tone-10-accent"].map(
                            (from, index) => (
                                <div
                                    key={from}
                                    className={cn(
                                        "flex h-24 items-center justify-center rounded-lg bg-linear-to-br to-muted-accent",
                                        from,
                                    )}
                                >
                                    <SparklesIcon
                                        className={cn(
                                            "size-6 text-muted-foreground",
                                            index === 0 && MOVES.beat,
                                        )}
                                    />
                                </div>
                            ),
                        )}
                    </div>
                    <Progress
                        value={[40, 55, 70][step]!}
                        label="Drawing"
                        size="sm"
                        fill="gradient"
                    />
                    <p className="flex justify-between text-xs text-muted-foreground">
                        <span>Drawing two more</span>
                        <span>2 of 4</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    agentTeam: () => (
        <Steps count={3}>
            {(step) => (
                <Tile
                    look="secondary"
                    className="items-center gap-0 text-center"
                >
                    <span className="flex items-center gap-2 rounded-full bg-card px-4 py-2 font-semibold text-foreground dark:bg-muted-accent">
                        <BotIcon className="size-4" /> Lead agent
                    </span>
                    <svg
                        viewBox="0 0 256 40"
                        className="h-10 w-full"
                        fill="none"
                    >
                        <path
                            d="M128 0V20M40 40V20H216V40M128 20V40"
                            stroke="currentColor"
                            strokeWidth="2"
                        />
                    </svg>
                    <div className="grid w-full grid-cols-3 gap-2">
                        {HELPERS.map(({ name, icon: Icon, tone }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex flex-col items-center gap-1.5 rounded-lg bg-card p-2 text-foreground transition-transform duration-500 dark:bg-muted-accent",
                                    index === step && "-translate-y-1",
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex size-10 items-center justify-center rounded-full",
                                        tone,
                                    )}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <span className="text-xs">{name}</span>
                            </div>
                        ))}
                    </div>
                    <p className="pbs-3 text-xs">Three helpers at work</p>
                </Tile>
            )}
        </Steps>
    ),
    checkpoint: () => (
        <Split ratio="2:1">
            <Tile className="gap-2 p-3">
                <p className="font-semibold">Checkpoint 3</p>
                <div className="flex items-center">
                    {[0, 1, 2, 3].map((index) => (
                        <div
                            key={index}
                            className="flex grow items-center last:grow-0"
                        >
                            <span
                                className={cn(
                                    "size-3 shrink-0 rounded-full",
                                    index === 2
                                        ? `bg-primary ring-4 ring-primary-accent ${MOVES.beat}`
                                        : "bg-muted",
                                )}
                            />
                            {index < 3 && (
                                <span className="h-0.5 grow bg-muted" />
                            )}
                        </div>
                    ))}
                </div>
                <p className="text-xs text-muted-foreground">
                    Before dark mode
                </p>
            </Tile>
            <Tile
                look="primary"
                className="items-center justify-center gap-1 p-3"
            >
                <HistoryIcon className="size-6" />
                <span className="text-xs">Restore</span>
            </Tile>
        </Split>
    ),
};
