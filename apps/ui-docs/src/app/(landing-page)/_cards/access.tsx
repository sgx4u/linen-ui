import {
    ArrowDownIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpIcon,
    BoldIcon,
    CheckIcon,
    ChevronRightIcon,
    CircleAlertIcon,
    DownloadIcon,
    FileTextIcon,
    FolderIcon,
    GridIcon,
    HomeIcon,
    ImageIcon,
    KeyboardIcon,
    LinkIcon,
    ListIcon,
    SettingsIcon,
    StarIcon,
    UserIcon,
    Volume2Icon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldControl,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

import { cn } from "linen-ui";

import { MOVES, SoundBars, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const SPOKEN = [
    "Publish, button",
    "Bold, toggle button, pressed",
    "Dark mode, switch, on",
];

const CELLS = [
    HomeIcon,
    FileTextIcon,
    FolderIcon,
    ImageIcon,
    LinkIcon,
    StarIcon,
    ListIcon,
    GridIcon,
    UserIcon,
    SettingsIcon,
];

/** The cell the focus is on, and the arrow that took it there. */
const WALK = [
    { cell: 1, key: 1 },
    { cell: 2, key: 3 },
    { cell: 7, key: 2 },
    { cell: 6, key: 0 },
];

const ARROWS = [ArrowLeftIcon, ArrowUpIcon, ArrowDownIcon, ArrowRightIcon];

const HEADINGS = [
    { level: "H1", text: "Button", indent: "" },
    { level: "H2", text: "Install", indent: "ml-6" },
    { level: "H2", text: "Variants", indent: "ml-6" },
    { level: "H3", text: "Outline", indent: "ml-12" },
    { level: "H3", text: "Ghost", indent: "ml-12" },
    { level: "H2", text: "Keyboard", indent: "ml-6" },
];

const CHECKS = [
    { name: "Every control has a name", count: 48 },
    { name: "Keyboard reaches all", count: 31 },
    { name: "Text contrast passes", count: 112 },
    { name: "Errors are linked", count: 9 },
];

/** Renders the classes of the ring a focused control has. */
function ring(isOn: boolean): string {
    return cn(
        "rounded-lg outline-2 outline-offset-2 transition-colors",
        isOn ? "outline-secondary" : "outline-transparent",
    );
}

const TEXT_SIZES = [
    { name: "Small", value: 20, type: "text-xs" },
    { name: "Default", value: 50, type: "text-sm" },
    { name: "Large", value: 85, type: "text-lg leading-6" },
];

const AVATAR_COLORS: Record<string, string> = {
    AN: "bg-tone-9-accent text-tone-9-dark",
    SA: "bg-tone-1-accent text-tone-1-dark",
    MA: "bg-tone-10-accent text-tone-10-dark",
    NO: "bg-tone-2-accent text-tone-2-dark",
    LE: "bg-tone-7-accent text-tone-7-dark",
    ME: "bg-primary text-primary-foreground",
};

/*** Cards about access. */
export const cards = {
    keyboardFocus: () => (
        <Steps count={4}>
            {(step) => (
                <Tile className="gap-3">
                    <div className="flex items-center justify-between">
                        <TileTitle title="Invite a writer" />
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <KeyboardIcon className="size-4" />
                            Tab moves
                        </span>
                    </div>
                    {["Name", "Email"].map((label, index) => (
                        <div key={label} className="relative">
                            <Input
                                aria-label={label}
                                defaultValue={
                                    index === 0
                                        ? "Docs Writer"
                                        : "writer@example.com"
                                }
                                readOnly
                                tabIndex={-1}
                                className={cn(
                                    "w-full pt-4 pb-0",
                                    ring(step === index),
                                )}
                            />
                            <span
                                className={cn(
                                    "absolute top-1 left-3 text-xs transition-colors",
                                    step === index
                                        ? "font-semibold text-secondary-dark"
                                        : "text-muted-foreground",
                                )}
                            >
                                {label}
                            </span>
                        </div>
                    ))}
                    <div
                        className={cn(
                            "flex items-center justify-between p-1",
                            ring(step === 2),
                        )}
                    >
                        <span>Can publish</span>
                        <Switch aria-label="Can publish" defaultChecked />
                    </div>
                    <Button className={cn("w-full", ring(step === 3))}>
                        Send invite
                    </Button>
                </Tile>
            )}
        </Steps>
    ),
    screenReader: () => (
        <Steps count={3}>
            {(step) => (
                <Tile look="primary">
                    <p className="flex items-center gap-2 font-semibold">
                        <Volume2Icon className="size-4" />
                        Screen reader
                    </p>
                    <div className="flex h-20 items-center justify-center gap-4 rounded-lg bg-card text-foreground dark:bg-muted-accent">
                        <Button size="sm" className={ring(step === 0)}>
                            Publish
                        </Button>
                        <Button
                            size="icon-sm"
                            variant="secondary-light"
                            aria-label="Bold"
                            className={ring(step === 1)}
                        >
                            <BoldIcon />
                        </Button>
                        <span className={cn("flex p-1", ring(step === 2))}>
                            <Switch aria-label="Dark mode" defaultChecked />
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <SoundBars className="shrink-0" />
                        <p className="truncate font-mono text-xs">
                            “{SPOKEN[step]}”
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    buttonContrast: () => (
        <Split>
            <Tile className="items-center gap-2 p-3">
                <div className="grid h-14 w-full place-items-center rounded-lg bg-muted-accent">
                    <Button
                        size="sm"
                        variant="muted"
                        className="text-muted-foreground"
                    >
                        Save page
                    </Button>
                </div>
                <p className="text-2xl font-semibold">4.6:1</p>
                <Badge variant="success-light">AA passes</Badge>
            </Tile>
            <Tile className="items-center gap-2 border-2 border-foreground p-3 dark:border-muted">
                <div className="grid h-14 w-full place-items-center rounded-lg border-2 border-foreground dark:border-muted">
                    <Button size="sm" className="font-semibold">
                        Save page
                    </Button>
                </div>
                <p className="text-2xl font-semibold">15:1</p>
                <Badge>High contrast</Badge>
            </Tile>
        </Split>
    ),
    displaySettings: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="gap-2">
                    <TileTitle title="Display and text" />
                    <div className="flex h-20 items-end gap-2 rounded-lg bg-muted-accent p-3">
                        <Avatar size="sm" label="Ana">
                            <AvatarFallback colors={[AVATAR_COLORS.AN!]}>
                                Ana
                            </AvatarFallback>
                        </Avatar>
                        <p
                            className={cn(
                                "rounded-xl rounded-bl-sm border bg-card px-3 py-1.5",
                                TEXT_SIZES[step]!.type,
                            )}
                        >
                            See you at seven!
                        </p>
                    </div>
                    <div className="flex items-center justify-between">
                        <span>Text size</span>
                        <span className="text-muted-foreground">
                            {TEXT_SIZES[step]!.name}
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs">A</span>
                        <Slider
                            label="Text size"
                            labelHidden
                            value={TEXT_SIZES[step]!.value}
                        />
                        <span className="text-lg">A</span>
                    </div>
                    {["Bold text", "Reduce motion", "High contrast"].map(
                        (name, index) => (
                            <div
                                key={name}
                                className="flex items-center justify-between border-t pt-2"
                            >
                                <span>{name}</span>
                                <Switch
                                    aria-label={name}
                                    defaultChecked={index === 1}
                                />
                            </div>
                        ),
                    )}
                </Tile>
            )}
        </Steps>
    ),
    arrowKeys: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="secondary">
                    <TileTitle title="One Tab stop" />
                    <div className="grid grid-cols-5 gap-1 rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent">
                        {CELLS.map((Icon, index) => (
                            <Button
                                key={index}
                                size="icon"
                                variant={
                                    index === WALK[step]!.cell
                                        ? "secondary"
                                        : "ghost"
                                }
                                aria-label="Cell"
                                className="w-full"
                            >
                                <Icon />
                            </Button>
                        ))}
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs dark:text-muted-foreground">
                            Arrows move inside
                        </span>
                        <div className="flex gap-1">
                            {ARROWS.map((Icon, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "grid size-8 place-items-center rounded-md border border-secondary-light transition-colors dark:border-border",
                                        index === WALK[step]!.key &&
                                            "bg-card text-foreground dark:bg-muted-light",
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                            ))}
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    fieldError: () => (
        <Tile className="gap-2">
            <Field>
                <FieldLabel>Page address</FieldLabel>
                <FieldControl>
                    <Input
                        state="danger"
                        defaultValue="docs/my page"
                        readOnly
                        tabIndex={-1}
                    />
                </FieldControl>
                <FieldError className="flex items-center gap-1.5">
                    <CircleAlertIcon className={`size-4 ${MOVES.beat}`} />
                    Use a dash, not a space.
                </FieldError>
            </Field>
            <div className="rounded-lg bg-muted-accent p-3 font-mono text-xs">
                <p>&lt;input aria-invalid</p>
                <p className="pl-4">
                    aria-describedby=
                    <span className="rounded-sm bg-danger-light text-danger-dark">
                        &quot;address-error&quot;
                    </span>
                </p>
                <p>/&gt;</p>
            </div>
        </Tile>
    ),
    textScale: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="border-0 bg-tone-10-accent dark:border dark:bg-card">
                    <div className="h-32 overflow-hidden rounded-lg bg-card p-3 dark:bg-muted-accent">
                        <div
                            className="flex w-40 origin-top-left flex-col items-start gap-1.5 transition-transform duration-500"
                            style={{ scale: [0.85, 1, 1.25][step] }}
                        >
                            <Badge variant="secondary-light">Guide</Badge>
                            <p className="text-lg leading-6 font-semibold">
                                Theme colors
                            </p>
                            <p className="text-muted-foreground">
                                Set them once.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-tone-10-dark dark:text-muted-foreground">
                        <span className="text-xs font-semibold">A</span>
                        <Slider
                            label="Text size"
                            labelHidden
                            value={[15, 50, 85][step]!}
                        />
                        <span className="text-2xl font-semibold">A</span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    pageOutline: () => (
        <Tile className="gap-1.5">
            <TileTitle title="Page outline" text="Headings a reader can jump" />
            {HEADINGS.map(({ level, text, indent }) => (
                <div
                    key={text}
                    className={cn("flex items-center gap-2", indent)}
                >
                    <Badge
                        variant={
                            level === "H1" ? "secondary" : "secondary-light"
                        }
                        radius="md"
                    >
                        {level}
                    </Badge>
                    <span className={cn(level === "H1" && "font-semibold")}>
                        {text}
                    </span>
                </div>
            ))}
            <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-success-accent p-2 text-success-dark">
                <CheckIcon className="size-4" />
                <span className="text-xs font-semibold">No level skipped</span>
            </div>
        </Tile>
    ),
    skipLink: () => (
        <Steps count={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-1.5 border-b bg-muted-accent px-3 py-2">
                        <span className="size-2 rounded-full bg-danger" />
                        <span className="size-2 rounded-full bg-warn" />
                        <span className="size-2 rounded-full bg-success" />
                        <span className="ml-2 grow rounded-md bg-card px-2 text-xs text-muted-foreground">
                            /docs/button
                        </span>
                    </div>
                    <div className="relative">
                        <div
                            className={cn(
                                "absolute top-2 left-2 z-1 transition-[translate,opacity] duration-500",
                                step === 1 && "-translate-y-2 opacity-0",
                            )}
                        >
                            <Button
                                size="sm"
                                variant="secondary"
                                className="shadow-lg"
                            >
                                Skip to content
                                <ArrowDownIcon />
                            </Button>
                        </div>
                        <div className="flex justify-end gap-2 border-b p-3">
                            {[0, 1, 2].map((item) => (
                                <span
                                    key={item}
                                    className="h-6 w-10 rounded-md bg-muted-accent"
                                />
                            ))}
                        </div>
                        <div className="p-3">
                            <div
                                className={cn(
                                    "flex flex-col gap-2 rounded-lg border-2 border-dashed p-2 transition-colors",
                                    step === 1 ? "border-secondary" : "",
                                )}
                            >
                                <Picture
                                    number={27}
                                    className="h-16 rounded-md"
                                />
                                <span className="h-2 w-3/4 rounded-full bg-muted" />
                                <span className="h-2 w-1/2 rounded-full bg-muted" />
                            </div>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    rightToLeft: () => (
        <Tile className="gap-2 border-0 bg-tone-3-accent p-3 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
            {(["ltr", "rtl"] as const).map((dir) => (
                <div key={dir} className="flex items-center gap-2">
                    <span className="w-6 text-xs font-semibold uppercase">
                        {dir}
                    </span>
                    <div
                        dir={dir}
                        className="flex grow items-center gap-2 rounded-lg bg-card p-2 text-foreground shadow-lg dark:bg-muted-accent"
                    >
                        <Avatar size="sm" label="Page Builder">
                            <AvatarFallback>PB</AvatarFallback>
                        </Avatar>
                        <span className="grow font-medium">
                            {dir === "ltr" ? "Next page" : "الصفحة التالية"}
                        </span>
                        <ChevronRightIcon
                            className={cn(
                                "size-4",
                                dir === "rtl" && "rotate-180",
                            )}
                        />
                    </div>
                </div>
            ))}
        </Tile>
    ),
    accessReport: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center gap-3 bg-success-accent p-4 text-success-dark dark:bg-muted-accent dark:text-foreground">
                <div className="relative grid place-items-center">
                    <Progress
                        shape="ring"
                        variant="success"
                        value={100}
                        label="Checks passed"
                        className="size-14"
                    />
                    <CheckIcon className="absolute size-6" />
                </div>
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        All checks pass
                    </p>
                    <p className="text-xs">Access report, docs site</p>
                </div>
            </div>
            <div className="flex flex-col px-4 py-2">
                {CHECKS.map(({ name, count }) => (
                    <div
                        key={name}
                        className="flex items-center gap-2 border-b py-2 last:border-0"
                    >
                        <CheckIcon className="size-4 text-success-dark" />
                        <span className="grow">{name}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {count}
                        </span>
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-2 px-4 pb-4">
                <Button size="sm" variant="outline" className="grow">
                    <DownloadIcon />
                    Report
                </Button>
                <KeyboardShortcut keys="mod+s" variant="filled" />
            </div>
        </Tile>
    ),
};
