import {
    BellIcon,
    BoldIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CopyIcon,
    FileTextIcon,
    FolderInputIcon,
    HashIcon,
    ItalicIcon,
    LinkIcon,
    MegaphoneIcon,
    MoonIcon,
    MousePointer2Icon,
    PaletteIcon,
    PencilIcon,
    PlusIcon,
    RocketIcon,
    SearchIcon,
    SendIcon,
    Share2Icon,
    SquareIcon,
    Trash2Icon,
    UnderlineIcon,
    XIcon,
} from "lucide-react";

import {
    Alert,
    AlertContent,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Switch } from "@/components/ui/switch";
import { Tab, TabList, Tabs } from "@/components/ui/tabs";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const SHARE = [
    { name: "Copy link", icon: LinkIcon },
    { name: "Send to a writer", icon: SendIcon },
    { name: "Publish now", icon: RocketIcon },
];

const DIAL = [
    { name: "New page", icon: FileTextIcon },
    { name: "New color", icon: PaletteIcon },
    { name: "New link", icon: LinkIcon },
];

const MARKS = [
    { name: "Bold", icon: BoldIcon, keys: "mod+b", at: "translate-x-0" },
    { name: "Italic", icon: ItalicIcon, keys: "mod+i", at: "translate-x-10" },
    { name: "Line", icon: UnderlineIcon, keys: "mod+u", at: "translate-x-20" },
];

const MENU = [
    { name: "Rename", icon: PencilIcon, keys: "mod+e" },
    { name: "Duplicate", icon: CopyIcon, keys: "mod+d" },
    { name: "Share", icon: Share2Icon, keys: "mod+s" },
    { name: "Move to", icon: FolderInputIcon },
];

const TOASTS = [
    { title: "Theme saved", text: "Forest is live", bar: "0.8 1" },
    { title: "Page published", text: "/docs/colors", bar: "0.5 1" },
    { title: "Tokens exported", text: "globals.css", bar: "0.2 1" },
];

const COMMANDS = [
    { group: "Pages", name: "Colors", icon: HashIcon, keys: "mod+1" },
    { group: "Pages", name: "Buttons", icon: SquareIcon, keys: "mod+2" },
    { group: "Actions", name: "New page", icon: PlusIcon, keys: "mod+n" },
    { group: "Actions", name: "Dark theme", icon: MoonIcon, keys: "mod+m" },
];

const SHOTS = [82, 61, 45];

const NEWS = [
    {
        who: "Theme Designer",
        text: "asked you to review Colors",
        time: "2 min",
        look: "bg-tone-4-accent text-tone-4-dark",
    },
    {
        who: "Page Builder",
        text: "mentioned you on Layouts",
        time: "1 h",
        look: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        who: "Docs Writer",
        text: "published Release notes",
        time: "3 h",
        look: "bg-tone-2-accent text-tone-2-dark",
    },
];

/** Renders the bars and boxes of a page, as what lies behind an overlay. */
function Page() {
    return (
        <div className="flex h-full flex-col gap-2 p-3">
            <div className="flex items-center gap-2">
                <span className="size-3 rounded-full bg-secondary" />
                <span className="h-2 w-16 rounded-full bg-muted" />
                <span className="ml-auto h-4 w-10 rounded-md bg-primary" />
            </div>
            <span className="h-2 w-40 rounded-full bg-muted" />
            <span className="h-2 w-52 rounded-full bg-muted-accent" />
            <div className="grid grow grid-cols-3 gap-2">
                <span className="rounded-md bg-tone-2-light" />
                <span className="rounded-md bg-tone-10-light" />
                <span className="rounded-md bg-tone-3-light" />
            </div>
            <span className="h-2 w-32 rounded-full bg-muted-accent" />
        </div>
    );
}

/*** Cards about overlays. */
export const cards = {
    shareDrawer: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="items-center border-0 bg-tone-10-accent pb-0 dark:border dark:bg-card">
                    <div className="relative h-72 w-52 overflow-hidden rounded-t-3xl border-4 border-b-0 border-dark bg-card dark:bg-muted-accent">
                        <Picture number={45} className="h-full" />
                        <div className="absolute inset-0 bg-overlay" />
                        <span className="absolute inset-x-16 top-2 h-4 rounded-full bg-dark" />
                        <div
                            className={cn(
                                "absolute inset-x-0 bottom-0 flex flex-col gap-1 rounded-t-2xl bg-card p-3 text-foreground transition-transform duration-500 dark:bg-muted-accent",
                                step === 3 && "translate-y-32",
                            )}
                        >
                            <span className="mx-auto h-1 w-10 rounded-full bg-muted" />
                            <p className="text-lg leading-6 font-semibold">
                                Share page
                            </p>
                            {SHARE.map(({ name, icon: Icon }, index) => (
                                <div
                                    key={name}
                                    className={cn(
                                        "flex items-center gap-2 rounded-md p-1.5 transition-colors",
                                        index === step && "bg-secondary-accent",
                                    )}
                                >
                                    <Icon className="size-4 text-secondary-dark" />
                                    <span>{name}</span>
                                </div>
                            ))}
                            <Button size="sm">Done</Button>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    settingsSheet: () => (
        <Tile className="relative h-64 flex-row gap-0 p-0">
            <div className="absolute inset-0">
                <Page />
                <div className="absolute inset-0 bg-overlay" />
            </div>
            <div className="relative ml-auto flex w-48 flex-col gap-3 border-l bg-card p-3 shadow-lg">
                <div className="flex items-center justify-between">
                    <p className="text-lg leading-6 font-semibold">Page</p>
                    <Button size="icon-xs" variant="ghost" aria-label="Close">
                        <XIcon />
                    </Button>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Title</span>
                    <Input aria-label="Title" size="sm" defaultValue="Colors" />
                </div>
                <div className="flex items-center justify-between">
                    <span>In the menu</span>
                    <Switch aria-label="In the menu" size="sm" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                    <span>Draft</span>
                    <Switch aria-label="Draft" size="sm" />
                </div>
                <Button size="sm" className="mt-auto">
                    Save changes
                </Button>
            </div>
        </Tile>
    ),
    actionDial: () => (
        <Split ratio="1:2">
            <Steps count={3} every={2}>
                {(step) => (
                    <Tile className="items-center justify-end gap-2 border-0 bg-tone-2-accent p-3 dark:border dark:bg-card">
                        {DIAL.map(({ name, icon: Icon }, index) => (
                            <Button
                                key={name}
                                size="icon"
                                variant="outline"
                                aria-label={name}
                                className={cn(
                                    "rounded-full bg-card shadow-lg transition-colors dark:bg-muted-accent",
                                    step === index &&
                                        "bg-secondary-accent text-secondary-dark",
                                )}
                            >
                                <Icon />
                            </Button>
                        ))}
                        <Button
                            size="icon-lg"
                            variant="secondary"
                            aria-label="Close"
                            className="rounded-full shadow-lg"
                        >
                            <XIcon />
                        </Button>
                    </Tile>
                )}
            </Steps>
            <Steps count={3} start={1} every={2}>
                {(step) => (
                    <Tile className="items-center justify-center gap-2 p-3">
                        <div className="flex gap-2 rounded-lg border p-1 shadow-lg">
                            {MARKS.map(({ name, icon: Icon }, index) => (
                                <Button
                                    key={name}
                                    size="icon-sm"
                                    variant={
                                        index === step ? "muted-light" : "ghost"
                                    }
                                    aria-label={name}
                                >
                                    <Icon />
                                </Button>
                            ))}
                        </div>
                        <div className="relative h-16 w-28">
                            <div
                                className={cn(
                                    "absolute inset-y-0 left-0 w-8 transition-[translate] duration-300",
                                    MARKS[step]!.at,
                                )}
                            >
                                <span className="absolute top-0 left-3 size-2 rotate-45 bg-primary" />
                            </div>
                            <div className="absolute inset-x-0 top-1 bottom-0 flex flex-col items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <span className="font-semibold">
                                    {MARKS[step]!.name}
                                </span>
                                <KeyboardShortcut
                                    keys={MARKS[step]!.keys}
                                    className="text-primary-foreground"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Tooltip on hover
                        </p>
                    </Tile>
                )}
            </Steps>
        </Split>
    ),
    nestedMenu: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="h-72">
                    <div className="flex items-center justify-between">
                        <p className="font-semibold">colors.mdx</p>
                        <Button size="sm" variant="outline">
                            File <ChevronDownIcon />
                        </Button>
                    </div>
                    <div className="relative grow">
                        <div className="absolute top-0 left-0 flex w-40 flex-col gap-1 rounded-lg border bg-card p-1 shadow-lg">
                            {MENU.map(({ name, icon: Icon, keys }) => (
                                <div
                                    key={name}
                                    className={cn(
                                        "flex h-8 items-center gap-2 rounded-md px-2 transition-colors",
                                        keys === undefined &&
                                            "bg-secondary-accent",
                                    )}
                                >
                                    <Icon className="size-4 text-muted-foreground" />
                                    <span className="grow">{name}</span>
                                    {keys ? (
                                        <KeyboardShortcut
                                            keys={keys}
                                            className="text-muted-foreground"
                                        />
                                    ) : (
                                        <ChevronRightIcon className="size-4" />
                                    )}
                                </div>
                            ))}
                            <span className="h-px bg-muted" />
                            <div className="flex h-8 items-center gap-2 rounded-md px-2 text-danger-dark">
                                <Trash2Icon className="size-4" />
                                Delete
                            </div>
                        </div>
                        <div className="absolute top-28 right-0 flex w-28 flex-col gap-1 rounded-lg border bg-card p-1 shadow-lg">
                            {["Guides", "Components", "Archive"].map(
                                (folder, index) => (
                                    <span
                                        key={folder}
                                        className={cn(
                                            "rounded-md px-2 py-1 transition-colors",
                                            index === step && "bg-muted-accent",
                                        )}
                                    >
                                        {folder}
                                    </span>
                                ),
                            )}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    toastMessages: () => (
        <Pile>
            <Tile look="primary" className="flex-row items-center gap-2 p-3">
                <MegaphoneIcon className={`size-5 shrink-0 ${MOVES.sway}`} />
                <p className="grow font-semibold">Version 1.3 is out</p>
                <Button size="xs" variant="secondary">
                    Read
                </Button>
                <XIcon className="size-4 shrink-0" />
            </Tile>
            <Steps count={3} every={2}>
                {(step) => (
                    <div className="flex flex-col items-center">
                        <span className="h-2 w-56 rounded-t-xl border border-b-0 bg-card" />
                        <span className="h-2 w-64 rounded-t-xl border border-b-0 bg-card" />
                        <Alert
                            status="success"
                            className="relative w-full overflow-hidden rounded-xl bg-card shadow-lg"
                        >
                            <AlertIcon />
                            <AlertContent>
                                <AlertTitle>{TOASTS[step]!.title}</AlertTitle>
                                <p className="text-muted-foreground">
                                    {TOASTS[step]!.text}
                                </p>
                                <div className="h-1 overflow-hidden rounded-full bg-muted-accent">
                                    <div
                                        className="h-full origin-left bg-success transition-transform duration-1000"
                                        style={{ scale: TOASTS[step]!.bar }}
                                    />
                                </div>
                            </AlertContent>
                        </Alert>
                    </div>
                )}
            </Steps>
        </Pile>
    ),
    personPreview: () => (
        <Tile className="gap-2">
            <p className="text-muted-foreground">
                Reviewed by{" "}
                <span className="font-semibold text-secondary-dark underline">
                    Theme Designer
                </span>
                <MousePointer2Icon className="ml-1 inline size-4 text-foreground" />
            </p>
            <div className="overflow-hidden rounded-lg border shadow-lg">
                <Picture number={61} className="h-16" />
                <div className="flex flex-col gap-2 p-3">
                    <div className="relative -mt-8 flex items-end justify-between">
                        <Avatar
                            size="lg"
                            label="Theme Designer"
                            className="border-2 border-card"
                        >
                            <AvatarFallback className="bg-tone-4-accent text-tone-4-dark">
                                Theme Designer
                            </AvatarFallback>
                        </Avatar>
                        <Button size="xs">Follow</Button>
                    </div>
                    <TileTitle
                        title="Theme Designer"
                        text="Looks after colors and type."
                    />
                    <div className="flex gap-2">
                        <Badge variant="success-light">Online</Badge>
                        <Badge variant="outline">Design tokens</Badge>
                    </div>
                </div>
            </div>
        </Tile>
    ),
    commandPalette: () => (
        <Steps count={4} start={0} every={1}>
            {(step) => (
                <Tile look="primary" className="p-3">
                    <div className="flex flex-col gap-1 rounded-lg bg-card p-2 text-foreground dark:bg-background">
                        <InputGroup size="sm">
                            <InputGroupAddon>
                                <SearchIcon className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label="Command"
                                placeholder="Type a command"
                            />
                        </InputGroup>
                        {COMMANDS.map(
                            ({ group, name, icon: Icon, keys }, index) => (
                                <div key={name}>
                                    {index % 2 === 0 && (
                                        <p className="px-2 py-1 text-xs text-muted-foreground">
                                            {group}
                                        </p>
                                    )}
                                    <div
                                        className={cn(
                                            "flex items-center gap-2 rounded-md p-2 transition-colors",
                                            index === step &&
                                                "bg-secondary-accent",
                                        )}
                                    >
                                        <Icon className="size-4 text-secondary-dark" />
                                        <span className="grow">{name}</span>
                                        <KeyboardShortcut
                                            keys={keys}
                                            variant="filled"
                                        />
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    pictureLightbox: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="relative h-48 justify-between border-0 p-2 text-light">
                        {SHOTS.map((shot, index) => (
                            <Picture
                                key={shot}
                                number={shot}
                                className={cn(
                                    "absolute inset-0 h-full transition-opacity duration-700",
                                    index !== step && "opacity-0",
                                )}
                            />
                        ))}
                        <div className="relative flex items-center justify-between">
                            <span className="rounded-full bg-overlay px-2 text-xs">
                                {step + 1} of 3
                            </span>
                            <span className="rounded-full bg-overlay p-1">
                                <XIcon className="size-4" />
                            </span>
                        </div>
                        <div className="relative flex justify-between">
                            <span className="rounded-full bg-overlay p-1">
                                <ChevronLeftIcon className="size-4" />
                            </span>
                            <span className="rounded-full bg-overlay p-1">
                                <ChevronRightIcon className="size-4" />
                            </span>
                        </div>
                    </Tile>
                    <div className="flex h-48 flex-col gap-2">
                        {SHOTS.map((shot, index) => (
                            <Picture
                                key={shot}
                                number={shot}
                                className={cn(
                                    "min-h-0 grow rounded-lg border-2 transition-colors",
                                    index === step
                                        ? "border-secondary"
                                        : "border-transparent",
                                )}
                            />
                        ))}
                    </div>
                </Split>
            )}
        </Steps>
    ),
    notificationInbox: () => (
        <Tile>
            <div className="flex items-center gap-2">
                <span className="relative grid size-8 place-items-center rounded-md border">
                    <BellIcon className="size-4" />
                    <span className="absolute -top-1 -right-1 size-2 rounded-full bg-danger" />
                </span>
                <p className="grow text-lg leading-6 font-semibold">Inbox</p>
                <Badge variant="secondary-light">3 new</Badge>
            </div>
            <Tabs defaultValue="all">
                <TabList label="Filter" className="w-full *:grow">
                    <Tab value="all">All</Tab>
                    <Tab value="mentions">Mentions</Tab>
                    <Tab value="reviews">Reviews</Tab>
                </TabList>
            </Tabs>
            {NEWS.map(({ who, text, time, look }, index) => (
                <div
                    key={who}
                    className={cn(
                        "flex gap-2 rounded-lg p-2",
                        index === 0 && "bg-secondary-accent",
                    )}
                >
                    <Avatar size="sm" label={who}>
                        <AvatarFallback className={look}>{who}</AvatarFallback>
                    </Avatar>
                    <div className="grow">
                        <p className="flex justify-between font-semibold">
                            {who}
                            <span className="text-xs font-normal text-muted-foreground">
                                {time}
                            </span>
                        </p>
                        <p className="text-xs text-muted-foreground">{text}</p>
                    </div>
                </div>
            ))}
        </Tile>
    ),
    shareDialog: () => (
        <Steps count={2}>
            {(step) => (
                <Tile look="soft">
                    <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 shadow-lg dark:bg-background">
                        <div className="flex items-center justify-between">
                            <p className="text-lg leading-6 font-semibold">
                                Share
                            </p>
                            <XIcon className="size-4 text-muted-foreground" />
                        </div>
                        <InputGroup size="sm">
                            <InputGroupAddon>
                                <LinkIcon className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label="Link"
                                readOnly
                                value="/docs/colors"
                            />
                            <InputGroupAddon place="end">
                                <Button
                                    size="xs"
                                    variant={step === 1 ? "success" : "primary"}
                                    className="w-16"
                                >
                                    {step === 1 ? "Copied" : "Copy"}
                                </Button>
                            </InputGroupAddon>
                        </InputGroup>
                        {[
                            { name: "Docs Writer", role: "Can edit" },
                            { name: "Page Builder", role: "Can view" },
                        ].map(({ name, role }) => (
                            <div key={name} className="flex items-center gap-2">
                                <Avatar size="sm" label={name}>
                                    <AvatarFallback>{name}</AvatarFallback>
                                </Avatar>
                                <span className="grow">{name}</span>
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                    {role}
                                    <ChevronDownIcon className="size-3" />
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
