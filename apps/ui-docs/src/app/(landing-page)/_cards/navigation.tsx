import {
    ArrowLeftIcon,
    ArrowRightIcon,
    BlocksIcon,
    BookOpenIcon,
    ChevronDownIcon,
    CompassIcon,
    CornerDownLeftIcon,
    FileTextIcon,
    HomeIcon,
    LeafIcon,
    LockIcon,
    PaletteIcon,
    RocketIcon,
    SearchIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile } from "../_components/Tile";

const LINKS = [
    { name: "Overview", icon: HomeIcon, count: "" },
    { name: "Components", icon: BlocksIcon, count: "A-Z" },
    { name: "Styling", icon: PaletteIcon, count: "9" },
    { name: "Releases", icon: RocketIcon, count: "new" },
];

const PAGES = [
    { name: "Card", picture: 47 },
    { name: "Gallery", picture: 90 },
    { name: "Carousel", picture: 122 },
];

const VIEWS = ["Preview", "Code", "Styles"];

const TRAIL = ["Docs", "Parts", "Card"];

const WAY = [
    { name: "Install", text: "Add the package to your app" },
    { name: "Style", text: "Copy the theme variables" },
    { name: "Compose", text: "Put the parts on a page" },
    { name: "Release", text: "Publish the new version" },
];

const HEADINGS = ["Usage", "Anatomy", "Variants", "Keys"];

const RESULTS = [
    { name: "Button", group: "Component", icon: BlocksIcon },
    { name: "Button colors", group: "Styling", icon: PaletteIcon },
    { name: "Add a button", group: "Guide", icon: BookOpenIcon },
    { name: "Button group", group: "Component", icon: BlocksIcon },
];

const COLUMNS = [
    {
        title: "Build",
        links: [
            { name: "Components", icon: BlocksIcon },
            { name: "Themes", icon: PaletteIcon },
            { name: "Agent", icon: RocketIcon },
        ],
    },
    {
        title: "Learn",
        links: [
            { name: "Guides", icon: BookOpenIcon },
            { name: "Examples", icon: CompassIcon },
            { name: "Releases", icon: FileTextIcon },
        ],
    },
];

/*** Cards about ways through an app. */
export const cards = {
    docsSidebar: () => (
        <Steps count={4} start={1}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="flex items-center gap-2 border-b pb-3">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <LeafIcon className="size-5" />
                        </span>
                        <div className="flex-1">
                            <p className="font-semibold">linen-ui</p>
                            <p className="text-xs text-muted-foreground">
                                Documentation
                            </p>
                        </div>
                        <SearchIcon className="size-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-0.5">
                        {LINKS.map(({ name, icon: Icon, count }, index) => (
                            <p
                                key={name}
                                className={cn(
                                    "flex h-9 items-center gap-2 rounded-lg px-2 transition-colors duration-300",
                                    index === step &&
                                        "bg-tone-2-accent font-semibold text-tone-2-dark",
                                )}
                            >
                                <Icon className="size-4" />
                                <span className="flex-1">{name}</span>
                                {count !== "" && (
                                    <span className="rounded-full border bg-card px-2 text-xs text-muted-foreground">
                                        {count}
                                    </span>
                                )}
                            </p>
                        ))}
                    </div>
                    <div className="space-y-1 rounded-lg bg-muted-accent p-3">
                        <p className="flex justify-between text-xs">
                            <span className="font-semibold">Reading path</span>
                            <span>{step + 1} of 4</span>
                        </p>
                        <span className="block h-1.5 overflow-hidden rounded-full bg-muted-light">
                            <span
                                className="block h-full origin-left bg-tone-2 transition-transform duration-500"
                                style={{ scale: `${(step + 1) / 4} 1` }}
                            />
                        </span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    browserTabs: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-3 border-b bg-muted-accent p-3">
                        <span className="flex gap-1.5">
                            <span className="size-2.5 rounded-full bg-danger" />
                            <span className="size-2.5 rounded-full bg-warn" />
                            <span className="size-2.5 rounded-full bg-success" />
                        </span>
                        <span className="flex flex-1 items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs">
                            <LockIcon className="size-3 text-success-dark" />
                            docs / {PAGES[step]!.name.toLowerCase()}
                        </span>
                    </div>
                    <div className="flex">
                        <div className="w-24 space-y-1 border-e p-2 text-xs">
                            {PAGES.map(({ name }, index) => (
                                <p
                                    key={name}
                                    className={cn(
                                        "rounded-md px-2 py-1 transition-colors duration-300",
                                        index === step &&
                                            "bg-secondary-accent font-semibold text-secondary-dark",
                                    )}
                                >
                                    {name}
                                </p>
                            ))}
                        </div>
                        <div className="flex-1 space-y-2 p-3">
                            <p className="font-semibold">{PAGES[step]!.name}</p>
                            <Picture
                                key={step}
                                number={PAGES[step]!.picture}
                                className="h-16 rounded-md"
                            />
                            <span className="block h-1.5 rounded-full bg-muted-light" />
                            <span className="block h-1.5 w-2/3 rounded-full bg-muted-light" />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    previousAndNext: () => (
        <Split>
            <Tile className="gap-2 p-3">
                <div className="flex h-16 items-center justify-center rounded-lg bg-muted-accent">
                    <span className="rounded-md bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground">
                        Save
                    </span>
                </div>
                <div>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowLeftIcon className="size-3" />
                        Previous
                    </p>
                    <p className="font-semibold">Button</p>
                </div>
            </Tile>
            <Tile className="items-end gap-2 p-3 text-end">
                <div className="grid h-16 w-full grid-cols-7 place-content-center gap-1 rounded-lg bg-tone-2-accent px-2 dark:bg-muted-accent">
                    {Array.from({ length: 21 }, (_, day) => (
                        <span
                            key={day}
                            className={cn(
                                "size-2 justify-self-center rounded-full bg-tone-2-light",
                                day === 10 && "bg-tone-2-dark",
                            )}
                        />
                    ))}
                </div>
                <div>
                    <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                        Next
                        <ArrowRightIcon className={`size-3 ${MOVES.nudge}`} />
                    </p>
                    <p className="font-semibold">Calendar</p>
                </div>
            </Tile>
        </Split>
    ),
    codeTabs: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-3 p-3">
                    <div className="relative grid grid-cols-3 rounded-lg bg-muted-accent p-1 text-center text-xs font-semibold">
                        <span
                            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-card shadow transition-transform duration-500"
                            style={{ translate: `${step * 100}% 0` }}
                        />
                        {VIEWS.map((view) => (
                            <span key={view} className="relative py-1">
                                {view}
                            </span>
                        ))}
                    </div>
                    <div className="h-28">
                        {step === 0 && (
                            <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed">
                                <span className="rounded-md bg-primary px-6 py-2 font-semibold text-primary-foreground">
                                    Publish
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    A button, as it looks
                                </span>
                            </div>
                        )}
                        {step === 1 && (
                            <div className="h-full space-y-1 rounded-lg bg-dark p-3 font-mono text-xs text-light">
                                <p className="text-tone-9-light">{"<Button"}</p>
                                <p className="ps-4">
                                    variant=
                                    <span className="text-tone-4-light">
                                        &quot;solid&quot;
                                    </span>
                                </p>
                                <p className="text-tone-9-light">{">"}</p>
                                <p className="ps-4">Publish</p>
                                <p className="text-tone-9-light">
                                    {"</Button>"}
                                </p>
                            </div>
                        )}
                        {step === 2 && (
                            <div className="grid h-full grid-cols-4 gap-2">
                                {[
                                    "bg-tone-2",
                                    "bg-tone-4",
                                    "bg-tone-7",
                                    "bg-tone-10",
                                ].map((tone) => (
                                    <span
                                        key={tone}
                                        className={cn("rounded-lg", tone)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    breadcrumbs: () => (
        <Steps count={3} start={2}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="flex text-xs font-semibold">
                        {TRAIL.map((name, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "-me-1 flex h-9 flex-1 items-center justify-center transition-colors duration-300 [clip-path:polygon(0_0,calc(100%-12px)_0,100%_50%,calc(100%-12px)_100%,0_100%,12px_50%)]",
                                    index === step
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted-accent",
                                )}
                            >
                                {name}
                            </span>
                        ))}
                    </div>
                    <p className="flex justify-between text-xs text-muted-foreground">
                        <span>docs/parts/card</span>
                        <span>Level {step + 1}</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    stepNavigation: () => (
        <Steps count={4} start={1}>
            {(step) => (
                <Tile look="secondary">
                    <div className="relative flex justify-between">
                        <span className="absolute inset-x-4 top-3.5 h-1 rounded-full bg-card dark:bg-muted-accent" />
                        <span
                            className="absolute inset-x-4 top-3.5 h-1 origin-left rounded-full bg-primary transition-transform duration-500"
                            style={{ scale: `${step / 3} 1` }}
                        />
                        {WAY.map(({ name }, index) => (
                            <span
                                key={name}
                                className={cn(
                                    "relative flex size-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors duration-300",
                                    index <= step
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-card bg-card text-foreground dark:bg-muted-accent",
                                )}
                            >
                                {index + 1}
                            </span>
                        ))}
                    </div>
                    <div>
                        <p className="text-2xl font-semibold">
                            {WAY[step]!.name}
                        </p>
                        <p className="truncate">{WAY[step]!.text}</p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    tableOfContents: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Split ratio="3:2">
                    <Tile className="gap-2 p-3">
                        <p className="font-semibold">Accordion</p>
                        {[0, 1, 2, 3].map((part) => (
                            <div
                                key={part}
                                className={cn(
                                    "space-y-1.5 rounded-md p-2 transition-colors duration-300",
                                    part === step && "bg-tone-6-accent",
                                )}
                            >
                                <span className="block h-2 w-1/2 rounded-full bg-muted" />
                                <span className="block h-1.5 rounded-full bg-muted-light" />
                                <span className="block h-1.5 w-3/4 rounded-full bg-muted-light" />
                            </div>
                        ))}
                    </Tile>
                    <Tile className="gap-1 p-3">
                        <p className="text-xs text-muted-foreground">
                            On this page
                        </p>
                        <div className="relative border-s-2">
                            <span
                                className="absolute top-0 -left-0.5 h-8 w-0.5 bg-foreground transition-transform duration-500"
                                style={{ translate: `0 ${step * 100}%` }}
                            />
                            {HEADINGS.map((heading, index) => (
                                <p
                                    key={heading}
                                    className={cn(
                                        "flex h-8 items-center ps-2 text-xs",
                                        index === step
                                            ? "font-semibold"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {heading}
                                </p>
                            ))}
                        </div>
                        <p className="mt-auto text-2xl font-semibold">
                            {(step + 1) * 25}%
                        </p>
                        <p className="text-xs text-muted-foreground">read</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    searchResults: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-2 border-b p-4">
                        <SearchIcon className="size-5 text-muted-foreground" />
                        <p className="flex-1 text-lg leading-6">
                            button
                            <span
                                className={`ms-0.5 inline-block h-5 w-0.5 translate-y-1 bg-foreground ${MOVES.blink}`}
                            />
                        </p>
                        <span className="rounded-md border px-1.5 text-xs">
                            esc
                        </span>
                    </div>
                    <div className="space-y-1 p-2">
                        {RESULTS.map(({ name, group, icon: Icon }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg p-2 transition-colors duration-300",
                                    index === step && "bg-muted-accent",
                                )}
                            >
                                <span className="flex size-8 items-center justify-center rounded-md border bg-card">
                                    <Icon className="size-4" />
                                </span>
                                <div className="flex-1">
                                    <p className="font-semibold">{name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {group}
                                    </p>
                                </div>
                                <CornerDownLeftIcon
                                    className={cn(
                                        "size-4 transition-opacity",
                                        index !== step && "opacity-0",
                                    )}
                                />
                            </div>
                        ))}
                    </div>
                    <p className="flex justify-between border-t bg-muted-accent px-4 py-2 text-xs text-muted-foreground">
                        <span>↑ ↓ to move</span>
                        <span>enter to open</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    pageNumbers: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-3 p-2">
                    <div className="relative h-24 overflow-hidden rounded-lg">
                        <Picture number={53} className="h-full" />
                        <div className="absolute inset-0 flex items-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                            <p className="font-semibold">
                                Moss notes, part {step + 1}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center justify-between px-1 pb-1">
                        <ArrowLeftIcon className="size-4" />
                        {[1, 2, 3, "…", 9].map((page, index) => (
                            <span
                                key={page}
                                className={cn(
                                    "flex size-8 items-center justify-center rounded-md border text-xs font-semibold transition-colors duration-300",
                                    index === step &&
                                        "border-primary bg-primary text-primary-foreground",
                                )}
                            >
                                {page}
                            </span>
                        ))}
                        <ArrowRightIcon className="size-4" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    megaMenu: () => (
        <Steps count={6} every={2}>
            {(step) => (
                <div className="flex flex-col gap-2">
                    <Tile className="flex-row items-center gap-1 p-2">
                        <Button size="sm" variant="secondary">
                            Docs <ChevronDownIcon />
                        </Button>
                        <Button size="sm" variant="ghost">
                            Blog
                        </Button>
                        <Button size="sm" className="ms-auto">
                            Start
                        </Button>
                    </Tile>
                    <Tile className="gap-0 p-2">
                        <div className="relative h-24 overflow-hidden rounded-lg">
                            <Picture number={40} isMoving className="h-full" />
                            <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                                <p className="font-semibold">
                                    The new theme guide
                                </p>
                                <p className="text-xs">Read it in the docs</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-3">
                            {COLUMNS.map(({ title, links }, column) => (
                                <div key={title}>
                                    <p className="px-2 text-xs text-muted-foreground">
                                        {title}
                                    </p>
                                    {links.map(({ name, icon: Icon }, row) => (
                                        <p
                                            key={name}
                                            className={cn(
                                                "flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors duration-300",
                                                column * 3 + row === step &&
                                                    "bg-muted-accent font-semibold",
                                            )}
                                        >
                                            <Icon className="size-4 shrink-0" />
                                            {name}
                                        </p>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </Tile>
                </div>
            )}
        </Steps>
    ),
};
