import {
    ArchiveIcon,
    CheckIcon,
    CircleAlertIcon,
    CircleDashedIcon,
    FilePlusIcon,
    RefreshCwIcon,
    Trash2Icon,
    WifiIcon,
    WifiOffIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Empty,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";
import { Loader } from "@/components/ui/loader";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const WRITER = {
    name: "Docs Writer",
    look: "bg-tone-2-accent text-tone-2-dark",
};

const DESIGNER = {
    name: "Theme Designer",
    look: "bg-tone-4-accent text-tone-4-dark",
};

const BUILDER = {
    name: "Page Builder",
    look: "bg-tone-7-accent text-tone-7-dark",
};

const LOG = [
    { text: "Read the pages", time: "0.4s" },
    { text: "Check the types", time: "6.1s" },
    { text: "Build the styles", time: "1.2s" },
    { text: "Write the site", time: "3.8s" },
];

const NEWS = [
    {
        who: DESIGNER,
        title: "New colors are ready",
        text: "Theme, 2 min ago",
        unread: true,
        picked: true,
    },
    {
        who: BUILDER,
        title: "Table needs a look",
        text: "Review, 1 hour ago",
        unread: true,
        picked: true,
    },
    {
        who: WRITER,
        title: "Guide is published",
        text: "Docs, yesterday",
        unread: false,
        picked: false,
    },
    {
        who: DESIGNER,
        title: "Icons were updated",
        text: "Theme, Monday",
        unread: true,
        picked: false,
    },
];

/** Renders the avatar of a role. */
function Person({ who }: { who: typeof WRITER }) {
    return (
        <Avatar size="sm" label={who.name}>
            <AvatarFallback className={who.look}>{who.name}</AvatarFallback>
        </Avatar>
    );
}

/*** Cards about states. */
export const cards = {
    loadingSkeleton: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="p-0">
                    <div className="grid *:[grid-area:1/1]">
                        <div
                            className={cn(
                                "transition-opacity duration-500",
                                step === 1 && "opacity-0",
                            )}
                        >
                            <Picture number={29} className="h-36" />
                            <div className="flex flex-col gap-3 p-4">
                                <TileTitle
                                    title="Spring theme"
                                    text="Soft pinks for a calm page."
                                />
                                <div className="flex items-center gap-2">
                                    <Person who={DESIGNER} />
                                    <span className="grow font-medium">
                                        Theme Designer
                                    </span>
                                    <Badge variant="success-light">Ready</Badge>
                                </div>
                            </div>
                        </div>
                        <div
                            className={cn(
                                "bg-card transition-opacity duration-500",
                                step === 0 && "opacity-0",
                            )}
                        >
                            <Skeleton
                                shape="block"
                                className="h-36 rounded-none"
                            />
                            <div className="flex flex-col gap-3 p-4">
                                <div className="flex h-11 flex-col justify-center gap-2">
                                    <Skeleton className="w-32" />
                                    <Skeleton className="h-3 w-48" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Skeleton
                                        shape="circle"
                                        className="size-8"
                                    />
                                    <span className="grow">
                                        <Skeleton className="w-28" />
                                    </span>
                                    <Skeleton className="h-5 w-14 rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    emptyPages: () => (
        <Tile>
            <div className="flex items-center justify-between gap-2">
                <p className="text-lg leading-6 font-semibold">Pages</p>
                <Badge variant="outline">0</Badge>
            </div>
            <Empty className="rounded-lg border border-dashed p-4">
                <EmptyIcon
                    className={`rounded-full bg-tone-10-accent p-3 text-tone-10-dark ${MOVES.float}`}
                >
                    <FilePlusIcon />
                </EmptyIcon>
                <EmptyTitle>No pages yet</EmptyTitle>
                <EmptyDescription>Start from a blank page.</EmptyDescription>
                <Button size="sm">New page</Button>
            </Empty>
        </Tile>
    ),
    loadError: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="items-center gap-2 border-0 bg-tone-8-accent text-center text-tone-8-dark dark:border dark:bg-card dark:text-foreground">
                    <span className="grid size-12 place-items-center rounded-full bg-card shadow-lg dark:bg-muted-accent">
                        <CircleAlertIcon className="size-6 dark:text-tone-8-dark" />
                    </span>
                    <p className="text-lg leading-6 font-semibold">
                        Preview did not load
                    </p>
                    <p className="rounded-md bg-card px-2 py-1 font-mono text-xs dark:bg-muted-accent">
                        GET /preview timed out
                    </p>
                    <div className="flex gap-2">
                        <Button size="sm" variant="danger">
                            <RefreshCwIcon
                                className={cn(step === 1 && "animate-spin")}
                            />
                            <span className="w-16">
                                {step === 1 ? "Retrying" : "Try again"}
                            </span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="bg-card dark:bg-muted-accent"
                        >
                            Details
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    offlineMode: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div
                        className={cn(
                            "flex items-center gap-2 px-4 py-3 font-semibold transition-colors",
                            step === 0
                                ? "bg-warn-accent text-warn-dark"
                                : "bg-success-accent text-success-dark",
                        )}
                    >
                        {step === 0 ? (
                            <WifiOffIcon className="size-4" />
                        ) : (
                            <WifiIcon className="size-4" />
                        )}
                        <span className="grow">
                            {step === 0 ? "You are offline" : "Back online"}
                        </span>
                        <span className="text-xs font-normal">
                            {step === 0 ? "Edits are kept" : "All sent"}
                        </span>
                    </div>
                    {["Button page", "Color tokens", "Release notes"].map(
                        (name, index) => (
                            <div
                                key={name}
                                className="flex items-center gap-2 border-t px-4 py-3"
                            >
                                <span className="grow font-medium">{name}</span>
                                <Badge
                                    variant={
                                        step === 1 || index === 2
                                            ? "success-light"
                                            : "muted-light"
                                    }
                                    className="w-20"
                                >
                                    {step === 1 || index === 2
                                        ? "Synced"
                                        : "Queued"}
                                </Badge>
                            </div>
                        ),
                    )}
                </Tile>
            )}
        </Steps>
    ),
    autosave: () => (
        <Steps count={3} start={2} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-2 border-b bg-muted-accent px-3 py-2">
                        <span className="grow font-mono text-xs font-medium">
                            button.mdx
                        </span>
                        <Badge
                            variant={
                                (
                                    [
                                        "warn-light",
                                        "secondary-light",
                                        "success-light",
                                    ] as const
                                )[step]
                            }
                            className="w-24"
                        >
                            {step === 0 && <CircleDashedIcon />}
                            {step === 1 && <Loader />}
                            {step === 2 && <CheckIcon />}
                            {["Edited", "Saving", "Saved"][step]}
                        </Badge>
                        <Person who={WRITER} />
                    </div>
                    <div className="flex flex-col gap-2 p-4">
                        <p className="text-lg leading-6 font-semibold">
                            # Button
                        </p>
                        <p>
                            A button starts an action
                            <span
                                className={`ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-secondary ${MOVES.blink}`}
                            />
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    buildProgress: () => (
        <Steps count={5} start={2} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center gap-2">
                        <p className="grow text-lg leading-6 font-semibold">
                            Building docs
                        </p>
                        <span className="text-2xl font-semibold tabular-nums">
                            {[10, 30, 55, 80, 100][step]}%
                        </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-card dark:bg-muted-light">
                        <div
                            className="h-full origin-left bg-success transition-transform duration-1000"
                            style={{
                                scale: `${[0.1, 0.3, 0.55, 0.8, 1][step]} 1`,
                            }}
                        />
                    </div>
                    <div className="flex flex-col gap-3 rounded-lg bg-card p-3 font-mono text-xs text-foreground dark:bg-muted-accent">
                        {LOG.map(({ text, time }, index) => (
                            <div key={text} className="flex items-center gap-2">
                                <span className="grid size-4 place-items-center">
                                    {index < step ? (
                                        <CheckIcon className="size-4 text-success-dark" />
                                    ) : index === step ? (
                                        <Loader className="text-base" />
                                    ) : (
                                        <CircleDashedIcon className="size-4 text-muted-foreground" />
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        "grow",
                                        index > step && "text-muted-foreground",
                                    )}
                                >
                                    {text}
                                </span>
                                <span
                                    className={cn(
                                        "text-muted-foreground",
                                        index >= step && "opacity-0",
                                    )}
                                >
                                    {time}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs">Runs on every save</span>
                        <Button size="sm" variant="secondary">
                            {step === 4 ? "Open site" : "Stop build"}
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    unreadInbox: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="gap-1 p-2">
                    <div className="flex items-center justify-between gap-2 p-2">
                        <p className="text-lg leading-6 font-semibold">Inbox</p>
                        <Badge variant="secondary" className="w-20">
                            {step === 0 ? "3 unread" : "1 unread"}
                        </Badge>
                    </div>
                    {NEWS.map(({ who, title, text, unread, picked }) => {
                        const isUnread = unread && !(step === 1 && picked);

                        return (
                            <div
                                key={title}
                                className={cn(
                                    "flex items-center gap-2 rounded-lg p-2 transition-colors",
                                    picked && "bg-secondary-accent",
                                )}
                            >
                                <Checkbox
                                    defaultChecked={picked}
                                    aria-label={title}
                                />
                                <Person who={who} />
                                <div className="min-w-0 grow">
                                    <p
                                        className={cn(
                                            "truncate",
                                            isUnread
                                                ? "font-semibold"
                                                : "text-muted-foreground",
                                        )}
                                    >
                                        {title}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {text}
                                    </p>
                                </div>
                                <span
                                    className={cn(
                                        "size-2 shrink-0 rounded-full bg-secondary transition-opacity",
                                        !isUnread && "opacity-0",
                                    )}
                                />
                            </div>
                        );
                    })}
                    <div className="flex items-center gap-1 rounded-xl bg-primary p-1.5 pl-3 text-primary-foreground shadow-lg dark:bg-muted-accent dark:text-foreground">
                        <span className="grow font-medium whitespace-nowrap">
                            2 selected
                        </span>
                        <Button size="sm" variant="secondary">
                            <CheckIcon />
                            Mark read
                        </Button>
                        {[ArchiveIcon, Trash2Icon].map((Icon, index) => (
                            <Button
                                key={index}
                                size="icon-sm"
                                className="dark:bg-muted-light dark:text-foreground"
                                aria-label="Action"
                            >
                                <Icon />
                            </Button>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    allPassed: () => (
        <Split ratio="3:2">
            <Tile className="items-center justify-center gap-2 border-0 bg-tone-4-accent p-3 text-center text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                <span
                    className={`grid size-12 place-items-center rounded-full bg-card shadow-lg dark:bg-success-accent dark:text-success-dark ${MOVES.beat}`}
                >
                    <CheckIcon className="size-6 dark:text-tone-4-dark" />
                </span>
                <p className="text-lg leading-6 font-semibold">All passed</p>
                <p className="text-xs">Ready to publish</p>
            </Tile>
            <Pile>
                <Tile className="gap-0 p-3">
                    <span className="text-2xl font-semibold">48</span>
                    <span className="text-xs text-muted-foreground">
                        tests green
                    </span>
                </Tile>
                <Tile className="gap-1.5 p-3">
                    <span className="text-xs font-medium">96% covered</span>
                    <Progress
                        size="sm"
                        variant="success"
                        value={96}
                        label="Coverage"
                    />
                </Tile>
            </Pile>
        </Split>
    ),
};
