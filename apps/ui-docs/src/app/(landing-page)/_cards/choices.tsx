import {
    ArrowDownAZIcon,
    CheckIcon,
    ChevronDownIcon,
    ClockIcon,
    ColumnsIcon,
    CopyIcon,
    FileTextIcon,
    FolderIcon,
    LayoutGridIcon,
    ListIcon,
    MinusIcon,
    PencilIcon,
    SearchIcon,
    SlidersHorizontalIcon,
    Trash2Icon,
    XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarGrid, RangeCalendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";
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

import { Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const PLACES = [
    { name: "Home", on: true },
    { name: "Docs", on: true },
    { name: "Blog", on: true },
    { name: "Changelog", on: false },
];

const FOUND = [
    {
        group: "Components",
        items: [
            { name: "Table", kind: "Data", icon: ColumnsIcon },
            { name: "Tabs", kind: "Layout", icon: LayoutGridIcon },
        ],
    },
    {
        group: "Pages",
        items: [{ name: "Table guide", kind: "Docs", icon: FileTextIcon }],
    },
];

const COVERS = [
    { name: "Bloom", number: 24 },
    { name: "Lake", number: 54 },
    { name: "Shore", number: 117 },
];

const VIEWS = [
    { name: "Grid", icon: LayoutGridIcon },
    { name: "List", icon: ListIcon },
    { name: "Board", icon: ColumnsIcon },
];

const TREE = [
    { name: "components", depth: 0, checked: false, mixed: true },
    { name: "button.tsx", depth: 1, checked: true, mixed: false },
    { name: "dialog.tsx", depth: 1, checked: false, mixed: false },
    { name: "forms", depth: 1, checked: false, mixed: true },
    { name: "input.tsx", depth: 2, checked: true, mixed: false },
    { name: "select.tsx", depth: 2, checked: false, mixed: false },
];

const PRESETS = [
    { name: "1 week", days: "8 to 14", range: ["2027-03-08", "2027-03-14"] },
    { name: "2 weeks", days: "8 to 21", range: ["2027-03-08", "2027-03-21"] },
    { name: "Month", days: "1 to 31", range: ["2027-03-01", "2027-03-31"] },
] as const;

const KITS = ["Blog", "Docs", "App"];

const FEATURES = [
    { name: "Typeset", in: [true, true, false] },
    { name: "Search", in: [false, true, true] },
    { name: "Charts", in: [false, false, true] },
    { name: "Sidebar", in: [false, true, true] },
];

const MENU = [
    { name: "Rename", keys: "F2", icon: PencilIcon },
    { name: "Duplicate", keys: "Mod+D", icon: CopyIcon },
    { name: "Move to", keys: "M", icon: FolderIcon },
];

const ORDERS = [
    { name: "Name", icon: ArrowDownAZIcon },
    { name: "Newest", icon: ClockIcon },
    { name: "Size", icon: SlidersHorizontalIcon },
];

/*** Cards about choices. */
export const cards = {
    multiSelect: () => (
        <Tile className="gap-2">
            <TileTitle title="Show banner on" text="Pick any number of pages" />
            <div className="flex items-center gap-2 rounded-md border p-1.5">
                <div className="flex grow gap-1">
                    {PLACES.filter(({ on }) => on).map(({ name }) => (
                        <Badge key={name} variant="secondary-light">
                            {name}
                            <XIcon />
                        </Badge>
                    ))}
                </div>
                <ChevronDownIcon className="size-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col rounded-lg border p-1 shadow-lg">
                {PLACES.map(({ name, on }) => (
                    <div
                        key={name}
                        className={cn(
                            "flex items-center gap-3 rounded-md px-2 py-1.5",
                            name === "Changelog" && "bg-muted-accent",
                        )}
                    >
                        <Checkbox aria-label={name} checked={on} />
                        <span>{name}</span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    componentSearch: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="border-b p-3">
                        <InputGroup>
                            <InputGroupAddon>
                                <SearchIcon className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label="Find"
                                defaultValue="tab"
                            />
                        </InputGroup>
                    </div>
                    {FOUND.map(({ group, items }, first) => (
                        <div key={group} className="px-2 pt-2 last:pb-2">
                            <p className="px-2 pb-1 text-xs font-semibold text-muted-foreground">
                                {group}
                            </p>
                            {items.map(({ name, kind, icon: Icon }, index) => (
                                <div
                                    key={name}
                                    className={cn(
                                        "flex items-center gap-3 rounded-md p-2 transition-colors",
                                        step === first * 2 + index &&
                                            "bg-secondary-accent",
                                    )}
                                >
                                    <Icon className="size-4 text-secondary-dark" />
                                    <span className="grow">
                                        <strong className="font-semibold">
                                            Tab
                                        </strong>
                                        {name.slice(3)}
                                    </span>
                                    <Badge variant="muted-outline">
                                        {kind}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ))}
                </Tile>
            )}
        </Steps>
    ),
    coverPicker: () => (
        <Steps count={3} start={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative h-32">
                        {COVERS.map(({ name, number }, index) => (
                            <Picture
                                key={name}
                                number={number}
                                className={cn(
                                    "absolute inset-0 h-full transition-opacity duration-500",
                                    index !== step && "opacity-0",
                                )}
                            />
                        ))}
                        <div className="absolute inset-0 flex items-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                            <p className="text-lg leading-6 font-semibold">
                                Release 2.0
                            </p>
                        </div>
                    </div>
                    <div className="p-3">
                        <RadioGroup
                            label="Page cover"
                            value={COVERS[step]!.name}
                            orientation="horizontal"
                            className="grid w-full grid-cols-3 gap-2"
                        >
                            {COVERS.map(({ name, number }) => (
                                <RadioGroupCard
                                    key={name}
                                    value={name}
                                    className="flex flex-col gap-1 p-1"
                                >
                                    <Picture
                                        number={number}
                                        className="h-10 rounded-sm"
                                    />
                                    <span className="text-center text-xs">
                                        {name}
                                    </span>
                                </RadioGroupCard>
                            ))}
                        </RadioGroup>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    viewSwitcher: () => (
        <Steps count={3}>
            {(step) => (
                <Tile>
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            {VIEWS[step]!.name}
                        </p>
                        <ToggleGroup
                            label="View"
                            value={[VIEWS[step]!.name]}
                            variant="secondary-ghost"
                        >
                            {VIEWS.map(({ name, icon: Icon }) => (
                                <ToggleGroupItem
                                    key={name}
                                    value={name}
                                    size="icon"
                                    aria-label={name}
                                >
                                    <Icon className="size-4" />
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    </div>
                    <div
                        className={cn(
                            "grid h-36 gap-2",
                            step === 1 ? "grid-rows-3" : "grid-cols-3",
                        )}
                    >
                        {COVERS.map(({ name, number }) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex min-h-0 gap-2 rounded-lg border p-1.5",
                                    step === 1 ? "items-center" : "flex-col",
                                )}
                            >
                                <Picture
                                    number={number}
                                    className={cn(
                                        "shrink-0 rounded-sm",
                                        ["h-28", "h-full w-12", "h-8"][step],
                                    )}
                                />
                                <span className="text-xs font-semibold">
                                    {name}
                                </span>
                                {step === 2 && (
                                    <>
                                        <span className="h-6 rounded-sm bg-muted-accent" />
                                        <span className="h-6 rounded-sm bg-muted-accent" />
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    fileSelection: () => (
        <Tile className="gap-2">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Add to app</p>
                <Badge variant="secondary-light">2 files</Badge>
            </div>
            <div className="flex flex-col">
                {TREE.map(({ name, depth, checked, mixed }) => (
                    <div
                        key={name}
                        className={cn(
                            "flex h-8 items-center gap-2",
                            ["", "pl-6", "pl-12"][depth],
                        )}
                    >
                        <Checkbox
                            aria-label={name}
                            checked={checked}
                            indeterminate={mixed}
                        />
                        {name.includes(".") ? (
                            <FileTextIcon className="size-4 text-muted-foreground" />
                        ) : (
                            <FolderIcon className="size-4 text-tone-7-dark" />
                        )}
                        <span
                            className={cn(
                                !checked && !mixed && "text-muted-foreground",
                            )}
                        >
                            {name}
                        </span>
                    </div>
                ))}
            </div>
            <Button className="w-full">Add selected</Button>
        </Tile>
    ),
    dateRangePicker: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="items-center gap-1.5 p-3">
                    <ToggleGroup
                        label="Length"
                        value={[PRESETS[step]!.name]}
                        variant="secondary-light"
                        className="grid w-full grid-cols-3 gap-1"
                    >
                        {PRESETS.map(({ name }) => (
                            <ToggleGroupItem key={name} value={name} size="sm">
                                {name}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <p className="font-semibold">
                        March {PRESETS[step]!.days}, 2027
                    </p>
                    <RangeCalendar
                        label="Beta window"
                        value={PRESETS[step]!.range}
                    >
                        <CalendarGrid />
                    </RangeCalendar>
                </Tile>
            )}
        </Steps>
    ),
    starterKits: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <Tile className="gap-2">
                    <TileTitle title="Start kit" text="What each one brings" />
                    <Table aria-label="Start kits">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Part</TableHead>
                                {KITS.map((name, index) => (
                                    <TableHead
                                        key={name}
                                        className={cn(
                                            "px-1 text-center transition-colors",
                                            index === step &&
                                                "bg-secondary-accent text-secondary-dark",
                                        )}
                                    >
                                        {name}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {FEATURES.map((feature) => (
                                <TableRow key={feature.name}>
                                    <TableCell>{feature.name}</TableCell>
                                    {feature.in.map((has, index) => (
                                        <TableCell
                                            key={index}
                                            className={cn(
                                                "px-1 transition-colors",
                                                index === step &&
                                                    "bg-secondary-accent",
                                            )}
                                        >
                                            {has ? (
                                                <CheckIcon className="mx-auto size-4 text-success-dark" />
                                            ) : (
                                                <MinusIcon className="mx-auto size-4 text-muted-foreground" />
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <Button variant="secondary">
                        Use the {KITS[step]} kit
                    </Button>
                </Tile>
            )}
        </Steps>
    ),
    contextMenus: () => (
        <Split ratio="3:2">
            <Tile className="gap-1 p-2">
                {MENU.map(({ name, keys, icon: Icon }, index) => (
                    <div
                        key={name}
                        className={cn(
                            "flex items-center gap-2 rounded-md px-1.5 py-1.5",
                            index === 1 && "bg-muted-accent",
                        )}
                    >
                        <Icon className="size-4 shrink-0" />
                        <span className="grow text-xs">{name}</span>
                        <KeyboardShortcut keys={keys} size="sm" />
                    </div>
                ))}
                <span className="h-px bg-border" />
                <div className="flex items-center gap-2 rounded-md px-1.5 py-1.5 text-danger-dark">
                    <Trash2Icon className="size-4" />
                    <span className="text-xs">Delete</span>
                </div>
            </Tile>
            <Tile className="gap-1 border-0 bg-tone-2-accent p-2 text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
                <p className="px-1 text-xs font-semibold">Sort by</p>
                {ORDERS.map(({ name, icon: Icon }, index) => (
                    <div
                        key={name}
                        className={cn(
                            "flex grow items-center gap-1.5 rounded-md px-1.5",
                            index === 1 &&
                                "bg-card font-semibold dark:bg-muted-accent",
                        )}
                    >
                        <Icon className="size-4 shrink-0" />
                        <span className="text-xs">{name}</span>
                    </div>
                ))}
            </Tile>
        </Split>
    ),
};
