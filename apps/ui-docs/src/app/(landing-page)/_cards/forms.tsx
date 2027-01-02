import {
    BellIcon,
    CheckIcon,
    ChevronDownIcon,
    FileTextIcon,
    FrownIcon,
    HashIcon,
    HeartIcon,
    LaughIcon,
    LockIcon,
    MailIcon,
    MapPinIcon,
    MehIcon,
    MonitorIcon,
    MoonIcon,
    PaletteIcon,
    SlidersHorizontalIcon,
    SmartphoneIcon,
    SmileIcon,
    SunIcon,
    TabletIcon,
    TreesIcon,
    WifiIcon,
    XIcon,
} from "lucide-react";

import {
    Attachment,
    AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle,
} from "@/components/ui/attachment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputOtp } from "@/components/ui/input-otp";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

/** `on` has the steps in which the switch is on. */
const PREFERENCES = [
    {
        name: "Dark mode",
        text: "From sunset to sunrise",
        icon: MoonIcon,
        tone: "bg-tone-10-accent text-tone-10-dark",
        on: [0, 1],
    },
    {
        name: "Release news",
        text: "Once for each version",
        icon: BellIcon,
        tone: "bg-tone-7-accent text-tone-7-dark",
        on: [0, 1, 3],
    },
    {
        name: "Line numbers",
        text: "Beside every example",
        icon: HashIcon,
        tone: "bg-tone-3-accent text-tone-3-dark",
        on: [1, 2, 3],
    },
];

const CHECKS = [
    { name: "Every link works", text: "64 links" },
    { name: "Dark theme", text: "12 pages" },
    { name: "Keyboard", text: "All parts" },
];

const FACES = [
    { name: "Hard", icon: FrownIcon },
    { name: "Fine", icon: MehIcon },
    { name: "Good", icon: SmileIcon },
    { name: "Easy", icon: LaughIcon },
];

const SWATCHES = [
    "bg-tone-1",
    "bg-tone-2",
    "bg-tone-3",
    "bg-tone-4",
    "bg-tone-5",
    "bg-tone-6",
    "bg-tone-7",
    "bg-tone-8",
    "bg-tone-9",
    "bg-tone-10",
];

/** The looks the color card goes through. */
const PICKS = [
    { name: "Grape", swatch: 9, look: "bg-tone-10-accent text-tone-10-dark" },
    { name: "Sea", swatch: 1, look: "bg-tone-2-accent text-tone-2-dark" },
    { name: "Moss", swatch: 3, look: "bg-tone-4-accent text-tone-4-dark" },
];

const SIZES = [4, 6, 9, 7, 11, 14, 18, 16, 20, 15, 12, 13, 9, 6, 8, 5, 3, 4];

const RULES = ["12 letters", "A number", "A symbol", "Not a name"];

const WORDS = ["Weak", "Fair", "Good", "Strong"];

const GIFTS = [
    { sum: "$10", trees: "2 young trees" },
    { sum: "$25", trees: "5 young trees" },
    { sum: "$50", trees: "10 young trees" },
    { sum: "$100", trees: "20 young trees" },
];

const FORMATS = [
    {
        currency: "EUR",
        clock: "24 h",
        date: "Tue, 9 March, 18:30",
        price: "€1,249.00",
    },
    {
        currency: "USD",
        clock: "12 h",
        date: "Tue, March 9, 6:30 PM",
        price: "$1,249.00",
    },
];

/*** Cards about things to fill in and to choose. */
export const cards = {
    jobApplication: () => (
        <Tile className="border-0 bg-tone-10-accent p-3 text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
            <div>
                <p className="text-lg leading-6 font-semibold">
                    Product designer
                </p>
                <p className="flex items-center gap-1 text-xs dark:text-muted-foreground">
                    <MapPinIcon className="size-3" /> Lisbon, 3 days in the
                    office
                </p>
            </div>
            <div className="space-y-2 rounded-lg bg-card p-3 text-foreground dark:bg-background">
                <Attachment state="ready" className="w-full flex-nowrap">
                    <AttachmentMedia>
                        <FileTextIcon />
                    </AttachmentMedia>
                    <AttachmentContent>
                        <AttachmentTitle>Maya-CV.pdf</AttachmentTitle>
                        <AttachmentDescription>240 KB</AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Remove the file"
                        >
                            <XIcon />
                        </Button>
                    </AttachmentActions>
                </Attachment>
                <div className="space-y-1">
                    <Textarea
                        readOnly
                        rows={3}
                        resize="none"
                        label="Why this role?"
                        defaultValue="I like making hard things feel easy, and I use your app every week."
                    />
                </div>
                <Button className="w-full">Send application</Button>
            </div>
        </Tile>
    ),
    preferences: () => (
        <Steps count={4}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <p className="flex items-center justify-between border-b p-4 text-lg leading-6 font-semibold">
                        Preferences
                        <SlidersHorizontalIcon className="size-5" />
                    </p>
                    <div className="space-y-3 p-4">
                        {PREFERENCES.map(
                            ({ name, text, icon: Icon, tone, on }) => (
                                <div
                                    key={name}
                                    className="flex items-center gap-3"
                                >
                                    <span
                                        className={`grid size-9 place-items-center rounded-lg ${tone}`}
                                    >
                                        <Icon className="size-5" />
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-semibold">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                    <Switch
                                        aria-label={name}
                                        checked={on.includes(step)}
                                    />
                                </div>
                            ),
                        )}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    toggleTiles: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Split>
                    <Tile className="border-0 bg-tone-7-accent text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="flex items-center justify-between">
                            <BellIcon
                                className={`size-5 dark:text-tone-7-dark ${MOVES.sway}`}
                            />
                            <Switch aria-label="News" checked={step === 0} />
                        </div>
                        <div
                            className={cn(
                                "space-y-1 transition-opacity duration-300",
                                step === 1 && "opacity-30",
                            )}
                        >
                            {["w-full", "w-3/4"].map((width) => (
                                <span
                                    key={width}
                                    className="flex items-center gap-1 rounded-md bg-card p-1.5 dark:bg-muted-accent"
                                >
                                    <span className="size-2 rounded-full bg-tone-7" />
                                    <span
                                        className={`h-1.5 rounded-full bg-muted-accent dark:bg-muted ${width}`}
                                    />
                                </span>
                            ))}
                        </div>
                        <p className="font-semibold">News</p>
                    </Tile>
                    <Tile>
                        <div className="flex items-center justify-between">
                            <WifiIcon className="size-5" />
                            <Switch aria-label="Offline" checked={step === 1} />
                        </div>
                        <div className="flex h-11 items-end gap-1">
                            {["h-3", "h-5", "h-8", "h-11"].map((height) => (
                                <span
                                    key={height}
                                    className={cn(
                                        "flex-1 rounded-sm transition-colors duration-300",
                                        height,
                                        step === 1
                                            ? "bg-muted-accent"
                                            : "bg-tone-2",
                                    )}
                                />
                            ))}
                        </div>
                        <p className="font-semibold">Offline</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    emailCode: () => (
        <Steps count={5} start={3} every={1}>
            {(step) => (
                <Tile className="items-center border-0 bg-tone-10-accent text-center text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <span className="grid size-20 place-items-center rounded-full border border-dashed border-tone-10 dark:border-muted-dark">
                        <span className="grid size-14 place-items-center rounded-full bg-card dark:bg-tone-10-accent dark:text-tone-10-dark">
                            <MailIcon className={cn("size-6", MOVES.float)} />
                        </span>
                    </span>
                    <TileTitle
                        title="Enter your code"
                        text={
                            <span className="text-tone-10-dark dark:text-muted-foreground">
                                Sent to your email
                            </span>
                        }
                    />
                    <div className="flex h-14 items-center rounded-lg bg-card p-2 text-foreground dark:bg-background">
                        <InputOtp
                            label="Code"
                            labelHidden
                            maxLength={4}
                            value={"2461".slice(0, step)}
                        />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    donation: () => (
        <Steps count={GIFTS.length} start={1}>
            {(step) => (
                <Tile className="gap-0 p-2">
                    <div className="relative overflow-hidden rounded-lg">
                        <Picture number={52} isMoving className="h-24" />
                        <Badge
                            variant="outline"
                            className="absolute top-2 left-2 bg-card"
                        >
                            12 days left
                        </Badge>
                    </div>
                    <div className="space-y-3 p-2 pt-3">
                        <div className="space-y-2">
                            <p className="text-lg leading-6 font-semibold">
                                Bring back the old forest
                            </p>
                            <div className="h-2 overflow-hidden rounded-full bg-success-light">
                                <div
                                    className="h-full origin-left bg-success"
                                    style={{ scale: "0.7 1" }}
                                />
                            </div>
                            <p className="flex justify-between text-xs text-muted-foreground">
                                <span>
                                    <span className="font-semibold text-foreground">
                                        $8,400
                                    </span>{" "}
                                    of $12,000
                                </span>
                                312 people gave
                            </p>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {GIFTS.map(({ sum }, index) => (
                                <span
                                    key={sum}
                                    className={cn(
                                        "rounded-lg border py-2 text-center font-semibold tabular-nums transition-colors duration-300",
                                        index === step &&
                                            "border-success-dark bg-success-accent text-success-dark",
                                    )}
                                >
                                    {sum}
                                </span>
                            ))}
                        </div>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <TreesIcon className="size-4 text-success-dark" />
                            {GIFTS[step]!.sum} plants {GIFTS[step]!.trees}
                        </p>
                        <Button className="w-full">
                            <HeartIcon /> Donate {GIFTS[step]!.sum}
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    widthRange: () => {
        const step = 0;

        const [low, high] = (
            [
                [20, 85],
                [0, 50],
                [45, 100],
            ] as const
        )[step]!;

        return (
            <Tile>
                <TileTitle title="Screen width" text="Where this part shows" />
                <div className="flex items-end justify-center gap-4">
                    {[SmartphoneIcon, TabletIcon, MonitorIcon].map(
                        (Icon, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "grid size-14 place-items-center rounded-lg transition-colors duration-300",
                                    low <= index * 40 + 10 &&
                                        high >= index * 40 + 10
                                        ? "bg-tone-1-accent text-tone-1-dark"
                                        : "bg-muted-accent text-muted-foreground",
                                )}
                            >
                                <Icon
                                    className={
                                        ["size-5", "size-7", "size-9"][index]
                                    }
                                />
                            </span>
                        ),
                    )}
                </div>
                <div>
                    <div className="flex h-10 items-end gap-0.5 px-2">
                        {SIZES.map((size, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "flex-1 rounded-t-sm transition-colors duration-300",
                                    index * 5.8 >= low && index * 5.8 <= high
                                        ? "bg-tone-1"
                                        : "bg-muted-accent",
                                )}
                                style={{ height: `${size * 2}px` }}
                            />
                        ))}
                    </div>
                    <Slider
                        label="Screen width"
                        labelHidden
                        value={[low, high]}
                    />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                    <p>320 px</p>
                    <p>1600 px</p>
                </div>
            </Tile>
        );
    },
    releaseChecklist: () => (
        <Steps count={4} start={2} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between bg-tone-4-accent p-4 text-tone-4-dark dark:bg-muted-accent dark:text-foreground">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Before release
                            </p>
                            <p className="text-xs">{step} of 3 done</p>
                        </div>
                        <svg viewBox="0 0 36 36" className="size-12 -rotate-90">
                            <circle
                                cx="18"
                                cy="18"
                                r="15"
                                fill="none"
                                strokeWidth="5"
                                className="stroke-card"
                            />
                            <circle
                                cx="18"
                                cy="18"
                                r="15"
                                fill="none"
                                strokeWidth="5"
                                strokeDasharray={`${step * 31.4} 95`}
                                className="stroke-tone-4"
                            />
                        </svg>
                    </div>
                    <ol className="p-4">
                        {CHECKS.map(({ name, text }, index) => (
                            <li key={name} className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <span
                                        className={cn(
                                            "grid size-6 place-items-center rounded-full border transition-colors duration-300",
                                            step > index &&
                                                "border-tone-4 bg-tone-4-accent text-tone-4-dark",
                                        )}
                                    >
                                        <CheckIcon
                                            className={cn(
                                                "size-4 transition-opacity duration-300",
                                                step <= index && "opacity-0",
                                            )}
                                        />
                                    </span>
                                    {index < 2 && (
                                        <span className="h-4 w-0.5 bg-muted-accent" />
                                    )}
                                </div>
                                <p className="flex h-6 flex-1 items-center justify-between">
                                    <span className="font-semibold">
                                        {name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {text}
                                    </span>
                                </p>
                            </li>
                        ))}
                    </ol>
                </Tile>
            )}
        </Steps>
    ),
    themeChoice: () => {
        const step = 0;

        return (
            <Split>
                {["Light", "Dark"].map((name, index) => (
                    <Tile
                        key={name}
                        className={cn(
                            "gap-2 p-2",
                            step === index &&
                                "border-primary dark:border-muted-dark",
                        )}
                    >
                        <div
                            className={cn(
                                "space-y-1.5 rounded-lg p-2",
                                index === 0 ? "bg-light" : "bg-dark",
                            )}
                        >
                            <span className="block h-2 w-1/2 rounded-full bg-tone-10" />
                            <span className="block h-1.5 rounded-full bg-muted" />
                            <span className="block h-1.5 w-3/4 rounded-full bg-muted" />
                            <span className="block h-5 w-2/3 rounded-sm bg-tone-2" />
                        </div>
                        <p className="flex items-center justify-between px-1 font-semibold">
                            {name}
                            <span
                                className={cn(
                                    "grid size-5 place-items-center rounded-full border transition-colors duration-300",
                                    step === index &&
                                        "border-primary bg-primary text-primary-foreground",
                                )}
                            >
                                <CheckIcon
                                    className={cn(
                                        "size-3",
                                        step !== index && "opacity-0",
                                    )}
                                />
                            </span>
                        </p>
                    </Tile>
                ))}
            </Split>
        );
    },
    surveyQuestion: () => (
        <Steps count={4} start={2} every={2}>
            {(step) => (
                <Tile look="primary" className="gap-4">
                    <div className="flex items-center gap-1.5">
                        {[0, 1, 2, 3].map((dot) => (
                            <span
                                key={dot}
                                className={cn(
                                    "h-1.5 flex-1 rounded-full",
                                    dot < 2 ? "bg-tone-6" : "bg-muted",
                                )}
                            />
                        ))}
                        <p className="pl-1 text-xs">2 of 4</p>
                    </div>
                    <p className="text-lg leading-6 font-semibold">
                        How easy was the first page to build?
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                        {FACES.map(({ name, icon: Icon }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex flex-col items-center gap-1 rounded-lg py-2 transition-[background-color,color,scale] duration-300",
                                    step === index &&
                                        "scale-110 bg-tone-6-accent text-tone-6-dark dark:bg-muted-light",
                                )}
                            >
                                <Icon className="size-7" />
                                <p className="text-xs">{name}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    brightness: () => (
        <Steps count={4} start={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative h-32">
                        <Picture number={107} className="h-full" />
                        <div
                            className="absolute inset-0 bg-overlay transition-opacity duration-500"
                            style={{ opacity: [1, 0.6, 0.25, 0][step] }}
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground">
                            Brightness {[30, 50, 70, 90][step]}%
                        </span>
                    </div>
                    <div className="flex items-center gap-3 p-4">
                        <MoonIcon className="size-5 shrink-0" />
                        <Slider
                            label="Brightness"
                            labelHidden
                            value={[30, 50, 70, 90][step]!}
                            className="flex-1"
                        />
                        <SunIcon className="size-5 shrink-0" />
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    tagsField: () => (
        <Steps count={3} start={2}>
            {(step) => (
                <Tile className="border-0 bg-tone-9-accent text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                    <p className="flex items-center justify-between text-lg leading-6 font-semibold">
                        Page tags
                        <HashIcon className="size-5 dark:text-tone-9-dark" />
                    </p>
                    <div className="flex h-20 flex-wrap content-start gap-1.5 rounded-lg bg-card p-2 dark:bg-muted-accent">
                        {["forms", "inputs", "themes", "access"].map(
                            (tag, index) => (
                                <span
                                    key={tag}
                                    className={cn(
                                        "flex h-6 items-center gap-1 rounded-full bg-tone-9-accent px-2 text-xs font-semibold transition-opacity duration-300 dark:text-tone-9-dark",
                                        index > step + 1 && "opacity-0",
                                    )}
                                >
                                    {tag}
                                    <XIcon className="size-3" />
                                </span>
                            ),
                        )}
                        <span className="flex h-6 items-center">
                            <span
                                className={`h-4 w-0.5 bg-tone-9 ${MOVES.blink}`}
                            />
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <p className="flex-1 text-xs dark:text-muted-foreground">
                            Often used
                        </p>
                        <Badge variant="muted-outline">+ color</Badge>
                        <Badge variant="muted-outline">+ layout</Badge>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    brandColor: () => (
        <Steps count={3}>
            {(step) => {
                const pick = PICKS[step]!;

                return (
                    <Tile>
                        <div
                            className={cn(
                                "flex h-24 flex-col justify-between rounded-lg p-3 transition-colors duration-500",
                                pick.look,
                                "dark:bg-muted-accent",
                            )}
                        >
                            <PaletteIcon className="size-5" />
                            <p className="flex items-end justify-between">
                                <span className="text-2xl font-semibold">
                                    {pick.name}
                                </span>
                                <span className="text-xs">Brand color</span>
                            </p>
                        </div>
                        <div className="grid grid-cols-5 place-items-center gap-2">
                            {SWATCHES.map((swatch, index) => (
                                <span
                                    key={swatch}
                                    className={cn(
                                        "grid size-9 place-items-center rounded-full border border-transparent transition-colors duration-300",
                                        pick.swatch === index &&
                                            "border-foreground",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "size-7 rounded-full",
                                            swatch,
                                        )}
                                    />
                                </span>
                            ))}
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    passwordStrength: () => {
        const step = 2;

        return (
            <Tile>
                <div className="flex items-center gap-3 rounded-lg border p-3">
                    <LockIcon className="size-4 shrink-0" />
                    <span className="flex flex-1 gap-1">
                        {Array.from({ length: 14 }, (_, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "size-2 rounded-full bg-foreground transition-opacity duration-300",
                                    index >= 5 + step * 3 && "opacity-0",
                                )}
                            />
                        ))}
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    {[0, 1, 2, 3].map((bar) => (
                        <span
                            key={bar}
                            className={cn(
                                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                                bar > step
                                    ? "bg-muted-accent"
                                    : [
                                          "bg-danger",
                                          "bg-warn",
                                          "bg-tone-2",
                                          "bg-success",
                                      ][step],
                            )}
                        />
                    ))}
                    <p className="w-14 text-right text-xs font-semibold">
                        {WORDS[step]}
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                    {RULES.map((rule, index) => (
                        <p
                            key={rule}
                            className={cn(
                                "flex items-center gap-1.5 rounded-md p-1.5 text-xs transition-colors duration-300",
                                step >= index
                                    ? "bg-success-accent text-success-dark"
                                    : "bg-muted-accent text-muted-foreground",
                            )}
                        >
                            <CheckIcon className="size-3 shrink-0" />
                            {rule}
                        </p>
                    ))}
                </div>
            </Tile>
        );
    },
    languageSettings: () => (
        <Steps count={2}>
            {(step) => {
                const { currency, clock, date, price } = FORMATS[step]!;
                return (
                    <Tile>
                        <p className="text-lg leading-6 font-semibold">
                            Language and region
                        </p>
                        <div className="flex items-center justify-between">
                            <span className="font-medium">Language</span>
                            <Button size="sm" variant="outline">
                                English <ChevronDownIcon />
                            </Button>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-medium">Currency</span>
                            <ToggleGroup
                                label="Currency"
                                size="sm"
                                options={["EUR", "USD"]}
                                value={[currency]}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="font-medium">Time format</span>
                            <ToggleGroup
                                label="Time format"
                                size="sm"
                                options={["24 h", "12 h"]}
                                value={[clock]}
                            />
                        </div>
                        <div className="rounded-lg bg-tone-10-accent p-3 text-tone-10-dark dark:bg-muted-accent dark:text-foreground">
                            <p className="text-xs font-medium">Preview</p>
                            <p className="text-2xl font-semibold tabular-nums">
                                {price}
                            </p>
                            <p className="text-xs">{date}</p>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
};
