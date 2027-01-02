import {
    BellIcon,
    BoldIcon,
    BookmarkIcon,
    CheckIcon,
    ChevronDownIcon,
    CopyIcon,
    EyeIcon,
    FileTextIcon,
    HeartIcon,
    ImageIcon,
    ItalicIcon,
    LeafIcon,
    LinkIcon,
    MousePointer2Icon,
    PencilIcon,
    PlusIcon,
    RocketIcon,
    SendIcon,
    ShareIcon,
    SunIcon,
    ThumbsUpIcon,
    Trash2Icon,
    UnderlineIcon,
    Undo2Icon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Progress } from "@/components/ui/progress";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";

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

const PARTS = [
    {
        name: "Button",
        state: "Stable",
        variant: "success-light",
        icon: MousePointer2Icon,
        look: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "Gallery",
        state: "New",
        variant: "secondary-light",
        icon: ImageIcon,
        look: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        name: "Heatmap",
        state: "Beta",
        variant: "warn-light",
        icon: SunIcon,
        look: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        name: "Old menu",
        state: "Removed",
        variant: "danger-light",
        icon: Trash2Icon,
        look: "bg-tone-8-accent text-tone-8-dark",
    },
] as const;

const QUICK = [
    {
        name: "Copy",
        key: "C",
        icon: CopyIcon,
        look: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "Share",
        key: "S",
        icon: ShareIcon,
        look: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        name: "Save",
        key: "D",
        icon: BookmarkIcon,
        look: "bg-tone-4-accent text-tone-4-dark",
    },
];

const DOCK = [PencilIcon, CopyIcon, ShareIcon, HeartIcon, Trash2Icon];

const WRITERS = [
    { name: "Docs Writer", look: "bg-tone-2-accent text-tone-2-dark" },
    { name: "Theme Designer", look: "bg-tone-4-accent text-tone-4-dark" },
    { name: "Page Builder", look: "bg-tone-7-accent text-tone-7-dark" },
];

/*** Cards about things to press. */
export const cards = {
    formatText: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="items-center">
                    <Toolbar label="Text format" variant="floating" size="sm">
                        {[BoldIcon, ItalicIcon, UnderlineIcon].map(
                            (Icon, index) => (
                                <Button
                                    key={index}
                                    size="icon-sm"
                                    variant={
                                        index === step ? "primary" : "ghost"
                                    }
                                    aria-label="Format"
                                >
                                    <Icon />
                                </Button>
                            ),
                        )}
                        <ToolbarSeparator />
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Link"
                        >
                            <LinkIcon />
                        </Button>
                    </Toolbar>
                    <div className="w-full">
                        <p className="text-lg leading-6 font-semibold">
                            Moss in the shade
                        </p>
                        <p className="text-muted-foreground">
                            It grows on stones and
                        </p>
                        <p className="text-muted-foreground">
                            <span
                                className={cn(
                                    "rounded-sm bg-secondary-accent px-1 text-foreground",
                                    step === 0 && "font-bold",
                                    step === 1 && "italic",
                                    step === 2 && "underline",
                                )}
                            >
                                holds the water
                            </span>
                            <span
                                className={`inline-block h-4 w-0.5 translate-y-1 bg-secondary ${MOVES.blink}`}
                            />{" "}
                            for days.
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    statusBadges: () => (
        <Tile className="gap-2">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Parts</p>
                <Badge variant="outline">v1.0.0</Badge>
            </div>
            {PARTS.map(({ name, state, variant, icon: Icon, look }) => (
                <div
                    key={name}
                    className="flex items-center gap-3 rounded-lg border p-2"
                >
                    <span
                        className={cn(
                            "grid size-8 place-items-center rounded-md",
                            look,
                        )}
                    >
                        <Icon className="size-4" />
                    </span>
                    <span className="grow font-medium">{name}</span>
                    <Badge variant={variant}>{state}</Badge>
                </div>
            ))}
        </Tile>
    ),
    followButton: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <Picture number={1} isMoving className="h-28" />
                    <div className="flex flex-col gap-3 px-4 pb-4">
                        <div className="relative -mt-4 flex">
                            {WRITERS.map(({ name, look }) => (
                                <Avatar
                                    key={name}
                                    size="sm"
                                    label={name}
                                    className="-mr-2 border-2 border-card"
                                >
                                    <AvatarFallback className={look}>
                                        {name}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                        <TileTitle
                            title="Release notes"
                            text="One short note for each version."
                        />
                        <div className="flex gap-2">
                            <Button
                                className="grow"
                                variant={step === 0 ? "primary" : "outline"}
                            >
                                {step === 0 ? (
                                    <BellIcon className={MOVES.sway} />
                                ) : (
                                    <CheckIcon />
                                )}
                                {step === 0 ? "Follow" : "Following"}
                            </Button>
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label="Share"
                            >
                                <ShareIcon />
                            </Button>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    addBlock: () => (
        <Split ratio="1:2">
            <Tile look="secondary" className="items-center justify-center">
                <PlusIcon
                    className={`size-8 ${MOVES.turn} dark:text-secondary-dark`}
                />
            </Tile>
            <Tile className="gap-2 p-3">
                <p className="font-semibold">Add a block</p>
                <div className="grid grid-cols-3 gap-2">
                    <span className="flex h-12 flex-col justify-center gap-1 rounded-md border border-dashed px-2">
                        <span className="h-1 rounded-full bg-foreground" />
                        <span className="h-1 rounded-full bg-muted" />
                        <span className="h-1 w-6 rounded-full bg-muted" />
                    </span>
                    <span className="grid h-12 place-items-center rounded-md bg-tone-3-accent text-tone-3-dark">
                        <ImageIcon className="size-5" />
                    </span>
                    <span className="grid h-12 place-items-center rounded-md border border-dashed">
                        <span className="h-3 w-10 rounded-full bg-secondary" />
                    </span>
                </div>
            </Tile>
        </Split>
    ),
    quickActions: () => (
        <Steps count={3} start={1} every={2}>
            {(step) => (
                <Split ratio="1:1:1">
                    {QUICK.map(({ name, key, icon: Icon, look }, index) => (
                        <Tile
                            key={name}
                            className={cn(
                                "items-center gap-2 border-0 px-2 py-3",
                                look,
                                "dark:border dark:bg-card",
                            )}
                        >
                            <span
                                className={cn(
                                    "grid size-10 place-items-center rounded-full bg-card shadow-lg transition-transform",
                                    index === step && "scale-110",
                                )}
                            >
                                <Icon className="size-5" />
                            </span>
                            <span className="font-semibold">{name}</span>
                            <span className="rounded-md bg-card px-2 text-xs text-foreground">
                                Ctrl {key}
                            </span>
                        </Tile>
                    ))}
                </Split>
            )}
        </Steps>
    ),
    iconDock: () => (
        <Steps count={5} start={1} every={2}>
            {(step) => (
                <Tile className="relative h-56 justify-end border-0 p-0">
                    <Picture number={10} className="absolute inset-0 h-full" />
                    <span className="absolute top-8 left-16 h-24 w-40 rounded-md border-2 border-dashed border-light">
                        {[
                            "-top-1 -left-1",
                            "-top-1 -right-1",
                            "-bottom-1 -left-1",
                            "-bottom-1 -right-1",
                        ].map((at) => (
                            <span
                                key={at}
                                className={`absolute size-2 rounded-full bg-light ${at}`}
                            />
                        ))}
                    </span>
                    <div className="relative m-3 flex justify-between rounded-full bg-card p-2 shadow-lg">
                        {DOCK.map((Icon, index) => (
                            <Button
                                key={index}
                                size="icon"
                                variant={index === step ? "primary" : "ghost"}
                                aria-label="Action"
                                className="rounded-full"
                            >
                                <Icon />
                            </Button>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    publishMenu: () => (
        <Tile className="gap-2">
            <ButtonGroup label="Publish" className="w-full">
                <Button className="grow">
                    <SendIcon /> Publish page
                </Button>
                <Button size="icon" aria-label="More">
                    <ChevronDownIcon />
                </Button>
            </ButtonGroup>
            <Steps count={3} every={2}>
                {(step) => (
                    <div className="flex flex-col gap-1 rounded-lg border p-1 shadow-lg">
                        {[
                            {
                                name: "Publish now",
                                hint: "Live at once",
                                icon: RocketIcon,
                            },
                            {
                                name: "Save draft",
                                hint: "Only you see it",
                                icon: BookmarkIcon,
                            },
                            {
                                name: "Preview",
                                hint: "In a new tab",
                                icon: EyeIcon,
                            },
                        ].map(({ name, hint, icon: Icon }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 rounded-md p-2 transition-colors",
                                    index === step && "bg-secondary-accent",
                                )}
                            >
                                <Icon className="size-4 text-secondary-dark" />
                                <div>
                                    <p className="font-medium">{name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {hint}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Steps>
        </Tile>
    ),
    commentReactions: () => (
        <Steps count={2} every={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-center gap-2">
                        <Avatar size="sm" label="Theme Designer">
                            <PictureSizes number={146}>
                                <AvatarImage
                                    src="/assets/images/nature/146.webp"
                                    alt=""
                                />
                            </PictureSizes>
                            <AvatarFallback>Theme Designer</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">Theme Designer</p>
                            <p className="text-xs text-muted-foreground">
                                on the color page
                            </p>
                        </div>
                    </div>
                    <p className="rounded-lg rounded-tl-none bg-muted-accent p-3">
                        The new green reads well in the dark theme.
                    </p>
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant={
                                step === 1
                                    ? "secondary-light"
                                    : "secondary-outline"
                            }
                            className="rounded-full"
                        >
                            <ThumbsUpIcon /> {4 + step}
                        </Button>
                        <Button
                            size="sm"
                            variant="danger-light"
                            className="rounded-full"
                        >
                            <HeartIcon className={MOVES.beat} /> 2
                        </Button>
                        <Button
                            size="sm"
                            variant="success-light"
                            className="rounded-full"
                        >
                            <LeafIcon /> 7
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    holdToDelete: () => (
        <Steps count={4} start={2} every={1}>
            {(step) => (
                <Split ratio="2:3">
                    <Tile className="items-center justify-center p-3">
                        <div className="relative grid place-items-center">
                            <Progress
                                shape="ring"
                                variant="danger"
                                value={[0, 35, 70, 100][step]!}
                                label="Held"
                                className="size-20"
                            />
                            <Trash2Icon className="absolute size-6 text-danger-dark" />
                        </div>
                    </Tile>
                    <Pile>
                        <Tile className="justify-center border-0 bg-tone-8-accent p-3 text-tone-8-dark dark:border dark:bg-card dark:text-foreground">
                            <p className="font-semibold">Hold to delete</p>
                            <p className="text-xs">No slip of the finger</p>
                        </Tile>
                        <Tile className="flex-row items-center gap-2 p-3">
                            <FileTextIcon className="size-4" />
                            <span className="text-xs">old-page.mdx</span>
                        </Tile>
                    </Pile>
                </Split>
            )}
        </Steps>
    ),
    undoDelete: () => (
        <div className="flex flex-col items-center">
            <Tile look="primary" className="w-full flex-row items-center p-4">
                <Trash2Icon className="size-5 shrink-0" />
                <div className="grow">
                    <p className="font-semibold">Page deleted</p>
                    <div className="h-1 overflow-hidden rounded-full bg-muted">
                        <Steps count={5} every={1}>
                            {(step) => (
                                <div
                                    className="h-full origin-left bg-secondary transition-transform duration-1000 ease-linear"
                                    style={{
                                        scale: `${[0.8, 0.6, 0.4, 0.2, 1][step]} 1`,
                                    }}
                                />
                            )}
                        </Steps>
                    </div>
                </div>
                <Button size="sm" variant="secondary">
                    <Undo2Icon /> Undo
                </Button>
            </Tile>
            <span className="h-2 w-64 rounded-b-xl border border-t-0 bg-card" />
            <span className="h-2 w-52 rounded-b-xl border border-t-0 bg-card" />
        </div>
    ),
};
