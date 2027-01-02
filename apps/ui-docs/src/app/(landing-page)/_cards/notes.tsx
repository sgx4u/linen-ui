import {
    BookmarkIcon,
    HashIcon,
    Heading1Icon,
    ImageIcon,
    ListChecksIcon,
    PaperclipIcon,
    PinIcon,
    PlusIcon,
    SearchIcon,
    TableIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Progress } from "@/components/ui/progress";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const STICKIES = {
    yellow: "bg-tone-6-accent text-tone-6-dark dark:bg-muted-accent",
    pink: "bg-tone-9-accent text-tone-9-dark dark:bg-muted-accent",
    cyan: "bg-tone-1-accent text-tone-1-dark dark:bg-muted-accent",
};

const CHECKS = [
    "Read every page",
    "Try the dark theme",
    "Test on a phone",
    "Write the notes",
];

const SKETCH = [
    "M16 14h224v26H16z",
    "M26 27h40M176 27h16M200 27h16",
    "M16 50h62v94H16z",
    "M26 64h40M26 78h32M26 92h38",
    "M90 50h150v54H90zM90 104l52-36 34 24 24-16 40 28",
    "M90 114h70v30H90zM170 114h70v30h-70z",
];

const TAGS = [
    {
        name: "layout",
        count: 14,
        look: "bg-tone-2 text-light dark:bg-tone-2-accent dark:text-tone-2-dark text-lg",
    },
    {
        name: "color",
        count: 9,
        look: "bg-tone-9 text-light dark:bg-tone-9-accent dark:text-tone-9-dark",
    },
    {
        name: "forms",
        count: 12,
        look: "bg-tone-4 text-light dark:bg-tone-4-accent dark:text-tone-4-dark text-base",
    },
    {
        name: "motion",
        count: 5,
        look: "bg-tone-7 text-light dark:bg-tone-7-accent dark:text-tone-7-dark text-xs",
    },
    {
        name: "type",
        count: 7,
        look: "bg-tone-10 text-light dark:bg-tone-10-accent dark:text-tone-10-dark",
    },
    {
        name: "icons",
        count: 3,
        look: "bg-tone-3 text-light dark:bg-tone-3-accent dark:text-tone-3-dark text-xs",
    },
    {
        name: "access",
        count: 8,
        look: "bg-tone-8 text-light dark:bg-tone-8-accent dark:text-tone-8-dark",
    },
];

const OUTLINE = [
    { number: "1", name: "Start", indent: "" },
    { number: "1.1", name: "Install", indent: "ps-6" },
    { number: "1.2", name: "First page", indent: "ps-6" },
    { number: "2", name: "Themes", indent: "" },
    { number: "2.1", name: "Colors", indent: "ps-6" },
    { number: "2.2", name: "Corners", indent: "ps-6" },
    { number: "3", name: "Publish", indent: "" },
];

const MARKS = [
    { text: "A good part does one thing.", color: "bg-tone-6-accent" },
    { text: "It has a clear name.", color: "bg-tone-4-accent" },
    { text: "It works with a keyboard.", color: "bg-tone-1-accent" },
];

const CARDS = [
    { title: "Spacing", text: "Only one answer for each case." },
    { title: "Colors", text: "Every variable has one job." },
    { title: "Names", text: "Say what the part does." },
];

const BLOCKS = [
    { name: "Heading", icon: Heading1Icon, keys: "H" },
    { name: "Checklist", icon: ListChecksIcon, keys: "C" },
    { name: "Table", icon: TableIcon, keys: "T" },
    { name: "Picture", icon: ImageIcon, keys: "P" },
];

const REMARKS = [
    {
        name: "Theme Designer",
        short: "TD",
        text: "Say which color.",
        mark: "bg-tone-6-accent text-tone-6-dark",
    },
    {
        name: "Docs Writer",
        short: "DW",
        text: "Add an example.",
        mark: "bg-tone-1-accent text-tone-1-dark",
    },
];

/** Renders a saved article as a small box with its photo on top. */
function Saved({
    title,
    time,
    picture,
}: {
    title: string;
    time: string;
    picture: number;
}) {
    return (
        <Tile className="gap-2 p-2">
            <Picture number={picture} className="h-14 rounded-lg" />
            <div className="px-1">
                <p className="leading-5 font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{time}</p>
            </div>
        </Tile>
    );
}

const TASKS = [
    { text: "Send the new menu to print", who: "Maya, Mon" },
    { text: "Call the flower supplier", who: "Sam, Tue" },
    { text: "Book the photo day", who: "Nora, Fri" },
];

/*** Cards about notes. */
export const cards = {
    stickyNotes: () => (
        <Split>
            <Tile
                className={cn(
                    "-rotate-2 justify-between border-0",
                    STICKIES.yellow,
                )}
            >
                <PinIcon className={`size-5 ${MOVES.sway}`} />
                <p className="font-serif text-lg leading-6 italic">
                    Water the fern before the review.
                </p>
                <p className="text-xs">Docs Writer</p>
            </Tile>
            <Pile>
                <Tile className={cn("rotate-2 border-0 p-3", STICKIES.pink)}>
                    <p className="font-serif text-lg leading-6 italic">
                        Rounder corners?
                    </p>
                </Tile>
                <Tile className={cn("-rotate-1 border-0 p-3", STICKIES.cyan)}>
                    <p className="font-serif italic">
                        Ask about the new icons on Friday.
                    </p>
                </Tile>
            </Pile>
        </Split>
    ),
    handwrittenList: () => (
        <Steps count={5} start={3} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <p className="text-lg leading-6 font-semibold">
                        Before we publish
                    </p>
                    {CHECKS.map((name, index) => (
                        <p
                            key={name}
                            className="flex items-center gap-2 border-b border-dashed pb-2"
                        >
                            <svg viewBox="0 0 24 24" className="size-6">
                                <path
                                    d="M4 5q8-2 15 0q2 8 0 15q-8 1-15-1q-1-7 0-14Z"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                />
                                <path
                                    d="M7 12l4 5q3-8 11-14"
                                    fill="none"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    className={cn(
                                        "stroke-tone-4 transition-opacity duration-300",
                                        index >= step && "opacity-0",
                                    )}
                                />
                            </svg>
                            <span
                                className={cn(
                                    "font-serif italic transition-colors duration-300",
                                    index < step &&
                                        "text-muted-foreground line-through",
                                )}
                            >
                                {name}
                            </span>
                        </p>
                    ))}
                    <Progress
                        aria-label="Done"
                        value={step}
                        max={4}
                        variant="success"
                        size="sm"
                    />
                </Tile>
            )}
        </Steps>
    ),
    moodboard: () => (
        <Tile className="h-80 border-0 bg-tone-7-accent p-3 text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
            <p className="flex items-center gap-1.5 font-semibold">
                <PaperclipIcon className="size-4" /> Moodboard
            </p>
            <div className="relative grow">
                <div className="absolute top-2 left-0 w-40 -rotate-6 rounded-sm border bg-card p-2 text-foreground shadow-lg dark:bg-muted-accent">
                    <Picture number={137} className="h-28" />
                    <p className="pt-1 text-center font-serif italic">
                        Soft white
                    </p>
                    <span className="absolute -top-1.5 left-1/2 size-4 rounded-full bg-tone-8 shadow-md" />
                </div>
                <div className="absolute top-16 right-0 w-36 rotate-6 rounded-sm border bg-card p-2 text-foreground shadow-lg dark:bg-muted-accent">
                    <Picture number={19} className="h-32" />
                    <p className="pt-1 text-center font-serif italic">
                        Deep night
                    </p>
                    <span className="absolute -top-1.5 left-1/2 size-4 rounded-full bg-tone-2 shadow-md" />
                </div>
                <p
                    className={`absolute bottom-0 left-2 -rotate-3 rounded-sm bg-tone-6 px-3 py-1.5 font-serif text-dark italic ${MOVES.float}`}
                >
                    Use both!
                </p>
            </div>
        </Tile>
    ),
    pageSketch: () => (
        <Steps count={SKETCH.length} start={SKETCH.length - 1} every={1}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="flex items-center justify-between">
                        <TileTitle title="Home page sketch" />
                        <Badge variant="warn-light">Draft</Badge>
                    </div>
                    <div className="rounded-lg bg-secondary-accent bg-[radial-gradient(var(--color-muted)_1px,transparent_1px)] bg-size-[12px_12px] dark:bg-muted-accent">
                        <svg
                            viewBox="0 0 256 158"
                            className="w-full"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            {SKETCH.map((path, index) => (
                                <path
                                    key={path}
                                    d={path}
                                    className={cn(
                                        "transition-opacity duration-300",
                                        index > step && "opacity-15",
                                    )}
                                />
                            ))}
                        </svg>
                    </div>
                    <p className="font-serif text-muted-foreground italic">
                        Big picture first, then three short lines.
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    noteTags: () => (
        <Tile look="primary" className="gap-2 p-3">
            <p className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1">
                    <HashIcon className="size-4" /> Tags
                </span>
                <span className="text-xs font-normal">58 notes</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
                {TAGS.map(({ name, count, look }) => (
                    <span
                        key={name}
                        className={cn("rounded-full px-2 py-0.5", look)}
                    >
                        {name} <span className="text-xs">{count}</span>
                    </span>
                ))}
            </div>
        </Tile>
    ),
    guideOutline: () => (
        <Steps count={OUTLINE.length} start={2} every={2}>
            {(step) => (
                <Tile className="gap-1">
                    <TileTitle title="Guide outline" text="Three chapters" />
                    <div className="pt-1">
                        {OUTLINE.map(({ number, name, indent }, index) => (
                            <div key={number} className={cn("flex", indent)}>
                                <p
                                    className={cn(
                                        "flex grow gap-2 border-s-2 px-2 py-0.5 transition-colors duration-300",
                                        index === step
                                            ? "border-s-tone-10 bg-tone-10-accent text-tone-10-dark"
                                            : "",
                                        indent === "" && "font-semibold",
                                    )}
                                >
                                    <span className="w-6 text-muted-foreground tabular-nums">
                                        {number}
                                    </span>
                                    {name}
                                </p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    savedArticles: () => (
        <div className="flex flex-col gap-4">
            <Tile className="gap-0 p-0">
                <div className="relative">
                    <Picture number={130} isMoving className="h-20" />
                    <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-card">
                        <BookmarkIcon className="size-4 fill-foreground" />
                    </span>
                </div>
                <div className="space-y-2 p-3">
                    <p className="text-lg leading-6 font-semibold">
                        Winter walks for beginners
                    </p>
                    <Progress value={60} size="sm" label="Read so far" />
                    <p className="text-xs text-muted-foreground">
                        3 min left to read
                    </p>
                </div>
            </Tile>
            <Split>
                <Saved
                    title="Keep flowers fresh"
                    time="4 min read"
                    picture={36}
                />
                <Saved
                    title="Read more this year"
                    time="6 min read"
                    picture={90}
                />
            </Split>
        </div>
    ),
    gardenQuote: () => (
        <Tile className="gap-0 p-0">
            <Picture number={91} isMoving className="h-36" />
            <div className="space-y-2 p-4">
                <p className="font-serif text-2xl leading-8 italic">
                    Small parts, made with care, build a whole forest.
                </p>
                <svg
                    viewBox="0 0 120 20"
                    className="h-5 w-32 text-tone-2-dark"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                >
                    <path d="M2 14c16-16 22 4 34-4s12 8 26 2s22-8 30 0s16 0 26-6" />
                </svg>
                <p className="text-xs text-muted-foreground">
                    Written by hand in the garden book
                </p>
            </div>
        </Tile>
    ),
    meetingNotes: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="border-0 bg-tone-6-accent text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Spring menu
                            </p>
                            <p className="text-xs dark:text-muted-foreground">
                                Thu, 31 December, 30 min
                            </p>
                        </div>
                        <div className="flex -space-x-2">
                            {["Maya", "Sam", "Nora"].map((name) => (
                                <Avatar
                                    key={name}
                                    size="sm"
                                    label={name}
                                    className="border-2 border-card"
                                >
                                    <AvatarFallback>
                                        {name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                    </div>
                    <div className="rounded-lg bg-card p-3 text-foreground dark:bg-background">
                        <p className="text-xs font-semibold text-muted-foreground">
                            Decided
                        </p>
                        <p>Start the new menu on 1 March.</p>
                        <p>Keep the soup, drop the risotto.</p>
                    </div>
                    <div className="space-y-2 rounded-lg bg-card p-3 text-foreground dark:bg-background">
                        <p className="text-xs font-semibold text-muted-foreground">
                            Next steps
                        </p>
                        {TASKS.map(({ text, who }, index) => (
                            <div key={text} className="flex gap-2">
                                <Checkbox
                                    label={text}
                                    checked={index <= step}
                                    onCheckedChange={() => undefined}
                                />
                                <p className="sr-only">{who}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    bookHighlights: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Tile className="gap-2">
                    <p className="text-xs text-muted-foreground">
                        Chapter 3, page 41
                    </p>
                    <div className="space-y-1.5 font-serif text-base leading-6">
                        {MARKS.map(({ text, color }, index) => (
                            <p key={text}>
                                <span
                                    className={cn(
                                        "rounded-sm transition-colors duration-300",
                                        index < step && color,
                                    )}
                                >
                                    {text}
                                </span>
                            </p>
                        ))}
                    </div>
                    <p className="ms-8 -rotate-2 border-s-2 border-s-tone-8 ps-2 font-serif text-tone-8-dark italic">
                        Use this in our rules!
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    indexCards: () => (
        <Steps count={CARDS.length}>
            {(step) => (
                <div className="relative pt-6">
                    <div className="absolute inset-x-6 top-0 h-12 rounded-xl border bg-tone-2-accent dark:bg-muted-accent" />
                    <div className="absolute inset-x-3 top-3 h-12 rounded-xl border bg-tone-9-accent dark:bg-muted-light" />
                    <Tile className="relative gap-1">
                        <p className="flex items-center justify-between text-xs text-muted-foreground">
                            Index card
                            <span className="tabular-nums">
                                {step + 1} of {CARDS.length}
                            </span>
                        </p>
                        <p className="border-b border-tone-8 pb-1 text-lg leading-6 font-semibold">
                            {CARDS[step]!.title}
                        </p>
                        <p className="font-serif italic">{CARDS[step]!.text}</p>
                    </Tile>
                </div>
            )}
        </Steps>
    ),
    slashMenu: () => (
        <Steps count={BLOCKS.length} start={1} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-2">
                    <p className="text-lg leading-6 font-semibold">
                        Release notes
                    </p>
                    <p>This version brings a calmer dark theme.</p>
                    <p className="flex items-center">
                        /
                        <span
                            className={`ms-0.5 h-5 w-0.5 bg-current ${MOVES.blink}`}
                        />
                    </p>
                    <div className="w-56 rounded-lg border bg-card p-1 text-foreground shadow-lg dark:bg-background">
                        <p className="px-2 py-1 text-xs text-muted-foreground">
                            Add a block
                        </p>
                        {BLOCKS.map(({ name, icon: Icon, keys }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-2 rounded-md p-1 transition-colors duration-300",
                                    index === step && "bg-muted-accent",
                                )}
                            >
                                <span className="flex size-8 items-center justify-center rounded-md border">
                                    <Icon className="size-4" />
                                </span>
                                <span className="flex-1">{name}</span>
                                <KeyboardShortcut keys={keys} size="sm" />
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    noteComments: () => (
        <Steps count={REMARKS.length} every={3}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile className="gap-2 p-3">
                        <Picture number={43} className="h-16 rounded-md" />
                        <p className="font-semibold">Color guide</p>
                        <p>
                            Each color has one job.{" "}
                            <span
                                className={cn(
                                    "rounded-sm transition-colors duration-300",
                                    step === 0 && REMARKS[0]!.mark,
                                )}
                            >
                                Accent marks a soft ground.
                            </span>{" "}
                            <span
                                className={cn(
                                    "rounded-sm transition-colors duration-300",
                                    step === 1 && REMARKS[1]!.mark,
                                )}
                            >
                                Dark is for words on it.
                            </span>
                        </p>
                    </Tile>
                    <Pile>
                        {REMARKS.map(({ name, short, text, mark }, index) => (
                            <Tile
                                key={name}
                                className={cn(
                                    "justify-center gap-2 p-3",
                                    index === step && mark,
                                    "dark:bg-card",
                                )}
                            >
                                <Avatar label={name} size="sm">
                                    <AvatarFallback>{short}</AvatarFallback>
                                </Avatar>
                                <p className="text-xs">{text}</p>
                            </Tile>
                        ))}
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    noteBoard: () => (
        <Tile look="secondary" className="p-2">
            <div className="flex items-center gap-2">
                <InputGroup className="bg-card text-foreground dark:bg-background">
                    <InputGroupAddon>
                        <SearchIcon />
                    </InputGroupAddon>
                    <InputGroupInput
                        aria-label="Search notes"
                        placeholder="Search notes"
                        readOnly
                    />
                </InputGroup>
                <Button size="icon" aria-label="New note">
                    <PlusIcon />
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-foreground">
                <div className="space-y-2 rounded-lg bg-card p-2 dark:bg-muted-accent">
                    <div className="flex items-center justify-between">
                        <Badge variant="danger-light">Urgent</Badge>
                        <PinIcon className="size-4" />
                    </div>
                    <p className="font-semibold">Fix focus ring</p>
                    <p className="text-xs text-muted-foreground">
                        It hides on dark cards.
                    </p>
                </div>
                <div className="space-y-2 rounded-lg bg-card p-2 dark:bg-muted-accent">
                    <Picture number={51} className="h-16 rounded-md" />
                    <Badge variant="success-light">Ideas</Badge>
                </div>
                <div className="space-y-2 rounded-lg bg-card p-2 dark:bg-muted-accent">
                    <Badge variant="warn-light">Review</Badge>
                    {["Spacing", "Type", "Color"].map((name, index) => (
                        <p key={name} className="flex items-center gap-2">
                            <Checkbox
                                aria-label={name}
                                size="sm"
                                checked={index < 2}
                                readOnly
                            />
                            {name}
                        </p>
                    ))}
                </div>
                <div className="space-y-2 rounded-lg bg-card p-2 dark:bg-muted-accent">
                    <Badge variant="secondary-light">Docs</Badge>
                    <p className="font-semibold">Install page</p>
                    <p className="text-xs text-muted-foreground">
                        Show one command first, then the theme.
                    </p>
                </div>
            </div>
        </Tile>
    ),
};
