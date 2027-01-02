import {
    ArchiveIcon,
    ArrowDownIcon,
    CheckIcon,
    CloudIcon,
    DownloadIcon,
    FileIcon,
    FileImageIcon,
    FileTextIcon,
    FolderIcon,
    FolderOpenIcon,
    LinkIcon,
    MonitorIcon,
    SmartphoneIcon,
    Trash2Icon,
    UploadCloudIcon,
    UploadIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
} from "@/components/ui/description-list";
import { Progress } from "@/components/ui/progress";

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

const RECENT = [
    {
        name: "guide.pdf",
        size: "1.8 MB",
        icon: FileTextIcon,
        tone: "bg-tone-8-accent text-tone-8-dark",
    },
    {
        name: "hills.webp",
        size: "640 KB",
        icon: FileImageIcon,
        tone: "bg-tone-4-accent text-tone-4-dark",
    },
    {
        name: "theme.json",
        size: "6 KB",
        icon: FileIcon,
        tone: "bg-tone-6-accent text-tone-6-dark",
    },
    {
        name: "icons.zip",
        size: "2.4 MB",
        icon: ArchiveIcon,
        tone: "bg-tone-10-accent text-tone-10-dark",
    },
];

const FOLDERS = [
    {
        name: "elements",
        count: "119 files",
        back: "bg-tone-2-dark",
        front: "bg-tone-2-accent text-tone-2-dark dark:bg-muted-light",
    },
    {
        name: "modules",
        count: "84 files",
        back: "bg-tone-10-dark",
        front: "bg-tone-10-accent text-tone-10-dark dark:bg-muted-light",
    },
    {
        name: "styles",
        count: "12 files",
        back: "bg-tone-7-dark",
        front: "bg-tone-7-accent text-tone-7-dark dark:bg-muted-light",
    },
    {
        name: "pictures",
        count: "150 files",
        back: "bg-tone-3-dark",
        front: "bg-tone-3-accent text-tone-3-dark dark:bg-muted-light",
    },
];

const TREE = [
    { name: "components", depth: 0, folder: true },
    { name: "button", depth: 1, folder: true },
    { name: "button.tsx", depth: 2 },
    { name: "index.ts", depth: 2 },
    { name: "card", depth: 1, folder: true },
    { name: "card.tsx", depth: 2 },
    { name: "styles", depth: 0, folder: true },
    { name: "globals.css", depth: 1 },
];

const VERSIONS = [
    { name: "Version 4", text: "New colors", tone: "bg-tone-4" },
    { name: "Version 3", text: "Wider table", tone: "bg-tone-2" },
    { name: "Version 2", text: "Added pictures", tone: "bg-tone-6" },
    { name: "Version 1", text: "First draft", tone: "bg-muted-foreground" },
];

const PEOPLE = [
    { name: "Docs Writer", picture: 97, role: "Can edit" },
    { name: "Theme Designer", picture: 140, role: "Can view" },
];

const PARTS = [
    { name: "Pictures", size: "2.1 GB", share: 42, tone: "text-tone-3-dark" },
    { name: "Videos", size: "0.8 GB", share: 16, tone: "text-tone-9-dark" },
    { name: "Docs", size: "0.3 GB", share: 6, tone: "text-tone-6-dark" },
];

const DAYS = Array.from({ length: 28 }, (_, index) => index);

const FACTS = [
    ["Size", "640 KB"],
    ["Pixels", "2400 x 1600"],
    ["Used on", "Home, Blog"],
];

/** `picked` has the steps in which the row is selected. */
const OLD = [
    { name: "old-mockups.zip", size: 640, picked: [0, 1, 2, 3] },
    { name: "demo-video.mp4", size: 480, picked: [1, 2, 3] },
    { name: "draft-icons.svg", size: 120, picked: [2, 3] },
    { name: "backup.json", size: 80, picked: [3] },
];

const KITS_FOLDERS = [
    { name: "Product photos", items: "128 items", look: "text-tone-2-dark" },
    { name: "Contracts", items: "24 items", look: "text-tone-7-dark" },
    { name: "Spring menu", items: "9 items", look: "text-tone-4-dark" },
];

/** Renders the initials of people, each over the one before. */
function Faces({ names }: { names: string[] }) {
    return (
        <span className="flex -space-x-1">
            {names.map((name) => (
                <Avatar
                    key={name}
                    size="xs"
                    label={name}
                    className="border border-card"
                >
                    <AvatarFallback>
                        {name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
            ))}
        </span>
    );
}

/*** Cards about files. */
export const cards = {
    dropUpload: () => (
        <Steps count={4} start={2}>
            {(step) => (
                <Tile>
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-secondary bg-secondary-accent p-4 text-center dark:bg-muted-accent">
                        <div className="flex h-20 items-center justify-center">
                            {[15, 97, 140].map((number, index) => (
                                <Picture
                                    key={number}
                                    number={number}
                                    className={`size-16 rounded-lg border-2 border-card shadow-md ${["-me-4 -rotate-12", "z-10 size-20", "-ms-4 rotate-12"][index]}`}
                                />
                            ))}
                        </div>
                        <p>
                            <span className="font-semibold text-secondary-dark">
                                Drop pictures
                            </span>{" "}
                            or pick them
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <UploadCloudIcon
                            className={`size-5 text-secondary-dark ${MOVES.float}`}
                        />
                        <div className="flex-1 space-y-1.5">
                            <p className="flex justify-between text-xs">
                                <span className="font-semibold">
                                    beach.webp
                                </span>
                                {[12, 46, 78, 100][step]}%
                            </p>
                            <Progress
                                value={[12, 46, 78, 100][step]!}
                                size="sm"
                                variant="secondary"
                                label="beach.webp"
                            />
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    fileTransfer: () => (
        <Steps count={5} start={2} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center justify-between">
                        <span className="flex size-12 items-center justify-center rounded-xl bg-tone-2-accent text-tone-2-dark">
                            <MonitorIcon className="size-6" />
                        </span>
                        <span className="flex gap-2">
                            {[0, 1, 2, 3, 4].map((dot) => (
                                <span
                                    key={dot}
                                    className={cn(
                                        "size-2 rounded-full transition-colors duration-500",
                                        dot <= step
                                            ? "bg-tone-1"
                                            : "bg-muted-foreground dark:bg-muted",
                                    )}
                                />
                            ))}
                        </span>
                        <span className="flex size-12 items-center justify-center rounded-xl bg-tone-10-accent text-tone-10-dark">
                            <SmartphoneIcon className="size-6" />
                        </span>
                    </div>
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="font-semibold">previews.zip</p>
                            <p className="text-xs">Laptop to phone, 24 MB</p>
                        </div>
                        <p className="text-3xl font-semibold tabular-nums">
                            {[8, 34, 62, 87, 100][step]}%
                        </p>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted-foreground dark:bg-muted">
                        <div
                            className="h-full origin-left bg-tone-1 transition-transform duration-700"
                            style={{
                                scale: `${[0.08, 0.34, 0.62, 0.87, 1][step]} 1`,
                            }}
                        />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    recentFiles: () => (
        <Steps count={4} start={1} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between border-b bg-secondary-accent p-4 dark:bg-muted-accent">
                        <TileTitle title="Recent files" />
                        <Badge variant="secondary">4 new</Badge>
                    </div>
                    <div className="p-2">
                        {RECENT.map(({ name, size, icon: Icon, tone }, row) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg p-2 transition-colors duration-500",
                                    row === step && "bg-muted-accent",
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex size-10 items-center justify-center rounded-lg",
                                        tone,
                                    )}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <div className="flex-1">
                                    <p className="font-medium">{name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {size}
                                    </p>
                                </div>
                                <ArrowDownIcon className="size-4 text-muted-foreground" />
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    folderGrid: () => (
        <Tile className="grid grid-cols-2 gap-x-4 gap-y-3">
            {FOLDERS.map(({ name, count, back, front }, index) => (
                <div key={name} className="pt-2">
                    <div className="relative h-20">
                        <span
                            className={cn(
                                "absolute inset-x-0 top-0 bottom-2 rounded-lg",
                                back,
                            )}
                        />
                        <span
                            className={cn(
                                "absolute -top-2 left-0 h-4 w-12 rounded-t-lg",
                                back,
                            )}
                        />
                        <span
                            className={cn(
                                "absolute top-1.5 right-3 h-12 w-16 rotate-6 rounded-sm border bg-card",
                                index === 0 && MOVES.float,
                            )}
                        />
                        <div
                            className={cn(
                                "absolute inset-x-0 bottom-0 flex h-14 flex-col justify-center rounded-lg px-3 shadow-md",
                                front,
                            )}
                        >
                            <p className="font-semibold">{name}</p>
                            <p className="text-xs">{count}</p>
                        </div>
                    </div>
                </div>
            ))}
        </Tile>
    ),
    storageSpace: () => (
        <Split ratio="3:2">
            <Tile className="items-center p-3">
                <div className="relative size-32">
                    <svg viewBox="0 0 36 36" className="size-full -rotate-90">
                        <circle
                            cx="18"
                            cy="18"
                            r="15"
                            fill="none"
                            strokeWidth="5"
                            className="stroke-muted-accent"
                        />
                        {PARTS.map(({ name, share, tone }, index) => (
                            <circle
                                key={name}
                                cx="18"
                                cy="18"
                                r="15"
                                fill="none"
                                strokeWidth="5"
                                stroke="currentColor"
                                pathLength="100"
                                strokeDasharray={`${share - 1} 100`}
                                strokeDashoffset={
                                    -PARTS.slice(0, index).reduce(
                                        (sum, part) => sum + part.share,
                                        0,
                                    )
                                }
                                className={tone}
                            />
                        ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-2xl font-semibold">3.2</p>
                        <p className="text-xs text-muted-foreground">of 5 GB</p>
                    </div>
                </div>
                <p className="font-semibold">Your space</p>
            </Tile>
            <Pile>
                {PARTS.map(({ name, size, tone }) => (
                    <Tile key={name} className="justify-center gap-0 p-3">
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span
                                className={cn(
                                    "size-2 rounded-full bg-current",
                                    tone,
                                )}
                            />
                            {name}
                        </p>
                        <p className="font-semibold">{size}</p>
                    </Tile>
                ))}
            </Pile>
        </Split>
    ),
    filePreview: () => (
        <Split ratio="2:3">
            <Picture
                number={42}
                isMoving
                className="h-full rounded-xl shadow-lg"
            />
            <Tile>
                <div>
                    <p className="font-semibold">cover.webp</p>
                    <p className="text-muted-foreground">1200 x 675</p>
                </div>
                <p className="text-xs text-success-dark">Added</p>
            </Tile>
        </Split>
    ),
    fileTree: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile look="secondary" className="p-2">
                    <div className="flex items-center gap-2 px-2 pt-1.5">
                        <FolderOpenIcon className="size-5 dark:text-tone-7-dark" />
                        <p className="text-lg leading-6 font-semibold">src</p>
                        <span className="ms-auto text-xs dark:text-muted-foreground">
                            8 items
                        </span>
                    </div>
                    <div className="rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent">
                        {TREE.map(({ name, depth, folder }, row) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex h-7 items-center rounded-md px-2 transition-colors duration-500",
                                    row === [2, 5, 7][step] &&
                                        "bg-secondary-accent font-medium text-secondary-dark",
                                )}
                            >
                                {Array.from({ length: depth }, (_, level) => (
                                    <span
                                        key={level}
                                        className="ms-1.5 me-3 h-7 border-s"
                                    />
                                ))}
                                {folder ? (
                                    <FolderOpenIcon className="me-2 size-4 text-tone-7-dark" />
                                ) : (
                                    <FileIcon className="me-2 size-4 text-muted-foreground" />
                                )}
                                {name}
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    documentPages: () => (
        <Tile className="items-center gap-3 border-0 bg-tone-6-accent text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
            <div className="relative h-56 w-44">
                <span className="absolute inset-0 rotate-6 rounded-md border bg-card shadow-md dark:bg-background" />
                <span className="absolute inset-0 -rotate-3 rounded-md border bg-card shadow-md dark:bg-background" />
                <div className="absolute inset-0 flex flex-col gap-2 rounded-md border bg-card p-3 shadow-lg dark:bg-background">
                    <span className="h-2 w-2/3 rounded-full bg-foreground" />
                    <Picture
                        number={124}
                        isMoving
                        className="h-24 rounded-sm"
                    />
                    {["w-full", "w-full", "w-5/6", "w-full", "w-1/2"].map(
                        (width, line) => (
                            <span
                                key={line}
                                className={cn(
                                    "h-1.5 rounded-full bg-muted-accent",
                                    width,
                                )}
                            />
                        ),
                    )}
                </div>
            </div>
            <div className="flex w-full items-center justify-between">
                <p className="font-semibold">flower-guide.pdf</p>
                <p className="text-xs">Page 1 of 3</p>
            </div>
        </Tile>
    ),
    versionHistory: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile>
                    <TileTitle title="page.json" text="Every save is kept" />
                    <div>
                        {VERSIONS.map(({ name, text, tone }, row) => (
                            <div key={name} className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <span
                                        className={cn(
                                            "mt-1.5 size-3 rounded-full transition-transform duration-500",
                                            tone,
                                            row === step && "scale-150",
                                        )}
                                    />
                                    {row < 3 && (
                                        <span className="grow border-s" />
                                    )}
                                </div>
                                <div className="flex flex-1 items-baseline justify-between pb-3">
                                    <p className="font-medium">{text}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {name}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    shareFile: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <TileTitle title="Share theme.json" />
                    <div className="space-y-3 rounded-lg bg-card p-3 text-foreground dark:bg-muted-accent">
                        {PEOPLE.map(({ name, picture, role }) => (
                            <div key={name} className="flex items-center gap-2">
                                <Avatar size="sm">
                                    <PictureSizes number={picture}>
                                        <AvatarImage
                                            alt=""
                                            src={`/assets/images/nature/${picture}.webp`}
                                        />
                                    </PictureSizes>
                                </Avatar>
                                <p className="flex-1 font-medium">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {role}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-card p-1 ps-3 text-foreground dark:bg-muted-accent">
                        <LinkIcon className="size-4 shrink-0" />
                        <p className="flex-1 text-xs">docs/share/theme</p>
                        <span className="flex w-20 items-center justify-center gap-1 rounded-full bg-primary py-1.5 text-xs font-semibold text-primary-foreground">
                            {step === 1 && <CheckIcon className="size-3" />}
                            {step === 1 ? "Copied" : "Copy"}
                        </span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    fileDownload: () => (
        <Steps count={5} start={3} every={2}>
            {(step) => (
                <Tile className="flex-row items-center border-0 bg-tone-4-accent text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="relative flex size-16 items-center justify-center">
                        <svg
                            viewBox="0 0 36 36"
                            className="absolute size-full -rotate-90"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                        >
                            <circle
                                cx="18"
                                cy="18"
                                r="16"
                                className="stroke-card"
                            />
                            <circle
                                cx="18"
                                cy="18"
                                r="16"
                                pathLength="100"
                                strokeLinecap="round"
                                strokeDasharray={`${[10, 35, 55, 72, 100][step]} 100`}
                            />
                        </svg>
                        {step === 4 ? (
                            <CheckIcon className="size-6 dark:text-tone-4-dark" />
                        ) : (
                            <ArrowDownIcon
                                className={cn(
                                    "size-6 dark:text-tone-4-dark",
                                    MOVES.float,
                                )}
                            />
                        )}
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold">fonts.zip</p>
                        <p className="text-xs">
                            {step === 4 ? "Saved to Downloads" : "Downloading"}
                        </p>
                    </div>
                    <p className="w-14 text-end text-2xl font-semibold tabular-nums">
                        {[10, 35, 55, 72, 100][step]}%
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    requiredDocuments: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-2">
                    <div>
                        <p className="text-lg leading-6 font-semibold">
                            Your documents
                        </p>
                        <p className="text-xs text-muted-foreground">
                            For the flat on Garden Street, 2 of 3 added
                        </p>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border p-2">
                        <span className="grid size-9 place-items-center rounded-md bg-tone-4-accent text-tone-4-dark">
                            <CheckIcon className="size-5" />
                        </span>
                        <p className="flex-1">
                            <span className="block font-medium">Passport</span>
                            <span className="text-xs text-success-dark">
                                Approved
                            </span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border p-2">
                        <span className="grid size-9 place-items-center rounded-md bg-tone-2-accent text-tone-2-dark">
                            <FileTextIcon className="size-5" />
                        </span>
                        <div className="flex-1 space-y-1">
                            <p className="flex justify-between font-medium">
                                Payslip.pdf
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {[62, 81, 94][step]}%
                                </span>
                            </p>
                            <Progress
                                label="Payslip upload"
                                size="sm"
                                value={[62, 81, 94][step]!}
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border border-dashed border-warn bg-warn-accent p-2 text-warn-dark dark:bg-muted-accent dark:text-foreground">
                        <span className="grid size-9 place-items-center rounded-md bg-card">
                            <UploadIcon className="size-5 dark:text-warn-dark" />
                        </span>
                        <p className="flex-1">
                            <span className="block font-medium">
                                Work contract
                            </span>
                            <span className="text-xs">Still missing</span>
                        </p>
                        <Button size="sm">Upload</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    backupCalendar: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Backup
                            </p>
                            <p className="text-xs">Last four weeks</p>
                        </div>
                        <CloudIcon className={cn("size-8", MOVES.float)} />
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                        {DAYS.map((day) => (
                            <span
                                key={day}
                                className={cn(
                                    "flex h-6 items-center justify-center rounded-md transition-colors duration-500",
                                    day > 23 + step
                                        ? "border border-dashed dark:border-muted-dark"
                                        : day === 9 || day === 17
                                          ? "bg-tone-6"
                                          : "bg-tone-4",
                                )}
                            />
                        ))}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <UploadCloudIcon className="size-4" />
                        <span className="flex-1">Every night at 2</span>
                        <span className="size-2 rounded-full bg-tone-6" />
                        Partly
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    fileDetails: () => (
        <Tile className="gap-0 p-0">
            <Picture number={126} isMoving className="h-28" />
            <div className="space-y-3 p-4">
                <div className="flex items-center justify-between">
                    <p className="text-lg leading-6 font-semibold">
                        leaves.webp
                    </p>
                    <Badge variant="success-light">Public</Badge>
                </div>
                <DescriptionList columns={3} size="sm">
                    {FACTS.map(([name, value]) => (
                        <DescriptionListItem key={name}>
                            <DescriptionListTerm>{name}</DescriptionListTerm>
                            <DescriptionListDetails>
                                {value}
                            </DescriptionListDetails>
                        </DescriptionListItem>
                    ))}
                </DescriptionList>
                <div className="flex items-center gap-2">
                    <Avatar label="Page Builder" size="sm">
                        <AvatarFallback>PB</AvatarFallback>
                    </Avatar>
                    <p className="flex-1 text-xs text-muted-foreground">
                        Added by Page Builder
                    </p>
                    <Button size="icon-sm" variant="outline" aria-label="Link">
                        <LinkIcon />
                    </Button>
                    <Button size="icon-sm" aria-label="Download">
                        <DownloadIcon />
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    storageCleanup: () => (
        <Steps count={4} start={2} every={2}>
            {(step) => {
                const picked = OLD.filter((file) => file.picked.includes(step));
                const freed = picked.reduce((sum, file) => sum + file.size, 0);

                return (
                    <Tile className="gap-0 p-0">
                        <div className="space-y-2 bg-tone-7-accent p-4 text-tone-7-dark dark:bg-muted-accent dark:text-foreground">
                            <p className="font-semibold">Clean up storage</p>
                            <p className="text-2xl font-semibold tabular-nums">
                                {freed} MB
                                <span className="ms-1.5 text-xs">to free</span>
                            </p>
                            <div className="h-2 overflow-hidden rounded-full bg-card">
                                <div
                                    className="h-full origin-left bg-tone-7 transition-transform duration-500"
                                    style={{ scale: `${freed / 1320} 1` }}
                                />
                            </div>
                        </div>
                        <div className="p-2">
                            {OLD.map((file) => {
                                const isPicked = picked.includes(file);

                                return (
                                    <div
                                        key={file.name}
                                        className={cn(
                                            "flex items-center gap-2 rounded-md p-2 transition-colors duration-300",
                                            isPicked && "bg-muted-accent",
                                        )}
                                    >
                                        <Checkbox
                                            aria-label={file.name}
                                            checked={isPicked}
                                            readOnly
                                        />
                                        <p className="flex-1">{file.name}</p>
                                        <p className="text-xs text-muted-foreground tabular-nums">
                                            {file.size} MB
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="border-t p-3">
                            <Button variant="danger" className="w-full">
                                <Trash2Icon /> Delete {picked.length}{" "}
                                {picked.length === 1 ? "file" : "files"}
                            </Button>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    teamDrive: () => (
        <Pile>
            <Tile className="gap-2">
                <div className="flex items-center justify-between">
                    <p className="text-lg leading-6 font-semibold">
                        Team drive
                    </p>
                    <Faces names={["Maya", "Leo", "Sam"]} />
                </div>
                {KITS_FOLDERS.map(({ name, items, look }) => (
                    <p key={name} className="flex items-center gap-3">
                        <FolderIcon
                            className={cn("size-5 fill-current", look)}
                        />
                        <span className="flex-1 font-medium">{name}</span>
                        <span className="text-xs text-muted-foreground">
                            {items}
                        </span>
                    </p>
                ))}
            </Tile>
            <Split ratio="3:2">
                <Tile className="gap-2 p-2">
                    <div className="grid grid-cols-2 gap-1">
                        {[101, 97, 98, 108].map((number) => (
                            <Picture
                                key={number}
                                number={number}
                                className="h-12 rounded-md"
                            />
                        ))}
                    </div>
                    <p className="text-xs font-medium">Recent photos</p>
                </Tile>
                <Tile className="items-center justify-center gap-2 p-3 text-center">
                    <Progress
                        shape="ring"
                        value={64}
                        label="Storage used"
                        className="size-14"
                    />
                    <p className="text-xs text-muted-foreground">
                        <span className="block font-semibold text-foreground">
                            64 GB
                        </span>
                        of 100 GB used
                    </p>
                </Tile>
            </Split>
        </Pile>
    ),
};
