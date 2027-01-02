import {
    ArchiveIcon,
    AtSignIcon,
    BellIcon,
    CameraIcon,
    CheckIcon,
    DownloadIcon,
    FlashlightIcon,
    GitPullRequestIcon,
    HammerIcon,
    HouseIcon,
    InboxIcon,
    MailIcon,
    MessageCircleIcon,
    MessageSquareIcon,
    PackageIcon,
    PaletteIcon,
    SmartphoneIcon,
    SparklesIcon,
    UserIcon,
    WrenchIcon,
} from "lucide-react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const NOTES = [
    {
        icon: MessageCircleIcon,
        name: "Docs Writer",
        text: "Added a new note",
        color: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        icon: CheckIcon,
        name: "Build passed",
        text: "All tests are green",
        color: "bg-tone-4-accent text-tone-4-dark",
    },
    {
        icon: PaletteIcon,
        name: "Theme Designer",
        text: "New colors ready",
        color: "bg-tone-10-accent text-tone-10-dark",
    },
];

const CONFETTI = [
    "top-2 left-2 size-2 rounded-full bg-tone-6",
    "top-3 right-12 h-3 w-1.5 rotate-45 bg-tone-9",
    "bottom-2 left-24 h-1.5 w-3 -rotate-12 bg-tone-1",
    "right-3 bottom-3 size-2 rotate-12 bg-tone-4",
    "top-2 left-32 size-1.5 rounded-full bg-tone-7",
    "bottom-6 right-24 size-1.5 rounded-full bg-tone-2",
];

const NEWS = [
    {
        icon: SparklesIcon,
        name: "Soft card effects",
        color: "text-tone-10-dark",
    },
    { icon: PaletteIcon, name: "Ten tone colors", color: "text-tone-9-dark" },
    {
        icon: HammerIcon,
        name: "Faster copy command",
        color: "text-tone-7-dark",
    },
];

const HOURS = [2, 3, 5, 8, 6, 4, 3, 7, 9, 5, 3, 1];

/** Renders one notification of the phone. */
function Note({
    icon: Icon,
    name,
    text,
    color,
    isNew,
}: (typeof NOTES)[number] & { isNew: boolean }): React.JSX.Element {
    return (
        <div
            className={cn(
                "flex items-center gap-2 rounded-xl border bg-card p-2 text-foreground transition-transform duration-300",
                isNew && "scale-105",
            )}
        >
            <span
                className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    color,
                )}
            >
                <Icon className="size-4" />
            </span>
            <div className="min-w-0 grow">
                <p className="truncate text-xs font-semibold">{name}</p>
                <p className="truncate text-xs text-muted-foreground">{text}</p>
            </div>
            <span
                className={cn(
                    "size-2 rounded-full bg-tone-2 transition-opacity duration-300",
                    !isNew && "opacity-0",
                )}
            />
        </div>
    );
}

const LOOKS = [
    { status: "info", title: "New tokens", text: "Two colors were added." },
    { status: "success", title: "Published", text: "The guide is live." },
    { status: "warn", title: "Old prop", text: "Use variant, not look." },
    { status: "danger", title: "Build failed", text: "One test is red." },
] as const;

const CHANNELS = [
    { name: "Email", icon: MailIcon },
    { name: "App", icon: SmartphoneIcon },
    { name: "Chat", icon: MessageSquareIcon },
];

/** `on` has the channels that are checked. */
const EVENTS = [
    { name: "Mentions", on: [0, 1, 2] },
    { name: "Reviews", on: [1, 2] },
    { name: "Releases", on: [0] },
    { name: "Builds", on: [1] },
];

const TABBAR = [
    { name: "Home", icon: HouseIcon },
    { name: "Inbox", icon: InboxIcon },
    { name: "Reviews", icon: GitPullRequestIcon },
    { name: "Me", icon: UserIcon },
];

const FILTERS = ["All", "Mentions", "Builds"];

const GROUPS = [
    {
        day: "Today",
        notes: [
            {
                who: "DW",
                text: "Asked about Tabs",
                kind: "Mentions",
                icon: AtSignIcon,
            },
            {
                who: "PB",
                text: "Build 214 passed",
                kind: "Builds",
                icon: HammerIcon,
            },
        ],
    },
    {
        day: "Yesterday",
        notes: [
            {
                who: "TD",
                text: "Named you in Colors",
                kind: "Mentions",
                icon: AtSignIcon,
            },
            {
                who: "PB",
                text: "Preview is ready",
                kind: "Builds",
                icon: HammerIcon,
            },
        ],
    },
];

/*** Cards about alerts. */
export const cards = {
    phoneNotifications: () => (
        <Steps count={NOTES.length} every={2}>
            {(step) => (
                <Tile className="items-center bg-tone-2-accent dark:bg-card">
                    <div className="flex w-56 flex-col gap-2 rounded-3xl border-4 border-muted bg-background p-3 dark:bg-muted-accent">
                        <span className="h-1.5 w-16 self-center rounded-full bg-muted" />
                        <div className="py-1 text-center">
                            <p className="text-4xl font-semibold tabular-nums">
                                9:41
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Friday, 1 January
                            </p>
                        </div>
                        {NOTES.map((note, index) => (
                            <Note
                                key={note.name}
                                {...note}
                                isNew={index === step}
                            />
                        ))}
                        <span className="mt-2 h-1 w-20 self-center rounded-full bg-muted" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    alertBell: () => (
        <Split ratio="2:3">
            <Tile className="items-center justify-center border-0 bg-tone-6-accent p-3 text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                <span className="relative">
                    <BellIcon
                        className={cn(
                            "size-12 origin-top dark:text-tone-6-dark",
                            MOVES.sway,
                        )}
                    />
                    <span className="absolute -top-1 -right-2 flex size-6 items-center justify-center rounded-full bg-danger text-xs font-semibold text-danger-foreground">
                        5
                    </span>
                </span>
            </Tile>
            <Tile className="justify-center gap-2 p-3">
                <p className="font-semibold">5 new alerts</p>
                <div className="flex gap-1">
                    {NOTES.map(({ name, icon: Icon, color }) => (
                        <span
                            key={name}
                            className={cn(
                                "flex size-8 items-center justify-center rounded-full",
                                color,
                            )}
                        >
                            <Icon className="size-4" />
                        </span>
                    ))}
                    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                        +2
                    </span>
                </div>
            </Tile>
        </Split>
    ),
    releaseBanner: () => (
        <Tile className="relative isolate items-center gap-2 border-0 bg-tone-10-accent py-4 text-center text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
            {CONFETTI.map((place) => (
                <span key={place} className={cn("absolute -z-10", place)} />
            ))}
            <p className="text-lg leading-6 font-semibold">Version 1 is here</p>
            <Button size="xs" variant="dark">
                Read the notes
                <span className={MOVES.nudge}>→</span>
            </Button>
        </Tile>
    ),
    updateProgress: () => (
        <Steps count={4} every={2} start={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center gap-4">
                        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-current dark:border-transparent dark:bg-tone-2-accent dark:text-tone-2-dark">
                            <DownloadIcon
                                className={cn("size-7", MOVES.float)}
                            />
                        </span>
                        <TileTitle title="Updating" />
                        <span className="ms-auto text-3xl font-semibold tabular-nums">
                            {[24, 48, 72, 96][step]}%
                        </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full border border-current dark:border-transparent dark:bg-muted-light">
                        <div
                            className="h-full origin-left bg-current transition-transform duration-300 dark:bg-tone-2"
                            style={{
                                scale: `${[0.24, 0.48, 0.72, 0.96][step]} 1`,
                            }}
                        />
                    </div>
                    <ol className="space-y-1.5">
                        {[
                            "Get the files",
                            "Check them",
                            "Put them in place",
                        ].map((name, index) => (
                            <li key={name} className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        "flex size-5 items-center justify-center rounded-full border border-current text-xs transition-colors duration-300 dark:border-muted",
                                        index < step &&
                                            "bg-primary-foreground text-primary dark:border-transparent dark:bg-success dark:text-success-foreground",
                                    )}
                                >
                                    {index < step ? (
                                        <CheckIcon className="size-3" />
                                    ) : (
                                        index + 1
                                    )}
                                </span>
                                {name}
                            </li>
                        ))}
                    </ol>
                </Tile>
            )}
        </Steps>
    ),
    whatIsNew: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={139} isMoving className="h-28" />
                <Badge variant="primary" className="absolute top-3 left-3">
                    New in 1.0
                </Badge>
            </div>
            <div className="space-y-3 p-4">
                <TileTitle title="What is new" />
                <ul className="space-y-2">
                    {NEWS.map(({ icon: Icon, name, color }) => (
                        <li key={name} className="flex items-center gap-3">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-muted-accent">
                                <Icon className={cn("size-4", color)} />
                            </span>
                            {name}
                        </li>
                    ))}
                </ul>
                <Button size="sm" className="w-full">
                    Take a look
                </Button>
            </div>
        </Tile>
    ),
    parcelAlert: () => (
        <Tile className="relative h-85 gap-0 border-0 p-0">
            <Picture number={56} isMoving className="absolute inset-0 h-full" />
            <div className="absolute inset-0 bg-overlay" />
            <div className="relative flex h-full flex-col p-3 text-light">
                <div className="pt-2 text-center">
                    <p className="text-xs font-medium">Friday, 1 January</p>
                    <p className="text-5xl font-semibold tabular-nums">9:41</p>
                </div>
                <div className="mt-auto">
                    <div className="relative z-10 flex gap-3 rounded-xl bg-card p-3 text-foreground shadow-lg">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-tone-7-accent text-tone-7-dark">
                            <PackageIcon className="size-5" />
                        </span>
                        <div className="flex-1">
                            <p className="flex justify-between font-semibold">
                                Arrives today
                                <span className="text-xs font-normal text-muted-foreground">
                                    now
                                </span>
                            </p>
                            <p className="text-xs">
                                Your parcel comes between 14:00 and 16:00.
                            </p>
                        </div>
                    </div>
                    <div className="mx-3 flex items-center gap-2 rounded-b-xl bg-muted-accent px-3 py-2 text-xs text-muted-foreground">
                        <BellIcon className="size-4" />
                        <span className="flex-1">Water the plants</span>
                        18:00
                    </div>
                </div>
                <div className="flex justify-between px-3 pt-3">
                    {[FlashlightIcon, CameraIcon].map((Icon, index) => (
                        <span
                            key={index}
                            className="grid size-9 place-items-center rounded-full bg-overlay"
                        >
                            <Icon className="size-4" />
                        </span>
                    ))}
                </div>
            </div>
        </Tile>
    ),
    dailySummary: () => (
        <Pile>
            <Tile>
                <div className="flex items-center gap-3">
                    <Picture
                        number={35}
                        className="size-12 shrink-0 rounded-full"
                    />
                    <TileTitle title="Your day" text="56 alerts, all read" />
                </div>
                <div className="flex h-20 items-end gap-1">
                    {HOURS.map((count, index) => (
                        <span
                            key={index}
                            className={cn(
                                "grow rounded-t-sm",
                                count > 6 ? "bg-tone-2" : "bg-tone-2-accent",
                            )}
                            style={{ height: `${count * 11}%` }}
                        />
                    ))}
                </div>
                <p className="flex justify-between text-xs text-muted-foreground">
                    <span>08:00</span>
                    <span>13:00</span>
                    <span>19:00</span>
                </p>
            </Tile>
            <Split ratio="1:1:1">
                <Tile className="gap-0 border-0 bg-tone-4-accent p-3 text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-2xl font-semibold">31</p>
                    <p className="text-xs">Builds</p>
                </Tile>
                <Tile className="gap-0 border-0 bg-tone-2-accent p-3 text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-2xl font-semibold">18</p>
                    <p className="text-xs">Notes</p>
                </Tile>
                <Tile className="gap-0 border-0 bg-tone-9-accent p-3 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-2xl font-semibold">7</p>
                    <p className="text-xs">Asks</p>
                </Tile>
            </Split>
        </Pile>
    ),
    alertStyles: () => (
        <Tile className="gap-2 p-3">
            {LOOKS.map(({ status, title, text }) => (
                <Alert
                    key={status}
                    status={status}
                    variant="tinted"
                    role="note"
                    className="p-2"
                >
                    <AlertIcon />
                    <AlertContent>
                        <AlertTitle>{title}</AlertTitle>
                        <AlertDescription>{text}</AlertDescription>
                    </AlertContent>
                </Alert>
            ))}
        </Tile>
    ),
    undoToast: () => (
        <Steps count={5} every={1}>
            {(step) => (
                <Tile look="secondary" className="gap-2 p-3">
                    <div className="flex items-center gap-3 rounded-lg border bg-card p-3 text-foreground shadow-lg dark:bg-muted-accent">
                        <ArchiveIcon className="size-5 text-tone-2-dark" />
                        <div className="min-w-0 grow">
                            <p className="font-semibold">Page archived</p>
                            <p className="truncate text-xs text-muted-foreground">
                                Getting started
                            </p>
                        </div>
                        <Button size="xs" variant="outline">
                            Undo
                        </Button>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full border border-current">
                        <div
                            className="h-full origin-left bg-current transition-transform duration-300"
                            style={{ scale: `${1 - step * 0.2} 1` }}
                        />
                    </div>
                    <p className="flex items-center justify-between text-xs">
                        Press to bring it back
                        <KeyboardShortcut
                            keys="mod+z"
                            size="sm"
                            variant="filled"
                        />
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    notificationSettings: () => (
        <Tile className="gap-2">
            <TileTitle title="Notify me" text="Pick a channel for each" />
            <Table aria-label="Notifications by channel" density="compact">
                <TableHeader>
                    <TableRow>
                        <TableHead className="px-0">Event</TableHead>
                        {CHANNELS.map(({ name, icon: Icon }) => (
                            <TableHead key={name} className="px-1">
                                <span className="flex flex-col items-center gap-0.5 text-xs">
                                    <Icon className="size-4" />
                                    {name}
                                </span>
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {EVENTS.map(({ name, on }) => (
                        <TableRow key={name}>
                            <TableCell className="px-0">{name}</TableCell>
                            {CHANNELS.map((channel, index) => (
                                <TableCell key={channel.name} className="px-1">
                                    <span className="flex justify-center">
                                        <Checkbox
                                            aria-label={`${name} by ${channel.name}`}
                                            defaultChecked={on.includes(index)}
                                            variant="secondary"
                                        />
                                    </span>
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <Button size="sm" className="w-full">
                Save changes
            </Button>
        </Tile>
    ),
    formErrors: () => (
        <Tile className="gap-2 p-3">
            <TileTitle title="New page" />
            <Alert status="danger" variant="tinted" role="note">
                <AlertIcon />
                <AlertContent>
                    <AlertTitle>Fix 2 fields to publish</AlertTitle>
                    <AlertDescription>
                        <span className="block underline">Title is empty</span>
                        <span className="block underline">
                            Address has a space
                        </span>
                    </AlertDescription>
                </AlertContent>
            </Alert>
            <div>
                <Input
                    label="Title"
                    name="title"
                    size="sm"
                    placeholder="Name your page"
                    state="danger"
                    readOnly
                />
                <p className="mt-1 text-xs text-danger-dark">Add a title.</p>
            </div>
            <div>
                <Input
                    label="Address"
                    name="address"
                    size="sm"
                    value="/getting started"
                    state="danger"
                    readOnly
                />
                <p className="mt-1 text-xs text-danger-dark">
                    Use a dash in place of the space.
                </p>
            </div>
        </Tile>
    ),
    maintenanceNotice: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-1.5 border-b bg-muted-accent px-3 py-2">
                        <span className="size-2 rounded-full bg-tone-8" />
                        <span className="size-2 rounded-full bg-tone-6" />
                        <span className="size-2 rounded-full bg-tone-4" />
                        <span className="mx-auto rounded-full bg-card px-8 text-xs text-muted-foreground">
                            my-docs/home
                        </span>
                    </div>
                    <div className="flex items-center gap-2 bg-warn-accent px-3 py-2 text-xs text-warn-dark">
                        <WrenchIcon className={cn("size-4", MOVES.sway)} />
                        <p className="grow font-semibold">
                            Maintenance in{" "}
                            <span className="tabular-nums">
                                {[15, 14, 13, 12][step]} min
                            </span>
                        </p>
                        <span className="underline">Status</span>
                    </div>
                    <div className="space-y-2 p-3">
                        <Picture number={50} className="h-20 rounded-lg" />
                        <span className="block h-2 w-1/2 rounded-full bg-muted" />
                        <span className="block h-2 rounded-full bg-muted-accent" />
                        <div className="grid grid-cols-3 gap-2 pt-1">
                            <span className="h-8 rounded-md border" />
                            <span className="h-8 rounded-md border" />
                            <span className="h-8 rounded-md border" />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    unreadTabBar: () => (
        <Steps count={4} every={2} start={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="justify-end gap-0 p-0">
                        <div className="flex items-center gap-2 p-3">
                            <Picture
                                number={138}
                                className="size-10 shrink-0 rounded-lg"
                            />
                            <div className="min-w-0">
                                <p className="truncate font-semibold">Review</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    Hero block
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-around border-t py-3">
                            {TABBAR.map(({ name, icon: Icon }, index) => (
                                <span
                                    key={name}
                                    className={cn(
                                        "relative",
                                        index !== 1 && "text-muted-foreground",
                                    )}
                                >
                                    <Icon className="size-5" />
                                    {index === 1 && (
                                        <Badge
                                            variant="danger"
                                            size="xs"
                                            radius="full"
                                            className="absolute -top-2 left-3 tabular-nums"
                                        >
                                            {step + 1}
                                        </Badge>
                                    )}
                                </span>
                            ))}
                        </div>
                    </Tile>
                    <Tile
                        look="primary"
                        className="items-center justify-center gap-1 p-3"
                    >
                        <BellIcon
                            className={cn("size-8 origin-top", MOVES.sway)}
                        />
                        <p className="text-2xl font-semibold tabular-nums">
                            {step + 1}
                        </p>
                        <p className="text-xs">unread</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    groupedNotifications: () => (
        <Steps count={FILTERS.length} every={3}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <ToggleGroup
                        label="Filter"
                        value={[FILTERS[step]!]}
                        variant="secondary-light"
                        className="grid w-full grid-cols-3 gap-1"
                    >
                        {FILTERS.map((name) => (
                            <ToggleGroupItem key={name} value={name} size="sm">
                                {name}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    {GROUPS.map(({ day, notes }) => (
                        <div key={day}>
                            <p className="py-1 text-xs font-semibold text-muted-foreground">
                                {day}
                            </p>
                            {notes.map(({ who, text, kind, icon: Icon }) => (
                                <div
                                    key={text}
                                    className={cn(
                                        "flex items-center gap-2 border-t py-2 transition-opacity duration-300",
                                        step > 0 &&
                                            kind !== FILTERS[step] &&
                                            "opacity-30",
                                    )}
                                >
                                    <Avatar size="sm" label={who}>
                                        <AvatarFallback>{who}</AvatarFallback>
                                    </Avatar>
                                    <p className="min-w-0 grow truncate">
                                        {text}
                                    </p>
                                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                                </div>
                            ))}
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
};
