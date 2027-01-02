import {
    CheckIcon,
    ChevronDownIcon,
    ChevronRightIcon,
    CopyIcon,
    DownloadIcon,
    LockIcon,
    SearchIcon,
    ThumbsDownIcon,
    ThumbsUpIcon,
} from "lucide-react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileTree } from "@/components/ui/file-tree";
import { Highlight } from "@/components/ui/highlight";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tab, TabList, Tabs } from "@/components/ui/tabs";
import {
    Timeline,
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
} from "@/components/ui/timeline";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const CODE = [
    ["<ButtonGroup", ""],
    ['  label="View">', ""],
    ['  <Button label="', 'Day" />'],
    ['  <Button label="', 'Week" />'],
    ["</ButtonGroup>", ""],
];

const SIGNATURE = [
    {
        code: "useTheme",
        note: "name",
        color: "bg-tone-1-accent text-tone-1-dark",
    },
    {
        code: "(mode?)",
        note: "input",
        color: "bg-tone-6-accent text-tone-6-dark",
    },
    {
        code: "Theme",
        note: "result",
        color: "bg-tone-4-accent text-tone-4-dark",
    },
];

const MANAGERS = [
    { name: "pnpm", run: "pnpm dlx" },
    { name: "npm", run: "npx" },
    { name: "bun", run: "bunx" },
];

const ADDED = [
    { path: "components/ui/dialog/dialog.tsx", status: "added" },
    { path: "components/ui/dialog/index.ts", status: "added" },
    { path: "app/globals.css", status: "modified" },
] as const;

const ENTRIES = [
    { label: "Added", variant: "success-light", text: "Stepper sizes" },
    { label: "Fixed", variant: "secondary-light", text: "Menu focus ring" },
    { label: "Changed", variant: "warn-light", text: "Badge radius" },
] as const;

const ANATOMY = [
    { name: "Label", note: "says what to type" },
    { name: "Field", note: "holds the value" },
    { name: "Hint", note: "helps before errors" },
];

const SEARCHES = ["date", "pick", "a date"];

const FOUND = [
    { name: "Date picker", text: "Pick a date from a calendar" },
    { name: "Calendar", text: "Choose one day or a range" },
    { name: "Date and time", text: "Pick a date with its hour" },
];

const SECTIONS = ["Overview", "Install", "Usage", "Props"];

const STATUSES = [
    { name: "Button", status: "Stable", variant: "success-light", done: 3 },
    { name: "Calendar", status: "Stable", variant: "success-light", done: 3 },
    { name: "Gallery", status: "Beta", variant: "warn-light", done: 2 },
    { name: "Tour", status: "New", variant: "secondary-light", done: 1 },
] as const;

const CHECKS = ["Code", "Tests", "Docs"];

const EXAMPLES = [
    { name: "Carousel", picture: 32 },
    { name: "Lightbox", picture: 80 },
];

/** Renders one line of code, with its quoted words colored. */
function Code({ start, end }: { start: string; end: string }) {
    return (
        <p className="truncate whitespace-pre">
            {start}
            <span className="text-tone-10-dark">{end}</span>
        </p>
    );
}

/** Renders the numbered pin that names a part in a drawing. */
function Pin({ number, isOn }: { number: number; isOn: boolean }) {
    return (
        <span
            className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors",
                isOn
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-muted-light text-foreground",
            )}
        >
            {number}
        </span>
    );
}

const QUESTIONS = ["Where is my order?", "When will I get my money back?"];

const PLANS = [
    { value: "monthly", name: "Monthly", price: "$6.00", text: "a month" },
    { value: "yearly", name: "Yearly", price: "$48.00", text: "$4.00 a month" },
];

/*** Cards about docs. */
export const cards = {
    componentPreview: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="p-4 pb-3">
                        <TileTitle
                            title="Button group"
                            text="Buttons joined in one row."
                        />
                    </div>
                    <Tabs
                        value={step === 0 ? "preview" : "code"}
                        variant="underline"
                        className="px-4"
                    >
                        <TabList label="Example">
                            <Tab value="preview">Preview</Tab>
                            <Tab value="code">Code</Tab>
                        </TabList>
                    </Tabs>
                    <div className="relative h-36 border-t">
                        <div
                            className={cn(
                                "absolute inset-0 grid place-items-center bg-secondary-accent transition-opacity duration-300 dark:bg-muted-accent",
                                step === 1 && "opacity-0",
                            )}
                        >
                            <div className="flex rounded-lg border bg-card p-1 shadow-lg">
                                <Button size="sm">Day</Button>
                                <Button size="sm" variant="ghost">
                                    Week
                                </Button>
                                <Button size="sm" variant="ghost">
                                    Month
                                </Button>
                            </div>
                        </div>
                        <div
                            className={cn(
                                "absolute inset-0 flex flex-col justify-center px-4 font-mono text-xs leading-6 transition-opacity duration-300",
                                step === 0 && "opacity-0",
                            )}
                        >
                            {CODE.map(([start, end], index) => (
                                <Code key={index} start={start!} end={end!} />
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    helpCenter: () => (
        <Tile className="gap-0 p-0">
            <div className="space-y-3 bg-secondary p-4 text-secondary-foreground dark:bg-muted-accent dark:text-foreground">
                <p className="text-lg leading-6 font-semibold">
                    How can we help, Sam?
                </p>
                <InputGroup className="bg-card text-foreground dark:bg-background">
                    <InputGroupAddon>
                        <SearchIcon className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                        readOnly
                        aria-label="Search help"
                        placeholder="Search orders, refunds"
                    />
                </InputGroup>
            </div>
            <div className="divide-y px-4">
                <div className="py-3">
                    <p className="flex items-center justify-between font-semibold">
                        How do I return an item?
                        <ChevronDownIcon className="size-4" />
                    </p>
                    <p className="pt-1 text-muted-foreground">
                        Open your order, pick the item and print the label. You
                        have 30 days.
                    </p>
                    <Button size="sm" variant="outline" className="mt-2">
                        Start a return
                    </Button>
                </div>
                {QUESTIONS.map((question) => (
                    <p
                        key={question}
                        className="flex items-center justify-between py-3 font-medium"
                    >
                        {question}
                        <ChevronRightIcon className="size-4 text-muted-foreground" />
                    </p>
                ))}
            </div>
        </Tile>
    ),
    apiReference: () => (
        <Tile look="primary">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Signature</p>
                <Badge variant="secondary">hook</Badge>
            </div>
            <div className="flex gap-1 font-mono">
                {SIGNATURE.map(({ code, note, color }) => (
                    <div
                        key={code}
                        className="flex grow flex-col items-center gap-1"
                    >
                        <span
                            className={cn(
                                "w-full rounded-md py-1.5 text-center font-semibold",
                                color,
                            )}
                        >
                            {code}
                        </span>
                        <span className="h-3 w-full rounded-b-md border border-t-0 border-primary-foreground dark:border-muted-dark" />
                        <span className="text-xs">{note}</span>
                    </div>
                ))}
            </div>
            <p className="rounded-lg bg-card p-3 font-mono text-xs text-foreground dark:bg-muted-accent">
                const theme = useTheme(
                <span className="text-tone-10-dark">&quot;dark&quot;</span>);
            </p>
        </Tile>
    ),
    installSteps: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-2">
                    <TileTitle title="Add a dialog" />
                    <ToggleGroup
                        label="Package manager"
                        value={[MANAGERS[step]!.name]}
                        size="sm"
                        className="w-full *:grow"
                    >
                        {MANAGERS.map(({ name }) => (
                            <ToggleGroupItem key={name} value={name}>
                                {name}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <div className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 font-mono text-xs text-primary-foreground dark:bg-muted-accent dark:text-foreground">
                        <p className="grow truncate">
                            {MANAGERS[step]!.run} linen-ui add dialog
                        </p>
                        <CopyIcon className="size-4 shrink-0" />
                    </div>
                    <div className="rounded-lg border p-2">
                        <FileTree label="Added files" files={ADDED} />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    codeSnippet: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="justify-center gap-2 border-0 bg-tone-3-accent p-3 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold">Use it</p>
                            <span
                                className={cn(
                                    "text-xs font-semibold transition-opacity",
                                    step !== 1 && "opacity-0",
                                )}
                            >
                                Copied
                            </span>
                        </div>
                        <div className="flex items-center gap-1 rounded-lg bg-card py-1 pr-1 pl-2 font-mono text-xs text-foreground dark:bg-muted-accent">
                            <span className="grow truncate">
                                &lt;Switch /&gt;
                            </span>
                            <Button
                                size="icon-sm"
                                variant={step === 1 ? "success" : "outline"}
                                aria-label="Copy"
                            >
                                {step === 1 ? <CheckIcon /> : <CopyIcon />}
                            </Button>
                        </div>
                    </Tile>
                    <Tile className="items-center justify-center gap-2 p-2">
                        <p className="font-semibold">Helpful?</p>
                        <div className="flex gap-1">
                            <Button
                                size="icon-sm"
                                variant={step === 2 ? "primary" : "outline"}
                                aria-label="Yes"
                            >
                                <ThumbsUpIcon />
                            </Button>
                            <Button
                                size="icon-sm"
                                variant="outline"
                                aria-label="No"
                            >
                                <ThumbsDownIcon />
                            </Button>
                        </div>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    changelog: () => (
        <Tile>
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Changelog</p>
                <Badge variant="outline">2.0</Badge>
            </div>
            <Timeline size="sm">
                <TimelineItem status="active">
                    <TimelineStep />
                    <TimelineConnector />
                    <TimelineContent>
                        <p className="font-semibold">Version 2.0</p>
                        <div className="mt-2 flex flex-col gap-2">
                            {ENTRIES.map(({ label, variant, text }) => (
                                <div
                                    key={label}
                                    className="flex items-center gap-2"
                                >
                                    <span className="flex w-20 shrink-0">
                                        <Badge size="sm" variant={variant}>
                                            {label}
                                        </Badge>
                                    </span>
                                    <span className="truncate">{text}</span>
                                </div>
                            ))}
                        </div>
                    </TimelineContent>
                </TimelineItem>
                <TimelineItem>
                    <TimelineStep />
                    <TimelineContent>
                        <p className="text-muted-foreground">Version 1.4</p>
                    </TimelineContent>
                </TimelineItem>
            </Timeline>
            <Alert status="warn" variant="tinted" role="note">
                <AlertContent>
                    <AlertTitle>Moving to 2.0</AlertTitle>
                    <AlertDescription>Use variant, not look.</AlertDescription>
                </AlertContent>
            </Alert>
        </Tile>
    ),
    fieldAnatomy: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile>
                    <TileTitle title="Anatomy" text="The parts of a Field" />
                    <div className="flex flex-col gap-2 rounded-lg border border-dashed bg-secondary-accent p-3 dark:bg-muted-accent">
                        {ANATOMY.map(({ name }, index) => (
                            <div key={name} className="flex items-center gap-2">
                                <div
                                    className={cn(
                                        "w-40 shrink-0 rounded-md border border-dashed border-secondary-accent p-1 transition-colors",
                                        index === step && "border-secondary",
                                    )}
                                >
                                    {index === 0 && (
                                        <p className="font-semibold">
                                            Page name
                                        </p>
                                    )}
                                    {index === 1 && (
                                        <Input
                                            size="sm"
                                            aria-label="Page name"
                                            defaultValue="Release notes"
                                            className="bg-card"
                                        />
                                    )}
                                    {index === 2 && (
                                        <p className="text-xs text-muted-foreground">
                                            Shown in the sidebar.
                                        </p>
                                    )}
                                </div>
                                <span className="h-0.5 grow bg-border" />
                                <Pin number={index + 1} isOn={index === step} />
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        {ANATOMY.map(({ name, note }, index) => (
                            <div key={name} className="flex items-center gap-2">
                                <Pin number={index + 1} isOn={index === step} />
                                <span className="font-semibold">{name}</span>
                                <span className="truncate text-muted-foreground">
                                    {note}
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    rentalContract: () => (
        <Tile className="gap-0 bg-muted-accent p-0">
            <div className="mx-4 mt-4 space-y-2 rounded-t-lg border border-b-0 bg-card p-4 text-xs">
                <p className="text-sm font-semibold">Rental contract</p>
                <p className="text-muted-foreground">
                    18 Garden Street, Porto. From 1 February 2027, for 12
                    months.
                </p>
                <p>
                    <span className="font-semibold">1. Rent.</span> $950 a
                    month, due on the first day.
                </p>
                <p>
                    <span className="font-semibold">2. Deposit.</span> $1,900,
                    paid back within 30 days.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                        <p className="h-8 border-b font-serif text-lg leading-8 whitespace-nowrap italic">
                            Ivan Costa
                        </p>
                        <p className="pt-1 text-success-dark">Signed 30 Dec</p>
                    </div>
                    <div>
                        <p className="flex h-8 items-end gap-1 border-b border-warn bg-warn-accent px-1 pb-1 font-medium text-warn-dark">
                            Sign here
                            <span
                                className={cn("h-4 w-0.5 bg-warn", MOVES.blink)}
                            />
                        </p>
                        <p className="pt-1 text-muted-foreground">Maya Reyes</p>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2 border-t bg-card p-3">
                <p className="flex-1 text-xs">
                    <span className="block font-semibold">1 of 2 signed</span>
                    <span className="text-muted-foreground">
                        Waiting for you
                    </span>
                </p>
                <Button size="icon-sm" variant="outline" aria-label="Download">
                    <DownloadIcon />
                </Button>
                <Button size="sm">Sign contract</Button>
            </div>
        </Tile>
    ),
    speakerGuide: () => (
        <Tile look="secondary" className="p-2">
            <div className="relative">
                <Picture number={76} className="h-32 rounded-lg" />
                <Badge
                    variant="outline"
                    className="absolute top-2 left-2 bg-card text-foreground"
                >
                    Speaker guide
                </Badge>
            </div>
            <div className="space-y-3 p-2">
                <div className="flex gap-1">
                    {[0, 1, 2, 3].map((part) => (
                        <span
                            key={part}
                            className={cn(
                                "h-1.5 flex-1 rounded-full border border-secondary-foreground dark:border-transparent dark:bg-muted-light",
                                part < 2 &&
                                    "bg-secondary-foreground dark:bg-secondary",
                            )}
                        />
                    ))}
                </div>
                <div>
                    <p className="text-xs dark:text-muted-foreground">
                        Step 2 of 4
                    </p>
                    <p className="text-lg leading-6 font-semibold">
                        Pair your phone
                    </p>
                    <p>
                        Hold the top button for three seconds, until the ring
                        blinks blue.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <Button
                        variant="outline"
                        className="border-secondary-foreground bg-transparent text-secondary-foreground dark:border-border dark:text-foreground"
                    >
                        Back
                    </Button>
                    <Button
                        variant="outline"
                        className="border-secondary-foreground bg-secondary-light text-secondary-dark dark:border-secondary dark:bg-secondary dark:text-secondary-foreground"
                    >
                        Next
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    docsSearch: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile look="secondary" className="gap-3 p-3">
                    <InputGroup className="bg-card text-foreground dark:bg-background">
                        <InputGroupAddon>
                            <SearchIcon className="size-4" />
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label="Search the docs"
                            value={SEARCHES[step]}
                            readOnly
                        />
                    </InputGroup>
                    <div className="flex flex-col gap-0.5 rounded-lg bg-card p-1 text-foreground dark:bg-muted-accent">
                        {FOUND.map(({ name, text }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "rounded-md px-2 py-1.5",
                                    index === 0 && "bg-secondary-accent",
                                )}
                            >
                                <p className="font-semibold">
                                    <Highlight
                                        text={name}
                                        query={SEARCHES[step]!}
                                    />
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                    <Highlight
                                        text={text}
                                        query={SEARCHES[step]!}
                                    />
                                </p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    guideContents: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between border-b px-4 py-2">
                        <p className="font-semibold">Theming guide</p>
                        <span className="text-xs text-muted-foreground">
                            4 min read
                        </span>
                    </div>
                    <div className="h-1 bg-muted-light">
                        <div
                            className="h-full origin-left bg-secondary transition-transform duration-500"
                            style={{ scale: `${(step + 1) / 4} 1` }}
                        />
                    </div>
                    <div className="flex gap-3 p-3">
                        <div className="flex w-40 shrink-0 flex-col gap-2">
                            <Picture number={52} className="h-24 rounded-lg" />
                            <span className="h-3 w-24 rounded-full bg-foreground" />
                            <span className="h-2 rounded-full bg-muted" />
                            <span className="h-2 rounded-full bg-muted" />
                            <span className="h-2 w-28 rounded-full bg-muted" />
                            <div className="flex gap-1 rounded-md border p-2">
                                <span className="h-6 grow rounded-sm bg-primary" />
                                <span className="h-6 grow rounded-sm bg-secondary" />
                                <span className="h-6 grow rounded-sm bg-success" />
                                <span className="h-6 grow rounded-sm bg-warn" />
                            </div>
                        </div>
                        <div className="flex grow flex-col gap-0.5">
                            <p className="px-2 pb-1 text-xs text-muted-foreground">
                                On this page
                            </p>
                            {SECTIONS.map((section, index) => (
                                <p
                                    key={section}
                                    className={cn(
                                        "rounded-md px-2 py-1 text-xs transition-colors",
                                        index === step
                                            ? "bg-secondary-accent font-semibold text-secondary-dark"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {section}
                                </p>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    componentStatus: () => (
        <Tile className="gap-2">
            <TileTitle title="Status" text="Code, tests and docs" />
            <Progress value={75} variant="success" aria-label="Ready" />
            {STATUSES.map(({ name, status, variant, done }) => (
                <div
                    key={name}
                    className="flex items-center gap-2 border-t pt-2"
                >
                    <span className="grow font-medium">{name}</span>
                    <span className="flex gap-1">
                        {CHECKS.map((check, index) => (
                            <span
                                key={check}
                                className={cn(
                                    "size-3 rounded-sm",
                                    index < done ? "bg-success" : "bg-muted",
                                )}
                            />
                        ))}
                    </span>
                    <span className="flex w-16 justify-end">
                        <Badge size="sm" variant={variant}>
                            {status}
                        </Badge>
                    </span>
                </div>
            ))}
        </Tile>
    ),
    exampleGallery: () => (
        <Split ratio="3:2">
            <Tile className="relative h-56 p-0">
                <Picture number={105} isMoving className="h-full" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-dark to-transparent p-3 pt-12 text-light">
                    <p className="text-lg leading-6 font-semibold">Examples</p>
                    <p className="flex items-center gap-2 text-xs">
                        <Avatar size="sm" label="Docs Writer">
                            <AvatarFallback>Docs Writer</AvatarFallback>
                        </Avatar>
                        Gallery
                    </p>
                </div>
            </Tile>
            <Pile>
                {EXAMPLES.map(({ name, picture }) => (
                    <Tile key={name} className="h-24 gap-0 p-0">
                        <Picture number={picture} className="h-16 grow" />
                        <p className="px-2 py-1 text-xs font-semibold">
                            {name}
                        </p>
                    </Tile>
                ))}
            </Pile>
        </Split>
    ),
    membersStory: () => (
        <Tile className="gap-0 p-0">
            <div className="space-y-2 p-4 pb-0">
                <p className="text-xs text-muted-foreground">
                    Travel, 6 minute read
                </p>
                <p className="text-lg leading-6 font-semibold">
                    A slow week by the northern lakes
                </p>
                <div className="relative h-14 overflow-hidden">
                    <p>
                        The first morning, nobody spoke. Mist sat on the water
                        and the only sound was a boat knocking softly against
                        the pier.
                    </p>
                    <div className="absolute inset-0 bg-linear-to-t from-card to-transparent" />
                </div>
            </div>
            <div className="space-y-2 border-t bg-muted-accent p-3">
                <p className="flex items-center justify-center gap-2 font-semibold">
                    <LockIcon className="size-4" /> This story is for members
                </p>
                <RadioGroup
                    label="Plan"
                    labelHidden
                    variant="card"
                    orientation="horizontal"
                    defaultValue="yearly"
                    className="grid grid-cols-2 gap-2"
                >
                    {PLANS.map(({ value, name, price, text }) => (
                        <RadioGroupItem
                            key={value}
                            value={value}
                            className="bg-card p-2"
                        >
                            <span>
                                <span className="block text-xs">{name}</span>
                                <span className="block text-lg font-semibold">
                                    {price}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                        </RadioGroupItem>
                    ))}
                </RadioGroup>
                <Button className="w-full">Continue reading</Button>
            </div>
        </Tile>
    ),
    newsletterArticle: () => (
        <Tile className="gap-3 border-0 bg-tone-7-accent p-2 text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
            <Picture number={97} className="h-28 rounded-lg" />
            <div className="space-y-3 px-2 pb-2">
                <div className="space-y-1">
                    <p className="text-lg leading-6 font-semibold">
                        The quiet joy of a slow morning
                    </p>
                    <p className="dark:text-muted-foreground">
                        Small habits that give you an hour back, before the day
                        starts asking.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-xs dark:text-muted-foreground">
                    <Avatar size="sm" label="Ana">
                        <AvatarFallback>AN</AvatarFallback>
                    </Avatar>
                    Ana Costa, 6 min read
                </div>
                <div className="flex gap-2">
                    <Input
                        aria-label="Email"
                        placeholder="you@example.com"
                        size="sm"
                        className="bg-card text-foreground dark:bg-background"
                    />
                    <Button size="sm">Subscribe</Button>
                </div>
            </div>
        </Tile>
    ),
};
