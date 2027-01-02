import { Fragment } from "react";

import {
    ArrowDownIcon,
    CalendarDaysIcon,
    CheckIcon,
    ChevronDownIcon,
    CopyIcon,
    DownloadIcon,
    GripVerticalIcon,
    RocketIcon,
    Trash2Icon,
    XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile, TileTitle } from "../_components/Tile";

const RANKS = [
    { name: "Button", uses: 128, size: "1 1", color: "bg-tone-6" },
    { name: "Card", uses: 104, size: "0.81 1", color: "bg-tone-2" },
    { name: "Input", uses: 86, size: "0.67 1", color: "bg-tone-7" },
    { name: "Dialog", uses: 57, size: "0.45 1", color: "bg-tone-10" },
    { name: "Table", uses: 41, size: "0.32 1", color: "bg-tone-3" },
    { name: "Tooltip", uses: 22, size: "0.17 1", color: "bg-tone-9" },
];

const PICKED = [
    { name: "Button", state: "Live" },
    { name: "Calendar", state: "Beta" },
    { name: "Dialog", state: "Live" },
    { name: "Tooltip", state: "Old" },
] as const;

const FIELDS = [
    { prop: "variant", value: "solid" },
    { prop: "size", value: "md" },
    { prop: "radius", value: "md" },
    { prop: "loading", value: "false" },
    { prop: "disabled", value: "false" },
];

const VARIANTS = ["solid", "outline", "ghost"];

const LESSONS = [
    { time: "9", days: ["Type", "", "Color", "", "Type"] },
    { time: "11", days: ["", "Grid", "", "Grid", ""] },
    { time: "13", days: ["Forms", "", "Forms", "", "Demo"] },
    { time: "15", days: ["", "Color", "", "Type", ""] },
    { time: "17", days: ["Grid", "", "", "Demo", ""] },
];

const SUBJECTS: Record<string, string> = {
    Type: "bg-tone-2-accent text-tone-2-dark",
    Color: "bg-tone-9-accent text-tone-9-dark",
    Grid: "bg-tone-3-accent text-tone-3-dark",
    Forms: "bg-tone-7-accent text-tone-7-dark",
    Demo: "bg-tone-10-accent text-tone-10-dark",
};

const SORTED = [
    { name: "Badge", size: 1.2, places: [2, 0, 1] },
    { name: "Calendar", size: 9.8, places: [0, 2, 0] },
    { name: "Slider", size: 4.1, places: [1, 1, 2] },
];

const SPACES = [
    { token: "1", pixels: 4, box: "size-1" },
    { token: "2", pixels: 8, box: "size-2" },
    { token: "3", pixels: 12, box: "size-3" },
    { token: "4", pixels: 16, box: "size-4" },
    { token: "6", pixels: 24, box: "size-6" },
    { token: "8", pixels: 32, box: "size-8" },
];

const RELEASES = [
    { version: "1.4", date: "Dec 18", note: "Charts", state: "Beta" },
    { version: "1.3", date: "Nov 30", note: "Tables", state: "Live" },
    { version: "1.2", date: "Nov 02", note: "Forms", state: "Live" },
    { version: "1.1", date: "Oct 11", note: "Themes", state: "Old" },
] as const;

const STATES = {
    Beta: "warn-light",
    Live: "success-light",
    Old: "secondary-light",
} as const;

const ORDERS = [
    { name: "Maya", sum: "$48.00", status: "Paid" },
    { name: "Leo", sum: "$126.50", status: "Due" },
    { name: "Ana", sum: "$89.00", status: "Paid" },
    { name: "Ivan", sum: "$32.00", status: "Refund" },
    { name: "Nora", sum: "$210.00", status: "Paid" },
] as const;

const STATUSES = {
    Paid: "success-light",
    Due: "warn-light",
    Refund: "muted-light",
} as const;

const INVOICES = [
    {
        id: "0139",
        name: "Leo Kent",
        date: "12 Dec",
        amount: "$1,280",
        state: "Overdue",
        variant: "danger-light",
    },
    {
        id: "0142",
        name: "Ana Costa",
        date: "18 Dec",
        amount: "$640",
        state: "Paid",
        variant: "success-light",
    },
    {
        id: "0144",
        name: "Maya Stone",
        date: "15 Jan",
        amount: "$420",
        state: "Due",
        variant: "warn-light",
    },
    {
        id: "0145",
        name: "Sam Bell",
        date: "22 Jan",
        amount: "$860",
        state: "Due",
        variant: "warn-light",
    },
] as const;

const STOCK = [
    { photo: 36, name: "Rose bouquet", note: "3 left", state: "Low" },
    { photo: 108, name: "Candle set", note: "0 left", state: "Out" },
    { photo: 91, name: "Fountain pen", note: "24 left", state: "" },
    { photo: 76, name: "Room speaker", note: "2 left", state: "Low" },
];

/*** Cards about tables. */
export const cards = {
    usageRanking: () => (
        <Tile>
            <div className="flex items-center justify-between">
                <TileTitle title="Most used parts" text="Times in the docs" />
                <span className="grid size-10 place-items-center rounded-full bg-tone-6-accent text-tone-6-dark">
                    <RocketIcon className={cn("size-5", MOVES.float)} />
                </span>
            </div>
            <ol className="flex flex-col gap-2">
                {RANKS.map(({ name, uses, size, color }, index) => (
                    <li key={name} className="flex items-center gap-2">
                        <span
                            className={cn(
                                "grid size-6 place-items-center rounded-full text-xs font-semibold",
                                index === 0
                                    ? "bg-tone-6-accent text-tone-6-dark"
                                    : "bg-muted text-muted-foreground",
                            )}
                        >
                            {index + 1}
                        </span>
                        <div className="grow">
                            <p className="flex justify-between">
                                <span>{name}</span>
                                <span className="font-semibold">{uses}</span>
                            </p>
                            <div
                                className={cn(
                                    "h-1.5 origin-left rounded-full",
                                    color,
                                )}
                                style={{ scale: size }}
                            />
                        </div>
                    </li>
                ))}
            </ol>
        </Tile>
    ),
    editableCells: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between border-b px-3 py-2">
                        <p className="font-mono text-xs font-semibold">
                            Button props
                        </p>
                        <Badge variant="secondary-light">Editing</Badge>
                    </div>
                    <div className="grid grid-cols-2 border-b bg-muted-accent text-xs font-semibold text-muted-foreground">
                        <span className="border-e px-3 py-1.5">Prop</span>
                        <span className="px-3 py-1.5">Default</span>
                    </div>
                    <div className="relative font-mono text-xs">
                        {FIELDS.map(({ prop, value }, index) => (
                            <div
                                key={prop}
                                className="grid h-8 grid-cols-2 items-center border-b"
                            >
                                <span className="flex h-full items-center border-e px-3">
                                    {prop}
                                </span>
                                <span
                                    className={cn(
                                        "flex h-full items-center justify-between px-3",
                                        index === 0 &&
                                            "border-2 border-tone-2 bg-tone-2-accent text-tone-2-dark",
                                    )}
                                >
                                    {index === 0 ? VARIANTS[step] : value}
                                    {index === 0 && (
                                        <ChevronDownIcon className="size-4" />
                                    )}
                                </span>
                            </div>
                        ))}
                        <div className="absolute end-2 top-9 w-32 rounded-lg border bg-card p-1 shadow-lg">
                            {VARIANTS.map((variant, index) => (
                                <p
                                    key={variant}
                                    className={cn(
                                        "flex items-center justify-between rounded-md px-2 py-1.5",
                                        index === step && "bg-muted-accent",
                                    )}
                                >
                                    {variant}
                                    <CheckIcon
                                        className={cn(
                                            "size-3",
                                            index !== step && "opacity-0",
                                        )}
                                    />
                                </p>
                            ))}
                        </div>
                    </div>
                    <p className="flex items-center justify-end gap-1.5 px-3 py-2 text-xs text-muted-foreground">
                        <KeyboardShortcut keys="enter" />
                        to save
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    studyWeek: () => (
        <Tile className="gap-2">
            <div className="flex items-center justify-between">
                <TileTitle title="Study week" text="Five short lessons" />
                <CalendarDaysIcon className="size-6 text-muted-foreground" />
            </div>
            <div className="grid grid-cols-[1.5rem_repeat(5,minmax(0,1fr))] gap-1 text-center text-xs">
                {["", "Mo", "Tu", "We", "Th", "Fr"].map((day) => (
                    <span key={day} className="font-semibold">
                        {day}
                    </span>
                ))}
                {LESSONS.map(({ time, days }) => (
                    <Fragment key={time}>
                        <span className="self-center text-muted-foreground">
                            {time}
                        </span>
                        {days.map((subject, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "grid h-10 place-items-center rounded-sm",
                                    subject === ""
                                        ? "bg-secondary-accent"
                                        : SUBJECTS[subject],
                                )}
                            >
                                {subject}
                            </span>
                        ))}
                    </Fragment>
                ))}
            </div>
        </Tile>
    ),
    invoiceTable: () => (
        <div className="flex flex-col gap-4">
            <Split>
                <Tile className="gap-0 p-3">
                    <p className="text-xs text-muted-foreground">Total open</p>
                    <p className="text-2xl font-semibold">$2,560</p>
                </Tile>
                <Tile className="gap-0 border-0 bg-tone-8-accent p-3 text-tone-8-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="text-xs">Overdue</p>
                    <p className="text-2xl font-semibold">$1,280</p>
                </Tile>
            </Split>
            <Tile className="p-0">
                <Table density="compact">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-4">Customer</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="pr-4 text-right">
                                Amount
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {INVOICES.map((invoice) => (
                            <TableRow key={invoice.id}>
                                <TableCell className="pl-4">
                                    <p className="font-medium">
                                        {invoice.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {invoice.id}, {invoice.date}
                                    </p>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={invoice.variant} size="sm">
                                        {invoice.state}
                                    </Badge>
                                </TableCell>
                                <TableCell className="pr-4 text-right font-medium tabular-nums">
                                    {invoice.amount}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Tile>
        </div>
    ),
    sortableRows: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-2 border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex justify-between px-2 text-xs font-semibold">
                        <span>
                            {
                                ["Largest first", "Smallest first", "A to Z"][
                                    step === 2 ? 2 : step
                                ]
                            }
                        </span>
                        <span className="flex items-center gap-1">
                            Size
                            <ArrowDownIcon
                                className={cn(
                                    "size-3 transition-transform duration-300",
                                    step === 1 && "rotate-180",
                                )}
                            />
                        </span>
                    </div>
                    <div className="relative h-32">
                        {SORTED.map(({ name, size, places }) => (
                            <div
                                key={name}
                                className="absolute inset-x-0 top-0 flex h-10 items-center gap-2 rounded-md border bg-card px-2 text-foreground transition-transform duration-500 dark:bg-muted-accent"
                                style={{
                                    transform: `translateY(${places[step]! * 110}%)`,
                                }}
                            >
                                <GripVerticalIcon className="size-4 text-muted-foreground" />
                                <span className="grow">{name}</span>
                                <span className="font-mono text-xs">
                                    {size} kB
                                </span>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    shopStock: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-end justify-between border-b px-4 py-3">
                <TileTitle title="Stock" text="Garden Street shop" />
                <Badge variant="danger-light">3 to order</Badge>
            </div>
            {STOCK.map((item) => (
                <div
                    key={item.name}
                    className="flex items-center gap-3 border-b px-4 py-1.5"
                >
                    <Picture
                        number={item.photo}
                        className="size-10 shrink-0 rounded-md"
                    />
                    <div className="grow">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {item.note}
                        </p>
                    </div>
                    {item.state !== "" && (
                        <Badge
                            size="sm"
                            variant={
                                item.state === "Out" ? "danger" : "warn-light"
                            }
                        >
                            {item.state === "Out" ? "Out" : "Low"}
                        </Badge>
                    )}
                </div>
            ))}
            <div className="p-2">
                <Button size="sm" className="w-full">
                    Order more
                </Button>
            </div>
        </Tile>
    ),
    orderTable: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-baseline justify-between p-4">
                        <p className="text-lg leading-6 font-semibold">
                            Orders today
                        </p>
                        <p className="text-xs text-muted-foreground">
                            12 orders
                        </p>
                    </div>
                    <Table density="compact">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="ps-4">Customer</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead align="end" className="pe-4">
                                    Amount
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ORDERS.map(({ name, sum, status }, index) => (
                                <TableRow
                                    key={name}
                                    className={cn(
                                        "transition-colors duration-300",
                                        index === step && "bg-tone-2-accent",
                                    )}
                                >
                                    <TableCell className="ps-4 font-medium">
                                        {name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={STATUSES[status]}>
                                            {status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell
                                        align="end"
                                        className="pe-4 tabular-nums"
                                    >
                                        {sum}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="flex items-center justify-between border-t bg-muted-accent p-3">
                        <p className="text-xs font-medium">
                            1 selected, {ORDERS[step]!.name}
                        </p>
                        <Button size="sm">Open order</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    rowSelection: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile className="relative gap-0 p-0 pbe-12">
                    <Table density="compact" aria-label="Components">
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox
                                        aria-label="All"
                                        indeterminate
                                        checked={false}
                                        readOnly
                                        tabIndex={-1}
                                    />
                                </TableHead>
                                <TableHead>Component</TableHead>
                                <TableHead align="end">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {PICKED.map(({ name, state }, index) => {
                                const isPicked =
                                    index === 0 ||
                                    index === 2 ||
                                    (index === 3 && step === 1);

                                return (
                                    <TableRow
                                        key={name}
                                        className={cn(
                                            "transition-colors duration-300",
                                            isPicked && "bg-tone-2-accent",
                                        )}
                                    >
                                        <TableCell>
                                            <Checkbox
                                                aria-label={name}
                                                checked={isPicked}
                                                readOnly
                                                tabIndex={-1}
                                            />
                                        </TableCell>
                                        <TableCell>{name}</TableCell>
                                        <TableCell align="end">
                                            <Badge variant={STATES[state]}>
                                                {state}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                    <div className="absolute inset-x-6 bottom-2 flex items-center gap-3 rounded-full bg-primary px-4 py-2 text-primary-foreground shadow-lg dark:bg-muted-accent dark:text-foreground">
                        <span className="grow font-semibold">
                            {step + 2} selected
                        </span>
                        <CopyIcon className="size-4" />
                        <DownloadIcon className="size-4" />
                        <Trash2Icon className="size-4" />
                        <XIcon className="size-4" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    spaceSteps: () => (
        <Split ratio="2:1">
            <Tile className="gap-0 p-3">
                <p className="pb-1 font-semibold">Space steps</p>
                {SPACES.map(({ token, pixels, box }) => (
                    <p
                        key={token}
                        className="flex h-9 items-center border-t font-mono text-xs"
                    >
                        <span className="w-8">{token}</span>
                        <span className="grow text-muted-foreground">
                            {pixels}px
                        </span>
                        <span className="grid w-8 place-items-center">
                            <span
                                className={cn("rounded-xs bg-tone-2-dark", box)}
                            />
                        </span>
                    </p>
                ))}
            </Tile>
            <Pile>
                <Tile
                    look="primary"
                    className="items-center justify-center gap-0 p-2"
                >
                    <p className="text-4xl font-semibold">4</p>
                    <p className="text-xs">base px</p>
                </Tile>
                <Tile className="items-center justify-center p-3">
                    <Steps count={4} every={2}>
                        {(step) => (
                            <div className="grid grid-cols-2 gap-1">
                                {[0, 1, 2, 3].map((box) => (
                                    <span
                                        key={box}
                                        className={cn(
                                            "size-6 rounded-sm transition-colors duration-300",
                                            box === step
                                                ? "bg-tone-2-dark"
                                                : "bg-tone-2-accent",
                                        )}
                                    />
                                ))}
                            </div>
                        )}
                    </Steps>
                </Tile>
            </Pile>
        </Split>
    ),
    releaseTable: () => (
        <div className="relative pt-3">
            <div className="absolute inset-x-6 top-0 h-8 rounded-xl border bg-muted" />
            <div className="absolute inset-x-3 top-1.5 h-8 rounded-xl border bg-secondary-accent" />
            <Tile className="relative gap-2">
                <TileTitle title="Releases" text="What came in each one" />
                <Table density="compact">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Version</TableHead>
                            <TableHead>Adds</TableHead>
                            <TableHead align="end">State</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {RELEASES.map(({ version, date, note, state }) => (
                            <TableRow key={version}>
                                <TableCell>
                                    <span className="block font-semibold">
                                        {version}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {date}
                                    </span>
                                </TableCell>
                                <TableCell>{note}</TableCell>
                                <TableCell align="end">
                                    <Badge variant={STATES[state]}>
                                        {state}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Tile>
        </div>
    ),
};
