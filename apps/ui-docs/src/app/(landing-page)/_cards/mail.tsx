import {
    ArchiveIcon,
    ArrowDownIcon,
    BoldIcon,
    ChevronsUpDownIcon,
    CircleCheckIcon,
    ClockIcon,
    FileTextIcon,
    FlowerIcon,
    FolderIcon,
    ImageIcon,
    InboxIcon,
    ItalicIcon,
    LinkIcon,
    ListIcon,
    MailIcon,
    PaperclipIcon,
    ReplyIcon,
    SendIcon,
    StarIcon,
    TagIcon,
    Trash2Icon,
    UnderlineIcon,
} from "lucide-react";

import {
    Attachment,
    AttachmentContent,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const INBOX = [
    {
        name: "Docs Writer",
        short: "DW",
        text: "The new guide is ready",
        time: "09:12",
        tone: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "Theme Designer",
        short: "TD",
        text: "Two colors to try",
        time: "08:40",
        tone: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        name: "Page Builder",
        short: "PB",
        text: "The menu works now",
        time: "Mon",
        tone: "bg-tone-4-accent text-tone-4-dark",
    },
];

const FILES = [
    {
        name: "notes.md",
        size: "4 KB",
        icon: FileTextIcon,
        tone: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "logo.svg",
        size: "12 KB",
        icon: ImageIcon,
        tone: "bg-tone-9-accent text-tone-9-dark",
    },
    {
        name: "theme.css",
        size: "8 KB",
        icon: TagIcon,
        tone: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        name: "old.zip",
        size: "2 MB",
        icon: ArchiveIcon,
        tone: "bg-tone-3-accent text-tone-3-dark",
    },
];

const FOLDERS = [
    { name: "Guides", icon: FileTextIcon },
    { name: "Bugs", icon: TagIcon },
    { name: "Later", icon: ClockIcon },
];

const WEEK = [
    { day: "M", bar: "h-12" },
    { day: "T", bar: "h-20" },
    { day: "W", bar: "h-16" },
    { day: "T", bar: "h-24" },
    { day: "F", bar: "h-14" },
    { day: "S", bar: "h-6" },
    { day: "S", bar: "h-4" },
];

const TEMPLATES = ["Release", "Digest"];

const STYLES = [
    { name: "Bold", icon: BoldIcon },
    { name: "Italic", icon: ItalicIcon },
    { name: "Underline", icon: UnderlineIcon },
];

const MAILS = [
    {
        from: "Maya",
        time: "09:41",
        subject: "Menu proofs",
        lines: [
            "Hi Sam, the new menu is ready to print.",
            "Can you check the prices by Monday?",
        ],
    },
    {
        from: "Leo",
        time: "08:15",
        subject: "Friday shift",
        lines: [
            "Could we swap on Friday, 8 January?",
            "I can take your Saturday in return.",
        ],
    },
    {
        from: "Nora",
        time: "Thu",
        subject: "Photos",
        lines: [
            "The photos from the dinner are in.",
            "I liked the long table ones most.",
        ],
    },
];

/*** Cards about mail. */
export const cards = {
    mailInbox: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-2 border-b p-4">
                        <InboxIcon className="size-5" />
                        <p className="flex-1 text-lg leading-6 font-semibold">
                            Inbox
                        </p>
                        <Badge variant="primary">3 new</Badge>
                    </div>
                    {INBOX.map(({ name, short, text, time, tone }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex items-center gap-3 border-b px-4 py-3 transition-colors duration-300",
                                step === index && "bg-secondary-accent",
                            )}
                        >
                            <Avatar>
                                <AvatarFallback className={tone}>
                                    {short}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{name}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <p className="text-xs text-muted-foreground">
                                    {time}
                                </p>
                                <span
                                    className={cn(
                                        "size-2 rounded-full bg-tone-2",
                                        index === 2 && "opacity-0",
                                    )}
                                />
                            </div>
                        </div>
                    ))}
                    <p className="flex items-center gap-2 px-4 py-3 text-xs text-muted-foreground">
                        <ArchiveIcon className="size-4" />
                        24 in the archive
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    openedMail: () => (
        <Tile className="border-0 bg-tone-7-accent p-3 dark:border dark:bg-card">
            <div className="space-y-3 rounded-lg bg-card p-4 text-foreground shadow-lg dark:bg-background">
                <div className="flex items-center gap-3">
                    <Avatar>
                        <AvatarFallback className="bg-tone-2-accent text-tone-2-dark">
                            DW
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <p className="font-semibold">Docs Writer</p>
                        <p className="text-xs text-muted-foreground">to you</p>
                    </div>
                    <StarIcon className="size-5 fill-tone-6 stroke-tone-6" />
                </div>
                <p className="text-lg leading-6 font-semibold">
                    A word on the guide
                </p>
                <p>
                    Hello! The first page now shows how to add a button in three
                    short steps.
                </p>
                <p className="flex items-center gap-2 rounded-md bg-muted-accent p-2 text-xs">
                    <PaperclipIcon className="size-4" />
                    first-page.md
                </p>
                <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                        <ReplyIcon className="size-4" />
                        Reply
                    </Button>
                    <Button size="sm" variant="outline">
                        Archive
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    newsletterIssue: () => (
        <Tile className="gap-0 p-0">
            <Picture number={39} isMoving className="h-28" />
            <div className="space-y-2 p-4">
                <div className="flex items-center gap-2">
                    <Badge variant="success-light">Issue 12</Badge>
                    <p className="text-xs text-muted-foreground">Monthly</p>
                </div>
                <p className="text-lg leading-6 font-semibold">
                    Garden of parts
                </p>
                {["A calmer date picker", "Dark theme, page by page"].map(
                    (title, index) => (
                        <p
                            key={title}
                            className="flex items-center gap-3 border-t pt-2"
                        >
                            <span className="text-2xl font-semibold text-tone-4-dark">
                                {index + 1}
                            </span>
                            {title}
                        </p>
                    ),
                )}
                <Button size="sm" className="w-full">
                    Read the issue
                </Button>
            </div>
        </Tile>
    ),
    eventInvitation: () => (
        <Tile className="relative h-84 border-0 p-0">
            <Picture number={30} isMoving className="absolute inset-0 h-full" />
            <div className="absolute inset-0 grid place-items-center p-6">
                <div className="w-full space-y-3 rounded-lg border bg-card p-4 text-center text-foreground shadow-lg">
                    <FlowerIcon
                        className={cn(
                            "mx-auto size-6 text-tone-9-dark",
                            MOVES.turn,
                        )}
                    />
                    <p className="text-xs text-muted-foreground">
                        You are invited to
                    </p>
                    <p className="text-2xl font-semibold">Spring release</p>
                    <div className="flex items-center justify-center gap-3 border-y py-2">
                        <p>Friday</p>
                        <p className="text-2xl font-semibold">21</p>
                        <p>March</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Button size="sm">Join</Button>
                        <Button size="sm" variant="outline">
                            Maybe
                        </Button>
                    </div>
                </div>
            </div>
        </Tile>
    ),
    draftMail: () => (
        <Steps count={4} start={3} every={1}>
            {(step) => (
                <div className="relative pt-4">
                    <div className="absolute inset-x-8 top-0 h-12 rounded-xl border bg-muted-accent" />
                    <div className="absolute inset-x-4 top-2 h-12 rounded-xl border bg-secondary-accent dark:bg-muted-accent" />
                    <Tile className="relative gap-2">
                        <div className="flex items-center justify-between">
                            <Badge variant="warn-light">Draft</Badge>
                            <p className="text-xs text-muted-foreground">
                                {step === 3 ? "Saved" : "Saving"}
                            </p>
                        </div>
                        <p className="border-b pb-2 font-semibold">
                            <span className="text-muted-foreground">To </span>
                            Theme Designer
                        </p>
                        <div className="h-16 space-y-2 pt-1">
                            <span className="block h-2 rounded-full bg-muted-accent" />
                            <span className="block h-2 w-5/6 rounded-full bg-muted-accent" />
                            <span className="flex items-center gap-1">
                                <span
                                    className="block h-2 flex-1 origin-left rounded-full bg-muted-accent transition-transform duration-300"
                                    style={{ scale: `${(step + 1) / 5} 1` }}
                                />
                                <span
                                    className={cn(
                                        "h-4 w-0.5 bg-primary",
                                        MOVES.blink,
                                    )}
                                />
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <Trash2Icon className="size-4 text-muted-foreground" />
                            <Button size="sm">
                                Send
                                <SendIcon className="size-4" />
                            </Button>
                        </div>
                    </Tile>
                </div>
            )}
        </Steps>
    ),
    mailRule: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="items-center gap-2 border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="w-full rounded-lg bg-card p-3 text-foreground dark:bg-muted-accent">
                        <p className="text-xs text-muted-foreground">
                            When the subject has
                        </p>
                        <p className="h-5 font-semibold">
                            {["guide", "error", "idea"][step]}
                        </p>
                    </div>
                    <ArrowDownIcon
                        className={cn(
                            "size-5 dark:text-tone-3-dark",
                            MOVES.float,
                        )}
                    />
                    <p className="font-semibold">Move it to</p>
                    <div className="grid w-full grid-cols-3 gap-2">
                        {FOLDERS.map(({ name, icon: Icon }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex flex-col items-center gap-1 rounded-lg border border-tone-3 py-2 transition-colors duration-300",
                                    step === index &&
                                        "bg-card dark:bg-muted-accent",
                                )}
                            >
                                <Icon className="size-5" />
                                <p className="text-xs font-semibold">{name}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    attachments: () => (
        <Tile>
            <p className="flex items-center justify-between text-lg leading-6 font-semibold">
                4 attachments
                <PaperclipIcon className="size-5" />
            </p>
            <div className="grid grid-cols-2 gap-2">
                {FILES.map(({ name, size, icon: Icon, tone }) => (
                    <div key={name} className="rounded-lg border p-2">
                        <div
                            className={cn(
                                "grid h-14 place-items-center rounded-md",
                                tone,
                                "dark:bg-muted-accent",
                            )}
                        >
                            <Icon className="size-6" />
                        </div>
                        <p className="pt-1 text-xs font-semibold">{name}</p>
                        <p className="text-xs text-muted-foreground">{size}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    unreadCount: () => (
        <Steps count={4} start={2} every={3}>
            {(step) => (
                <Split ratio="2:3">
                    <Tile look="secondary" className="items-center gap-0 p-3">
                        <MailIcon
                            className={cn(
                                "size-5 dark:text-secondary-dark",
                                MOVES.beat,
                            )}
                        />
                        <p className="text-4xl font-semibold">
                            {[5, 6, 7, 8][step]}
                        </p>
                        <p className="text-xs">unread</p>
                    </Tile>
                    <Tile className="justify-center gap-2 p-3">
                        {(
                            [
                                ["Team", "bg-tone-2", "w-3/4"],
                                ["Builds", "bg-tone-4", "w-1/2"],
                                ["News", "bg-tone-7", "w-1/4"],
                            ] as const
                        ).map(([name, tone, width]) => (
                            <div key={name} className="flex items-center gap-2">
                                <p className="w-12 text-xs">{name}</p>
                                <span className="h-2 flex-1 rounded-full bg-muted-accent">
                                    <span
                                        className={cn(
                                            "block h-full rounded-full",
                                            tone,
                                            width,
                                        )}
                                    />
                                </span>
                            </div>
                        ))}
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    welcomeMail: () => (
        <Tile className="relative h-64 border-0 p-0">
            <Picture
                number={115}
                isMoving
                className="absolute inset-0 h-full"
            />
            <div className="absolute inset-0 flex flex-col-reverse items-start justify-between bg-linear-to-b from-dark to-transparent p-4 text-light">
                <span className="flex w-fit items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground">
                    <MailIcon className="size-3" />
                    First letter
                </span>
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Welcome to your new site
                    </p>
                    <p>Start with one page and one button.</p>
                </div>
            </div>
        </Tile>
    ),
    weeklyLetters: () => (
        <Steps count={7} start={3} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-xs">Letters this week</p>
                            <p className="text-2xl font-semibold">86</p>
                        </div>
                        <FolderIcon className="size-5" />
                    </div>
                    <div className="flex h-28 items-end gap-2">
                        {WEEK.map(({ day, bar }, index) => (
                            <div
                                key={index}
                                className="flex flex-1 flex-col items-center gap-1"
                            >
                                <span
                                    className={cn(
                                        "w-full rounded-sm transition-colors duration-300",
                                        bar,
                                        step === index
                                            ? "bg-tone-6"
                                            : "bg-tone-2",
                                    )}
                                />
                                <p className="text-xs">{day}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    mailTemplates: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Pile>
                    <Split>
                        {TEMPLATES.map((name, index) => (
                            <Tile
                                key={name}
                                className={cn(
                                    "gap-2 border-2 p-2",
                                    index === step && "border-secondary",
                                )}
                            >
                                <div className="space-y-1.5 rounded-md bg-muted-accent p-2">
                                    {index === 0 ? (
                                        <Picture
                                            number={121}
                                            className="h-14 rounded-sm"
                                        />
                                    ) : (
                                        <div className="grid h-14 grid-cols-2 gap-1.5">
                                            <span className="rounded-sm bg-tone-10" />
                                            <span className="rounded-sm bg-tone-2" />
                                        </div>
                                    )}
                                    <span className="block h-1.5 w-3/4 rounded-full bg-muted" />
                                    <span className="block h-1.5 rounded-full bg-muted" />
                                    <span className="mx-auto block h-3 w-1/2 rounded-sm bg-primary" />
                                </div>
                                <p className="flex items-center justify-between text-xs font-semibold">
                                    {name}
                                    <CircleCheckIcon
                                        className={cn(
                                            "size-4 text-secondary-dark transition-opacity duration-300",
                                            index !== step && "opacity-0",
                                        )}
                                    />
                                </p>
                            </Tile>
                        ))}
                    </Split>
                    <Tile className="flex-row items-center justify-between p-3">
                        <p className="font-semibold">Pick a template</p>
                        <Button size="sm">Use it</Button>
                    </Tile>
                </Pile>
            )}
        </Steps>
    ),
    composeMail: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="space-y-2 border-b px-4 py-2">
                        <p className="flex items-center gap-2">
                            <span className="text-muted-foreground">To</span>
                            <Badge variant="secondary-light">
                                Theme Designer
                            </Badge>
                        </p>
                        <p className="font-semibold">New cover for the guide</p>
                    </div>
                    <div className="flex items-center justify-between border-b bg-muted-accent px-3 py-1.5">
                        <ToggleGroup
                            label="Text style"
                            value={[["Bold", "Italic", "Underline"][step]!]}
                            variant="secondary-ghost"
                        >
                            {STYLES.map(({ name, icon: Icon }) => (
                                <ToggleGroupItem
                                    key={name}
                                    value={name}
                                    size="icon-sm"
                                    aria-label={name}
                                >
                                    <Icon className="size-4" />
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                        <LinkIcon className="size-4" />
                        <ListIcon className="size-4" />
                        <PaperclipIcon className="size-4" />
                    </div>
                    <div className="space-y-2 p-3">
                        <p>Here is the photo for the first page.</p>
                        <div className="overflow-hidden rounded-lg border">
                            <Picture number={138} className="h-16" />
                            <p className="flex items-center justify-between px-3 py-1.5 text-xs">
                                <span className="font-semibold">
                                    cover.webp
                                </span>
                                <span className="text-muted-foreground">
                                    180 KB
                                </span>
                            </p>
                        </div>
                        <div className="flex items-center justify-between">
                            <ButtonGroup label="Send">
                                <Button size="sm">
                                    <SendIcon /> Send
                                </Button>
                                <Button size="icon-sm" aria-label="Send later">
                                    <ClockIcon />
                                </Button>
                            </ButtonGroup>
                            <Trash2Icon className="size-4 text-muted-foreground" />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    mailThread: () => (
        <Tile className="gap-2 p-3">
            <div className="flex items-center justify-between">
                <TileTitle title="Release notes" />
                <Badge variant="secondary-light">5</Badge>
            </div>
            <div className="flex items-center gap-2 rounded-lg border p-2">
                <Avatar size="sm">
                    <AvatarFallback>DW</AvatarFallback>
                </Avatar>
                <p className="min-w-0 grow truncate text-muted-foreground">
                    Here is the first draft
                </p>
                <span className="text-xs text-muted-foreground">Mon</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="grow border-t border-dashed" />
                <Button size="xs" variant="muted-light">
                    <ChevronsUpDownIcon /> 3 folded
                </Button>
                <span className="grow border-t border-dashed" />
            </div>
            <div className="space-y-2 rounded-lg border border-secondary p-3">
                <div className="flex items-center gap-2">
                    <Avatar size="sm">
                        <AvatarFallback>TD</AvatarFallback>
                    </Avatar>
                    <p className="grow font-semibold">Theme Designer</p>
                    <ReplyIcon
                        className={cn(
                            "size-4 text-secondary-dark",
                            MOVES.nudge,
                        )}
                    />
                </div>
                <p>The tokens are in. Ready to ship.</p>
                <Attachment layout="compact">
                    <AttachmentMedia>
                        <FileTextIcon />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>tokens.json</AttachmentTitle>
                    </AttachmentContent>
                </Attachment>
            </div>
        </Tile>
    ),
    mailClient: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <p className="flex items-center justify-between border-b px-3 py-2 font-semibold">
                        <span className="flex items-center gap-2">
                            <InboxIcon className="size-4" /> Inbox
                        </span>
                        <Badge size="sm" variant="primary">
                            3 new
                        </Badge>
                    </p>
                    <div className="grid grid-cols-[6rem_minmax(0,1fr)]">
                        <div className="divide-y border-r">
                            {MAILS.map(({ from, time, subject }, index) => (
                                <div
                                    key={from}
                                    className={cn(
                                        "p-2 text-xs transition-colors duration-300",
                                        index === step && "bg-tone-2-accent",
                                    )}
                                >
                                    <p className="flex justify-between font-semibold">
                                        {from}
                                        <span className="font-normal text-muted-foreground">
                                            {time}
                                        </span>
                                    </p>
                                    <p className="truncate text-muted-foreground">
                                        {subject}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="grid">
                            {MAILS.map(({ from, subject, lines }, index) => (
                                <div
                                    key={from}
                                    className={cn(
                                        "col-start-1 row-start-1 flex flex-col gap-2 p-3 transition-opacity duration-300",
                                        index !== step && "opacity-0",
                                    )}
                                >
                                    <p className="font-semibold">{subject}</p>
                                    <div className="flex items-center gap-2">
                                        <Avatar size="xs" label={from}>
                                            <AvatarFallback>
                                                {from.slice(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <p className="text-xs text-muted-foreground">
                                            {from} to you
                                        </p>
                                    </div>
                                    {lines.map((line) => (
                                        <p key={line} className="text-xs">
                                            {line}
                                        </p>
                                    ))}
                                    <Button
                                        size="xs"
                                        variant="outline"
                                        className="mt-auto self-start"
                                    >
                                        <ReplyIcon /> Reply
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
