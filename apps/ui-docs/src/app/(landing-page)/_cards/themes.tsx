import type { CSSProperties, JSX } from "react";

import {
    CheckIcon,
    CircleCheckIcon,
    CopyIcon,
    DownloadIcon,
    MoonIcon,
    SunIcon,
    TriangleAlertIcon,
} from "lucide-react";

import { Alert, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Tile, TileTitle } from "../_components/Tile";

const HALVES = [
    {
        paper: "bg-light text-dark",
        solid: "bg-dark text-light",
        cut: "",
        icon: SunIcon,
        corner: "left-3",
    },
    {
        paper: "bg-dark text-light",
        solid: "bg-light text-dark",
        cut: "[clip-path:polygon(58%_0,100%_0,100%_100%,42%_100%)]",
        icon: MoonIcon,
        corner: "right-3",
    },
];

const BUILDS = [
    {
        color: "var(--tone-10-dark)",
        radius: 8,
        font: "Sans",
        family: "font-sans",
    },
    {
        color: "var(--tone-2-dark)",
        radius: 16,
        font: "Serif",
        family: "font-serif",
    },
    {
        color: "var(--tone-3-dark)",
        radius: 0,
        font: "Mono",
        family: "font-mono",
    },
];

const SEEDS = [
    { color: "var(--tone-10-dark)", tone: "bg-tone-10-dark" },
    { color: "var(--tone-2-dark)", tone: "bg-tone-2-dark" },
    { color: "var(--tone-3-dark)", tone: "bg-tone-3-dark" },
    { color: "var(--tone-8-dark)", tone: "bg-tone-8-dark" },
    { color: "var(--tone-7-dark)", tone: "bg-tone-7-dark" },
];

const FIELDS = [
    { name: "--primary", value: "zinc", swatch: "bg-primary" },
    { name: "--secondary", value: "indigo", swatch: "bg-secondary" },
    { name: "--success", value: "green", swatch: "bg-success" },
    { name: "--radius", value: "0.5rem", swatch: "border rounded-tl-lg" },
];

const USED = [
    { color: "var(--tone-10-dark)", name: "Grape" },
    { color: "var(--tone-2-dark)", name: "Sea" },
    { color: "var(--tone-8-dark)", name: "Rose" },
];

const MESSAGES = [
    {
        status: "success",
        title: "Theme published",
        icon: CircleCheckIcon,
    },
    { status: "warn", title: "Two tokens unused", icon: TriangleAlertIcon },
    { status: "danger", title: "Contrast too low", icon: TriangleAlertIcon },
] as const;

const SPOTS = [
    {
        token: "tone-9",
        color: "var(--tone-9-dark)",
        tone: "bg-tone-9-dark",
        place: "translate-x-0 translate-y-0",
    },
    {
        token: "tone-10",
        color: "var(--tone-10-dark)",
        tone: "bg-tone-10-dark",
        place: "translate-x-28 translate-y-8",
    },
    {
        token: "tone-2",
        color: "var(--tone-2-dark)",
        tone: "bg-tone-2-dark",
        place: "translate-x-44 -translate-y-4",
    },
];

const PAIRS = [
    { heading: "font-serif", body: "font-sans", names: ["Serif", "Sans"] },
    { heading: "font-sans", body: "font-serif", names: ["Sans", "Serif"] },
    { heading: "font-mono", body: "font-sans", names: ["Mono", "Sans"] },
];

const LINES = [
    { name: "--secondary", value: "indigo", swatch: "bg-secondary" },
    { name: "--success", value: "green", swatch: "bg-success" },
    { name: "--tone-3", value: "teal", swatch: "bg-tone-3" },
    { name: "--danger", value: "red", swatch: "bg-danger" },
    { name: "--tone-1", value: "cyan", swatch: "bg-tone-1" },
];

/** Gives the style that paints the Components inside with another color. */
function themed(color: string, radius?: string): CSSProperties {
    return { "--primary": color, "--radius": radius } as CSSProperties;
}

/** Renders one half of the small interface, in light or in dark. */
function Half({
    paper,
    solid,
    cut,
    icon: Icon,
    corner,
}: (typeof HALVES)[number]): JSX.Element {
    return (
        <div className={cn("absolute inset-0 p-4", paper, cut)}>
            <Icon className={cn("absolute top-3 size-5", corner)} />
            <div className="mt-8 space-y-3 rounded-xl border border-current p-4">
                <div className="flex items-center gap-2">
                    <span
                        className={cn(
                            "grid size-9 place-items-center rounded-full text-xs font-semibold",
                            solid,
                        )}
                    >
                        TD
                    </span>
                    <div className="flex-1">
                        <p className="font-semibold">Theme Designer</p>
                        <p className="text-xs">Editing tokens</p>
                    </div>
                    <span className="rounded-full bg-tone-4 px-2 text-xs font-medium text-dark">
                        Live
                    </span>
                </div>
                <div className="h-2 rounded-full border border-current">
                    <div className="h-full w-2/3 rounded-full bg-current" />
                </div>
                <div className="flex gap-2 text-center text-xs font-semibold">
                    <span className={cn("flex-1 rounded-md py-2", solid)}>
                        Publish
                    </span>
                    <span className="flex-1 rounded-md border border-current py-2">
                        Preview
                    </span>
                </div>
            </div>
        </div>
    );
}

const MODES = ["Light", "Dark", "Auto"];

const ACCENTS = [
    "bg-secondary",
    "bg-tone-3",
    "bg-tone-7",
    "bg-tone-9",
    "bg-tone-4",
];

/** Renders a small phone that shows how one appearance mode looks. */
function PhonePreview({ className }: { className: string }): JSX.Element {
    return (
        <div
            className={cn(
                "flex flex-col gap-1 rounded-lg border p-1.5",
                className,
            )}
        >
            <span className="text-xs font-semibold">Today</span>
            <Picture number={56} className="h-10 rounded-md" />
            <span className="text-xs leading-4">Hike at 9</span>
            <span className="text-xs leading-4">Call Ana</span>
        </div>
    );
}

/*** Cards about themes and design tokens. */
export const cards = {
    lightAndDark: () => (
        <Tile className="gap-0 p-0">
            <div className="relative h-52">
                {HALVES.map((half) => (
                    <Half key={half.corner} {...half} />
                ))}
                <svg
                    viewBox="0 0 288 208"
                    className="absolute inset-0 size-full stroke-tone-2"
                    aria-hidden
                >
                    <path d="M167 0 L121 208" strokeWidth="3" />
                </svg>
            </div>
            <p className="flex items-center justify-between border-t px-4 py-3 font-semibold">
                One token set
                <Badge variant="muted-light">Light and dark</Badge>
            </p>
        </Tile>
    ),
    themeBuilder: () => (
        <Steps count={3}>
            {(step) => {
                const { color, radius, font, family } = BUILDS[step]!;

                return (
                    <Tile
                        className="gap-0 p-0"
                        style={themed(color, `${radius / 16}rem`)}
                    >
                        <div className="bg-muted-accent p-4">
                            <div
                                className={cn(
                                    "space-y-3 rounded-lg border bg-card p-3 shadow-md",
                                    family,
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold">Release 2.0</p>
                                    <Badge>Draft</Badge>
                                </div>
                                <Progress label="Done" value={70} />
                                <div className="flex gap-2">
                                    <Button size="sm" className="flex-1">
                                        Publish
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                    >
                                        Preview
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-3 border-t p-4">
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">Color</p>
                                <span className="flex gap-1.5">
                                    {SEEDS.map((seed) => (
                                        <span
                                            key={seed.tone}
                                            className={cn(
                                                "grid size-6 place-items-center rounded-full text-light",
                                                seed.tone,
                                            )}
                                        >
                                            <CheckIcon
                                                className={cn(
                                                    "size-4 transition-opacity duration-300",
                                                    seed.color !== color &&
                                                        "opacity-0",
                                                )}
                                            />
                                        </span>
                                    ))}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <p className="w-14 font-semibold">Radius</p>
                                <Slider
                                    label="Radius"
                                    labelHidden
                                    max={16}
                                    value={radius}
                                    className="flex-1"
                                />
                                <code className="w-8 text-end text-xs">
                                    {radius}px
                                </code>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">Font</p>
                                <ToggleGroup
                                    label="Font"
                                    size="sm"
                                    options={["Sans", "Serif", "Mono"]}
                                    value={[font]}
                                />
                            </div>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    themeTokens: () => (
        <Tile className="gap-2">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Tokens</p>
                <Badge variant="muted-light">globals.css</Badge>
            </div>
            {FIELDS.map(({ name, value, swatch }) => (
                <div key={name} className="flex items-center gap-2">
                    <code className="w-24 text-xs">{name}</code>
                    <InputGroup size="sm" className="flex-1">
                        <InputGroupAddon>
                            <span className={cn("size-4 rounded-sm", swatch)} />
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label={name}
                            defaultValue={value}
                        />
                    </InputGroup>
                </div>
            ))}
        </Tile>
    ),
    sharedToken: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-3" style={themed(USED[step]!.color)}>
                    <TileTitle title="One token" text="Three Components" />
                    <div className="relative h-36">
                        <svg
                            viewBox="0 0 256 144"
                            fill="none"
                            strokeWidth="2"
                            className="absolute inset-0 size-full stroke-primary transition-colors duration-500"
                            aria-hidden
                        >
                            <path d="M92 72 C124 72 120 20 152 20" />
                            <path d="M92 72 H152" />
                            <path d="M92 72 C124 72 120 124 152 124" />
                        </svg>
                        <div className="absolute top-10 left-0 w-24 space-y-1 rounded-lg border bg-card p-2 shadow-md">
                            <span className="block h-7 rounded-md bg-primary transition-colors duration-500" />
                            <code className="block text-xs">--primary</code>
                        </div>
                        <div className="absolute top-1 right-0">
                            <Button size="sm" className="w-24">
                                Publish
                            </Button>
                        </div>
                        <div className="absolute top-14 right-0 flex w-24 items-center justify-center gap-2">
                            <Switch aria-label="Live" defaultChecked />
                            <Checkbox aria-label="Done" defaultChecked />
                        </div>
                        <div className="absolute right-0 bottom-3 w-24">
                            <Progress label="Done" value={60} />
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Now: {USED[step]!.name}
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    statusColors: () => (
        <Tile className="gap-2">
            {MESSAGES.map(({ status, title, icon: Icon }) => (
                <Alert
                    key={status}
                    status={status}
                    variant="tinted"
                    role="note"
                    className="items-center p-2"
                >
                    <AlertIcon>
                        <Icon />
                    </AlertIcon>
                    <AlertTitle>{title}</AlertTitle>
                </Alert>
            ))}
            <div className="flex justify-between pt-1">
                <Badge variant="success">Success</Badge>
                <Badge variant="warn">Warn</Badge>
                <Badge variant="danger">Danger</Badge>
                <Badge variant="secondary">Info</Badge>
            </div>
        </Tile>
    ),
    colorFromPhoto: () => (
        <Steps count={3}>
            {(step) => {
                const { token, color, tone, place } = SPOTS[step]!;

                return (
                    <Tile className="gap-0 p-0" style={themed(color)}>
                        <div className="relative h-40">
                            <Picture number={26} className="h-full" />
                            <span
                                className={cn(
                                    "absolute top-12 left-8 grid size-14 place-items-center rounded-full border-4 border-light shadow-lg transition-transform duration-700",
                                    place,
                                )}
                            >
                                <span
                                    className={cn(
                                        "size-full rounded-full transition-colors duration-700",
                                        tone,
                                    )}
                                />
                            </span>
                        </div>
                        <div className="space-y-3 p-4">
                            <div className="flex items-center justify-between">
                                <p className="text-lg leading-6 font-semibold">
                                    Brand color
                                </p>
                                <code className="rounded-md bg-muted-accent px-2 py-0.5 text-xs">
                                    {token}
                                </code>
                            </div>
                            <p className="text-muted-foreground">
                                Taken from the photo
                            </p>
                            <Button className="w-full">Start building</Button>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    fontPairing: () => (
        <Steps count={3}>
            {(step) => {
                const { heading, body, names } = PAIRS[step]!;

                return (
                    <Tile className="border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="overflow-hidden rounded-lg bg-card text-foreground shadow-md dark:bg-muted-accent">
                            <Picture number={84} className="h-20" />
                            <div className="h-28 space-y-1 p-3">
                                <p
                                    className={cn(
                                        "text-lg leading-6 font-semibold",
                                        heading,
                                    )}
                                >
                                    Design in tokens
                                </p>
                                <p
                                    className={cn(
                                        "text-xs text-muted-foreground",
                                        body,
                                    )}
                                >
                                    Change one value, and every page follows.
                                </p>
                                <span className="flex items-center gap-2 pt-1 text-xs">
                                    <Avatar size="sm">
                                        <AvatarFallback>DW</AvatarFallback>
                                    </Avatar>
                                    Docs Writer
                                </span>
                            </div>
                        </div>
                        <div className="flex justify-between gap-2">
                            {["Heading", "Body"].map((part, index) => (
                                <span
                                    key={part}
                                    className="flex-1 rounded-md bg-card px-3 py-1.5 text-foreground dark:bg-muted-accent"
                                >
                                    <span className="block text-xs text-muted-foreground">
                                        {part}
                                    </span>
                                    <span className="font-semibold">
                                        {names[index]}
                                    </span>
                                </span>
                            ))}
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    exportedTheme: () => (
        <Tile look="primary" className="gap-3">
            <div className="flex items-center justify-between">
                <code className="font-semibold">theme.css</code>
                <CopyIcon className="size-4" />
            </div>
            <div className="space-y-2 font-mono text-xs">
                <p>:root {"{"}</p>
                {LINES.map(({ name, value, swatch }) => (
                    <p key={name} className="flex items-center gap-2 pl-4">
                        <span
                            className={cn(
                                "size-5 rounded-sm border border-primary-foreground dark:border-border",
                                swatch,
                            )}
                        />
                        <span className="flex-1">{name}:</span>
                        {value};
                    </p>
                ))}
                <p className="flex items-center gap-1">
                    {"}"}
                    <span
                        className={cn(
                            "h-4 w-1.5 bg-primary-foreground dark:bg-foreground",
                            MOVES.blink,
                        )}
                    />
                </p>
            </div>
            <Button variant="secondary" className="w-full">
                <DownloadIcon />
                Export CSS
            </Button>
        </Tile>
    ),
    appearanceSettings: () => (
        <Tile>
            <TileTitle title="Appearance" />
            <Steps count={3} every={3}>
                {(step) => (
                    <div className="grid grid-cols-3 gap-2">
                        {MODES.map((mode, index) => (
                            <div
                                key={mode}
                                className="flex flex-col items-center gap-1.5"
                            >
                                <div
                                    className={cn(
                                        "w-full rounded-xl border-2 p-0.5 transition-colors duration-500",
                                        index === step
                                            ? "border-secondary"
                                            : "border-transparent",
                                    )}
                                >
                                    {mode === "Light" && (
                                        <PhonePreview className="bg-background text-foreground dark:bg-foreground dark:text-background" />
                                    )}
                                    {mode === "Dark" && (
                                        <PhonePreview className="bg-foreground text-background dark:bg-background dark:text-foreground" />
                                    )}
                                    {mode === "Auto" && (
                                        <PhonePreview className="bg-linear-to-br from-background from-50% to-muted to-50% text-foreground" />
                                    )}
                                </div>
                                <span
                                    className={cn(
                                        "text-xs",
                                        index === step && "font-semibold",
                                    )}
                                >
                                    {mode}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </Steps>
            <div className="flex items-center justify-between border-t pt-3">
                <span className="font-medium">Accent</span>
                <span className="flex gap-2">
                    {ACCENTS.map((color, index) => (
                        <span
                            key={color}
                            className={cn(
                                "flex size-6 items-center justify-center rounded-full text-light",
                                color,
                            )}
                        >
                            {index === 0 && <CheckIcon className="size-4" />}
                        </span>
                    ))}
                </span>
            </div>
            <div className="flex flex-col gap-2">
                <span className="font-medium">Text size</span>
                <div className="flex items-center gap-3">
                    <span className="text-xs">A</span>
                    <Slider
                        label="Text size"
                        labelHidden
                        value={55}
                        className="flex-1"
                    />
                    <span className="text-2xl">A</span>
                </div>
            </div>
        </Tile>
    ),
};
