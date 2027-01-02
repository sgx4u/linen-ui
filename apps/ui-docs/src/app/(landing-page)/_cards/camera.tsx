import {
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CrosshairIcon,
    ImageIcon,
    RotateCwIcon,
    SmartphoneIcon,
    UploadIcon,
    XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Split, Tile, TileTitle } from "../_components/Tile";

const FILTERS = [
    { name: "Plain", look: "" },
    { name: "Mono", look: "grayscale" },
    { name: "Warm", look: "sepia" },
    { name: "Cool", look: "hue-rotate-180" },
];

const HANDLES = [
    "-top-1.5 -left-1.5",
    "-top-1.5 -right-1.5",
    "-bottom-1.5 -left-1.5",
    "-right-1.5 -bottom-1.5",
];

const SLIDERS = [
    { name: "Light", values: ["0.6", "0.75", "0.68"] },
    { name: "Contrast", values: ["0.45", "0.45", "0.6"] },
    { name: "Color", values: ["0.8", "0.55", "0.7"] },
];

const FRAMES = [
    { number: 25, label: "12" },
    { number: 34, label: "13" },
    { number: 59, label: "14" },
];

const TICKS = Array.from({ length: 25 }, (_, index) => index);

const ZOOMS = [
    { scale: "1", size: 20 },
    { scale: "1.25", size: 55 },
    { scale: "1.5", size: 85 },
];

const SHOTS = [67, 99, 7];

const FOCUS = [
    { x: -25, look: "[&>img]:object-left" },
    { x: 0, look: "[&>img]:object-center" },
    { x: 22, look: "[&>img]:object-right" },
];

const CUTS = [
    { name: "1:1", size: "size-16" },
    { name: "16:9", size: "h-16 w-28" },
    { name: "4:5", size: "h-16 w-13" },
];

const PHOTOS = [
    54, 117, 101, 56, 47, 97, 45, 130, 36, 99, 105, 28, 55, 67, 46, 98, 52, 134,
    132, 90, 58, 104, 133, 57,
];

/*** Cards about cameras and photos. */
export const cards = {
    profilePhoto: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile>
                    <TileTitle title="Profile photo" />
                    <div className="relative h-40 overflow-hidden rounded-lg bg-dark">
                        {["opacity-40", "[clip-path:circle(72px)]"].map(
                            (layer) => (
                                <div
                                    key={layer}
                                    className={cn("absolute inset-0", layer)}
                                >
                                    <div
                                        className="size-full transition-transform duration-700"
                                        style={{ scale: ZOOMS[step]!.scale }}
                                    >
                                        <Picture
                                            number={30}
                                            className="h-full"
                                        />
                                    </div>
                                </div>
                            ),
                        )}
                        <span className="absolute inset-x-0 inset-y-2 mx-auto w-36 rounded-full border-2 border-light" />
                    </div>
                    <div className="flex items-center gap-2">
                        <ImageIcon className="size-4" />
                        <Slider
                            label="Photo size"
                            labelHidden
                            value={ZOOMS[step]!.size}
                        />
                        <ImageIcon className="size-6" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline">
                            Cancel
                        </Button>
                        <Button size="sm">Save photo</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    photoFilters: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile className="gap-2 p-2">
                    <div className="relative h-40 overflow-hidden rounded-lg">
                        {FILTERS.map(({ name, look }, index) => (
                            <Picture
                                key={name}
                                number={20}
                                className={cn(
                                    "absolute inset-0 h-full transition-opacity duration-700",
                                    look,
                                    index !== step && "opacity-0",
                                )}
                            />
                        ))}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                        {FILTERS.map(({ name, look }, index) => (
                            <div key={name} className="text-center">
                                <Picture
                                    number={20}
                                    className={cn(
                                        "h-14 rounded-md border-2",
                                        look,
                                        index === step
                                            ? "border-foreground"
                                            : "border-transparent",
                                    )}
                                />
                                <p
                                    className={cn(
                                        "text-xs",
                                        index === step
                                            ? "font-semibold"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {name}
                                </p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    cropPhoto: () => (
        <Tile look="primary">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Crop</p>
                <p className="text-xs">1200 x 800</p>
            </div>
            <div className="relative h-44">
                <Picture
                    number={145}
                    className="h-full rounded-sm opacity-40"
                />
                <div className="absolute inset-x-8 inset-y-4">
                    <Picture number={145} className="h-full" />
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 border-2 border-light">
                        {TICKS.slice(0, 9).map((cell) => (
                            <span
                                key={cell}
                                className={cn(
                                    "border-light",
                                    cell % 3 < 2 && "border-r",
                                    cell < 6 && "border-b",
                                )}
                            />
                        ))}
                    </div>
                    {HANDLES.map((handle) => (
                        <span
                            key={handle}
                            className={cn(
                                "absolute size-3 rounded-full bg-light shadow-md",
                                handle,
                            )}
                        />
                    ))}
                </div>
            </div>
            <div className="flex justify-between text-xs">
                <span>Free</span>
                <span>1:1</span>
                <Badge variant="secondary">3:2</Badge>
                <span>4:5</span>
                <span>16:9</span>
            </div>
        </Tile>
    ),
    photoAdjustments: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="relative h-64 justify-end border-0 p-2">
                    <Picture number={141} className="absolute inset-0 h-full" />
                    <div className="relative space-y-2 rounded-lg bg-overlay p-3 text-light">
                        {SLIDERS.map(({ name, values }) => (
                            <div key={name} className="flex items-center gap-2">
                                <span className="w-14 text-xs">{name}</span>
                                <div className="relative h-4 flex-1">
                                    <span className="absolute inset-x-0 top-1.5 h-1 rounded-full bg-muted-foreground" />
                                    <span
                                        className="absolute inset-x-0 top-1.5 h-1 origin-left rounded-full bg-light transition-transform duration-700"
                                        style={{ scale: `${values[step]} 1` }}
                                    />
                                    <span
                                        className="absolute inset-0 transition-transform duration-700"
                                        style={{
                                            translate: `${Number(values[step]) * 100}% 0`,
                                        }}
                                    >
                                        <span className="absolute top-0 -left-2 size-4 rounded-full bg-light shadow-md" />
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    imageLoading: () => (
        <Split>
            {[false, true].map((isLoaded) => (
                <div
                    key={String(isLoaded)}
                    className="relative overflow-hidden rounded-xl shadow-lg"
                >
                    <Picture
                        number={42}
                        className={cn(
                            "h-32",
                            !isLoaded && "[&>img]:scale-125 [&>img]:blur-md",
                        )}
                    />
                    {!isLoaded && (
                        <span className="absolute inset-0 flex items-center justify-center text-light">
                            <Loader />
                        </span>
                    )}
                    <Badge
                        variant={isLoaded ? "success" : "secondary"}
                        className="absolute bottom-2 left-2"
                    >
                        {isLoaded ? "84 KB" : "1 KB blur"}
                    </Badge>
                </div>
            ))}
        </Split>
    ),
    beforeAndAfter: () => (
        <Tile className="gap-2 p-2">
            <div className="relative h-40 overflow-hidden rounded-lg">
                <Picture number={9} className="h-full" />
                <Picture
                    number={9}
                    className="absolute inset-0 h-full grayscale [clip-path:inset(0_50%_0_0)]"
                />
                <span className="absolute inset-y-0 left-1/2 -ms-px border-s-2 border-light" />
                <span className="absolute top-16 left-1/2 -ms-4 flex size-8 items-center justify-center rounded-full bg-light text-dark shadow-md">
                    <span className={cn("text-xs font-semibold", MOVES.nudge)}>
                        ||
                    </span>
                </span>
                <span className="absolute bottom-2 left-2 rounded-full bg-overlay px-2 py-0.5 text-xs text-light">
                    Before
                </span>
                <span className="absolute right-2 bottom-2 rounded-full bg-overlay px-2 py-0.5 text-xs text-light">
                    After
                </span>
            </div>
        </Tile>
    ),
    filmRoll: () => (
        <Tile className="gap-1.5 bg-dark px-0 py-2 text-light">
            {[0, 1].map((row) => (
                <div
                    key={row}
                    className={cn(
                        "flex justify-between px-2",
                        row === 1 && "order-last",
                    )}
                >
                    {TICKS.slice(0, 16).map((hole) => (
                        <span
                            key={hole}
                            className="h-2 w-2.5 rounded-sm bg-light"
                        />
                    ))}
                </div>
            ))}
            <div className="grid grid-cols-3 gap-2 px-2">
                {FRAMES.map(({ number, label }) => (
                    <div key={number} className="relative">
                        <Picture number={number} className="h-16 rounded-sm" />
                        <span className="absolute right-1 bottom-0 text-xs font-semibold text-light">
                            {label}
                        </span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    photoUploads: () => (
        <Tile className="gap-3">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Add images</p>
                <Badge variant="danger-light">1 failed</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {[17, 13].map((number) => (
                    <div key={number} className="relative">
                        <Picture number={number} className="h-20 rounded-md" />
                        <span className="absolute top-1 right-1 rounded-full bg-success p-0.5 text-success-foreground">
                            <CheckIcon className="size-3" />
                        </span>
                    </div>
                ))}
                <div className="flex h-20 flex-col items-center justify-center gap-1 rounded-md border border-danger bg-danger-accent text-danger-dark">
                    <RotateCwIcon className="size-5" />
                    <p className="text-xs font-semibold">Retry</p>
                </div>
                <div className="relative">
                    <Picture number={150} className="h-20 rounded-md" />
                    <div className="absolute inset-0 flex items-end rounded-md bg-overlay p-2">
                        <div className="w-full space-y-1 text-light">
                            <p className="text-xs">60%</p>
                            <Progress
                                value={60}
                                size="sm"
                                variant="secondary"
                                label="leaf.webp"
                            />
                        </div>
                    </div>
                </div>
                <div className="col-span-2 flex h-20 flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground">
                    <UploadIcon className="size-5" />
                    <p className="text-xs">Drop more here</p>
                </div>
            </div>
        </Tile>
    ),
    panorama: () => (
        <Tile className="relative h-28 justify-between border-0 p-3">
            <Picture
                number={117}
                isMoving
                className="absolute inset-0 h-full"
            />
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-dark to-transparent" />
            <p className="relative self-start rounded-full bg-overlay px-2 py-0.5 text-xs text-light">
                Panorama
            </p>
            <div className="relative flex items-center gap-2 text-light">
                <span className="text-xs font-semibold">Move right</span>
                <span className="h-0.5 flex-1 rounded-full bg-light" />
                <span className={cn("text-lg leading-6", MOVES.nudge)}>→</span>
            </div>
        </Tile>
    ),
    slideshow: () => (
        <Steps count={5} every={2} start={1}>
            {(step) => (
                <Tile className="items-center border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="relative h-36 w-full">
                        <span className="absolute inset-y-4 left-0 w-12 rounded-lg bg-tone-10 dark:bg-muted-light" />
                        <span className="absolute inset-y-4 right-0 w-12 rounded-lg bg-tone-10 dark:bg-muted-light" />
                        <Picture
                            number={80}
                            isMoving
                            className="absolute inset-y-0 left-6 h-full w-52 rounded-lg shadow-lg"
                        />
                    </div>
                    <div className="flex gap-1.5">
                        {[0, 1, 2, 3, 4].map((dot) => (
                            <span
                                key={dot}
                                className={cn(
                                    "size-2 rounded-full transition-colors duration-500",
                                    dot === step
                                        ? "bg-tone-10-dark"
                                        : "bg-card dark:bg-muted-accent",
                                )}
                            />
                        ))}
                    </div>
                    <p className="font-semibold">Snow and moon</p>
                </Tile>
            )}
        </Steps>
    ),
    photoViewer: () => (
        <Steps count={3} every={3}>
            {(step) => (
                <Tile className="gap-2 border-dark bg-dark p-3 text-light">
                    <div className="flex items-center justify-between">
                        <p className="text-xs">{step + 1} of 3</p>
                        <XIcon className="size-4" />
                    </div>
                    <div className="relative h-40 overflow-hidden rounded-lg">
                        {SHOTS.map((number, index) => (
                            <Picture
                                key={number}
                                number={number}
                                className={cn(
                                    "absolute inset-0 h-full transition-opacity duration-700",
                                    index !== step && "opacity-0",
                                )}
                            />
                        ))}
                        {[ChevronLeftIcon, ChevronRightIcon].map(
                            (Icon, side) => (
                                <span
                                    key={side}
                                    className={cn(
                                        "absolute top-16 rounded-full bg-overlay p-1.5",
                                        side ? "right-2" : "left-2",
                                    )}
                                >
                                    <Icon className="size-4" />
                                </span>
                            ),
                        )}
                    </div>
                    <div className="flex justify-center gap-2">
                        {SHOTS.map((number, index) => (
                            <Picture
                                key={number}
                                number={number}
                                className={cn(
                                    "h-10 w-14 rounded-md border-2",
                                    index === step
                                        ? "border-light"
                                        : "border-transparent opacity-40",
                                )}
                            />
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    altText: () => (
        <Split ratio="2:3">
            <Picture number={5} className="h-full rounded-xl shadow-lg" />
            <Tile className="gap-2 p-3">
                <Textarea
                    label="Alt text"
                    size="sm"
                    rows={4}
                    resize="none"
                    defaultValue="A pink bud on a dark green ground."
                    name="alt"
                />
                <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">34 / 125</p>
                    <Badge variant="success-light">Good</Badge>
                </div>
            </Tile>
        </Split>
    ),
    focalPoint: () => (
        <Steps count={3} every={3} start={1}>
            {(step) => (
                <Tile look="secondary" className="gap-2">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Focal point
                        </p>
                        <CrosshairIcon className="size-5 dark:text-secondary-dark" />
                    </div>
                    <div className="relative h-36 overflow-hidden rounded-lg">
                        <Picture number={37} className="h-full" />
                        <span
                            className="absolute inset-0 transition-transform duration-700"
                            style={{ translate: `${FOCUS[step]!.x}% 0` }}
                        >
                            <span className="absolute top-14 left-1/2 -ms-4 flex size-8 items-center justify-center rounded-full border-2 border-light bg-overlay">
                                <span className="size-2 rounded-full bg-light" />
                            </span>
                        </span>
                    </div>
                    <div className="flex items-end justify-between gap-2">
                        {CUTS.map(({ name, size }) => (
                            <div key={name} className="text-center text-xs">
                                <Picture
                                    number={37}
                                    className={cn(
                                        "rounded-md",
                                        size,
                                        FOCUS[step]!.look,
                                    )}
                                />
                                <p className="pt-1">{name}</p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    photoImport: () => (
        <Steps count={5}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center gap-3">
                        <SmartphoneIcon className="size-6" />
                        <div className="flex-1">
                            <p className="text-lg leading-6 font-semibold">
                                Importing photos
                            </p>
                            <p className="text-xs">From your phone</p>
                        </div>
                        <XIcon className="size-4" />
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                        {PHOTOS.map((number, index) => (
                            <div
                                key={number}
                                className={cn(
                                    "transition-opacity duration-300",
                                    index >= 18 + step && "opacity-30",
                                )}
                            >
                                <Picture
                                    number={number}
                                    className="aspect-square rounded-md"
                                />
                            </div>
                        ))}
                    </div>
                    <Progress
                        value={18 + step}
                        max={24}
                        variant="success"
                        label="Photos imported"
                    />
                    <p className="flex justify-between text-xs">
                        <span className="tabular-nums">
                            {18 + step} of 24 done
                        </span>
                        Keep the phone plugged in
                    </p>
                </Tile>
            )}
        </Steps>
    ),
};
