import type { JSX } from "react";

import {
    ArrowRightIcon,
    CameraIcon,
    CheckIcon,
    ClockIcon,
    CopyIcon,
    LockIcon,
    MapPinIcon,
    PhoneIcon,
    PlusIcon,
    SearchIcon,
    SendIcon,
    ShoppingBagIcon,
    StarIcon,
    XIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Radio } from "@/components/ui/radio";
import { Rating } from "@/components/ui/rating";
import { Slider } from "@/components/ui/slider";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

const BASKET = [
    { name: "Fountain pen", text: "Black, fine", price: "$48.00", picture: 91 },
    {
        name: "Scented candles",
        text: "Set of two",
        price: "$26.00",
        picture: 108,
    },
];

const LAPTOPS = [
    { memory: "16 GB", storage: "512 GB", total: "$1,299" },
    { memory: "32 GB", storage: "512 GB", total: "$1,499" },
    { memory: "32 GB", storage: "1 TB", total: "$1,699" },
];

const PRICES = [
    { range: [40, 180], count: 24 },
    { range: [40, 240], count: 31 },
    { range: [80, 180], count: 17 },
] as const;

const BARS = [
    "h-2",
    "h-3",
    "h-5",
    "h-8",
    "h-10",
    "h-9",
    "h-12",
    "h-10",
    "h-7",
    "h-8",
    "h-5",
    "h-6",
    "h-4",
    "h-3",
    "h-2",
    "h-1",
];

const FINISHES = [
    { name: "White", look: "border bg-light" },
    { name: "Ocean", look: "bg-tone-2" },
    { name: "Slate", look: "bg-muted-foreground" },
];

const PAINTS = [
    { name: "Deep teal", look: "bg-tone-3" },
    { name: "Leaf", look: "bg-tone-5" },
    { name: "Amber", look: "bg-tone-7" },
];

const AMOUNTS = ["$25", "$50", "$100"];

const BOUQUETS = [
    { name: "Pink", picture: 36, swatch: "bg-tone-9" },
    { name: "Coral", picture: 141, swatch: "bg-tone-8" },
    { name: "Orange", picture: 28, swatch: "bg-tone-7" },
    { name: "Purple", picture: 148, swatch: "bg-tone-10" },
];

const STREETS = ["18 Gar", "18 Gard", "18 Garde"];

const STOPS = [
    { title: "Order packed", text: "Monday, 14:20" },
    { title: "On the way", text: "Tuesday, 08:05" },
    { title: "Out for delivery", text: "Today, 10:30" },
    { title: "Delivered", text: "Before 13:00" },
];

const TABS = ["Menu", "Reviews", "Info"];

const MENU = [
    {
        name: "Flat white",
        text: "Double shot, oat milk if you like",
        price: "$4.20",
    },
    { name: "Cinnamon bun", text: "Baked this morning", price: "$3.80" },
    { name: "Avocado toast", text: "Sourdough, egg, chili", price: "$9.50" },
];

const REVIEWS = [
    { name: "Maya", text: "Best buns in town.", stars: "5.0" },
    { name: "Leo", text: "Quiet corner to work in.", stars: "5.0" },
    { name: "Ana", text: "Good coffee, short queue.", stars: "4.0" },
];

const INFO = [
    { icon: MapPinIcon, name: "14 Mill Street", text: "5 minutes on foot" },
    { icon: ClockIcon, name: "Every day", text: "07:30 to 18:00" },
    { icon: PhoneIcon, name: "Call us", text: "For tables of six or more" },
];

/** Renders the photo of a shop category with its name and count on it. */
function Category({
    name,
    count,
    picture,
    isMoving,
    className,
}: {
    name: string;
    count: number;
    picture: number;
    isMoving?: boolean;
    className?: string;
}) {
    return (
        <Tile className={cn("relative gap-0 p-0", className)}>
            <Picture
                number={picture}
                isMoving={isMoving}
                className="absolute inset-0 h-full"
            />
            <div className="relative mt-auto bg-linear-to-t from-dark to-transparent p-3 pt-8 text-light">
                <p className="font-semibold">{name}</p>
                <p className="text-xs">{count} items</p>
            </div>
        </Tile>
    );
}

const CART = [
    { name: "Small speaker", price: "$89.00", picture: 76 },
    { name: "Fresh bouquet", price: "$32.00", picture: 36 },
];

const SHOP = [101, 108, 96, 98, 36, 76];

const STAGES = ["Received", "Preparing", "Packing", "Ready"];

const PRODUCTS = [
    { name: "Candle set", price: "$26.00", picture: 108 },
    { name: "Fresh bouquet", price: "$34.00", picture: 36 },
];

const DELIVERIES = [
    { name: "Standard", day: "Thu, 7 January", price: "Free", total: "$60.00" },
    { name: "Express", day: "Tue, 5 January", price: "$6.00", total: "$66.00" },
    {
        name: "Pick up point",
        day: "Wed, 6 January",
        price: "$2.50",
        total: "$62.50",
    },
];

const STARTERS = [
    { name: "Tomato soup", note: "Basil oil, warm bread", price: "7" },
    { name: "Goat cheese salad", note: "Figs, walnuts, honey", price: "9" },
];

const MAINS = [
    { name: "Sea bass", note: "Lemon butter, new potatoes", price: "21" },
    { name: "Mushroom risotto", note: "Thyme and parmesan", price: "16" },
];

/** Renders one course of the menu: its name between two lines, then dishes. */
function Course({
    name,
    dishes,
}: {
    name: string;
    dishes: typeof STARTERS;
}): JSX.Element {
    return (
        <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 text-xs tracking-widest text-tone-6-dark uppercase">
                <span className="h-px grow bg-tone-6" />
                {name}
                <span className="h-px grow bg-tone-6" />
            </p>
            {dishes.map((dish) => (
                <div key={dish.name} className="flex justify-between gap-2">
                    <div>
                        <p className="font-serif text-base leading-5 font-semibold">
                            {dish.name}
                        </p>
                        <p className="font-serif text-xs text-muted-foreground italic">
                            {dish.note}
                        </p>
                    </div>
                    <span className="font-serif text-base tabular-nums">
                        {dish.price}
                    </span>
                </div>
            ))}
        </div>
    );
}

/** Cards about shops, orders and food. */
export const cards = {
    orderSummary: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center justify-between p-4">
                <p className="text-lg leading-6 font-semibold">Your order</p>
                <span className="text-xs text-muted-foreground">2 items</span>
            </div>
            <div className="space-y-3 px-4 pb-4">
                {BASKET.map(({ name, text, price, picture }) => (
                    <div key={name} className="flex items-center gap-3">
                        <Picture
                            number={picture}
                            className="size-12 rounded-lg"
                        />
                        <div className="flex-1">
                            <p className="font-semibold">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                {text}
                            </p>
                        </div>
                        <p className="font-medium tabular-nums">{price}</p>
                    </div>
                ))}
            </div>
            <div className="space-y-1 border-t bg-muted-accent p-4">
                <p className="flex justify-between text-muted-foreground">
                    Delivery <span>$4.50</span>
                </p>
                <p className="flex justify-between text-lg leading-6 font-semibold">
                    Total <span className="tabular-nums">$78.50</span>
                </p>
                <Button className="mt-2 w-full">
                    <LockIcon /> Pay $78.50
                </Button>
            </div>
        </Tile>
    ),
    sellItem: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={76} className="h-32" />
                <Badge
                    variant="outline"
                    className="absolute right-3 bottom-3 bg-card"
                >
                    <CameraIcon className="size-4" /> 1 of 4
                </Badge>
            </div>
            <div className="space-y-2 p-3">
                <Input aria-label="Title" defaultValue="Wireless speaker" />
                <div className="flex items-center justify-between rounded-lg border px-3 py-1.5">
                    <span className="text-muted-foreground">Price</span>
                    <span className="text-lg font-semibold tabular-nums">
                        $65.00
                    </span>
                </div>
                <ToggleGroup
                    label="Condition"
                    size="sm"
                    options={["New", "Like new", "Used"]}
                    value={["Like new"]}
                    className="grid w-full grid-cols-3"
                />
                <Button className="w-full">Publish listing</Button>
            </div>
        </Tile>
    ),
    productFilters: () => (
        <Steps count={PRICES.length}>
            {(step) => {
                const { range, count } = PRICES[step]!;

                return (
                    <Tile>
                        <div className="flex items-center justify-between">
                            <p className="text-lg leading-6 font-semibold">
                                Filters
                            </p>
                            <Button size="sm" variant="ghost">
                                Clear
                            </Button>
                        </div>
                        <div>
                            <p className="flex justify-between font-medium">
                                Price
                                <span className="tabular-nums">
                                    ${range[0]} to ${range[1]}
                                </span>
                            </p>
                            <div className="mt-2 flex h-12 items-end gap-0.5">
                                {BARS.map((height, index) => (
                                    <span
                                        key={index}
                                        className={cn(
                                            "flex-1 rounded-t-sm transition-colors duration-300",
                                            height,
                                            index * 20 >= range[0] - 20 &&
                                                index * 20 < range[1]
                                                ? "bg-primary"
                                                : "bg-muted-light",
                                        )}
                                    />
                                ))}
                            </div>
                            <Slider
                                label="Price"
                                labelHidden
                                min={0}
                                max={320}
                                value={range}
                            />
                        </div>
                        <div>
                            <p className="mb-1 font-medium">Size</p>
                            <ToggleGroup
                                label="Size"
                                size="sm"
                                options={["XS", "S", "M", "L", "XL"]}
                                value={["M"]}
                                className="grid w-full grid-cols-5 gap-1"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Rating
                                label="Rating"
                                labelHidden
                                readOnly
                                defaultValue={4}
                                size="sm"
                            />
                            <span className="text-xs text-muted-foreground">
                                4 stars and up
                            </span>
                        </div>
                        <Button className="w-full">Show {count} results</Button>
                    </Tile>
                );
            }}
        </Steps>
    ),
    laptopOptions: () => (
        <Steps count={3} start={1}>
            {(step) => {
                const { memory, storage, total } = LAPTOPS[step]!;
                return (
                    <Tile look="primary" className="gap-0 p-0">
                        <Picture number={112} className="h-24" />
                        <div className="space-y-2 p-3">
                            <p className="text-lg leading-6 font-semibold">
                                14 inch laptop
                            </p>
                            <div className="space-y-1 rounded-lg bg-card p-2 text-foreground dark:bg-background">
                                <p className="text-xs font-medium">Memory</p>
                                <ToggleGroup
                                    label="Memory"
                                    size="sm"
                                    options={["16 GB", "32 GB", "64 GB"]}
                                    value={[memory]}
                                    className="grid w-full grid-cols-3"
                                />
                                <p className="text-xs font-medium">Storage</p>
                                <ToggleGroup
                                    label="Storage"
                                    size="sm"
                                    options={["512 GB", "1 TB", "2 TB"]}
                                    value={[storage]}
                                    className="grid w-full grid-cols-3"
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-2xl font-semibold tabular-nums">
                                    {total}
                                </p>
                                <Button size="sm" variant="secondary">
                                    <ShoppingBagIcon /> Add to bag
                                </Button>
                            </div>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    speakerProduct: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-0 p-2">
                    <div className="relative">
                        <Picture number={76} className="h-36 rounded-lg" />
                        <Badge
                            variant="outline"
                            className="absolute top-2 left-2 bg-card"
                        >
                            New
                        </Badge>
                    </div>
                    <div className="space-y-2 p-2">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-lg leading-6 font-semibold">
                                    Room speaker
                                </p>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Rating
                                        label="Rating"
                                        value={4.5}
                                        size="xs"
                                        readOnly
                                    />
                                    128 reviews
                                </div>
                            </div>
                            <p className="text-2xl font-semibold">$79</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {FINISHES.map(({ name, look }, index) => (
                                <span
                                    key={name}
                                    className={cn(
                                        "rounded-full border-2 border-transparent p-0.5 transition-colors duration-300",
                                        index === step && "border-primary",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "block size-5 rounded-full",
                                            look,
                                        )}
                                    />
                                </span>
                            ))}
                            <span className="text-xs text-muted-foreground">
                                {FINISHES[step]!.name}
                            </span>
                        </div>
                        <Button className="w-full">
                            <ShoppingBagIcon /> Add to cart
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    wallPaint: () => (
        <Split ratio="2:1">
            <Tile className="gap-0 p-0">
                <Picture number={96} className="h-36" />
                <div className="space-y-2 p-3">
                    <div>
                        <p className="font-semibold">Deep teal</p>
                        <p className="text-xs text-muted-foreground">
                            Matt wall paint, 2.5 L
                        </p>
                    </div>
                    <p>
                        <span className="text-2xl font-semibold">$34</span> a
                        can
                    </p>
                    <Button size="sm" className="w-full">
                        Add 2 cans
                    </Button>
                </div>
            </Tile>
            <Pile>
                {PAINTS.map(({ name, look }, index) => (
                    <Tile
                        key={name}
                        className={cn(
                            "gap-1 p-2",
                            index === 0 && "border-primary",
                        )}
                    >
                        <span className={cn("min-h-8 grow rounded-md", look)} />
                        <p className="text-center text-xs font-medium">
                            {name}
                        </p>
                    </Tile>
                ))}
            </Pile>
        </Split>
    ),
    giftCard: () => (
        <Steps count={3} start={1}>
            {(step) => (
                <div className="flex flex-col gap-4">
                    <Tile look="secondary">
                        <div className="flex items-center justify-between">
                            <p className="text-xs font-medium">Gift card</p>
                            <p className="text-2xl font-semibold tabular-nums dark:text-secondary-dark">
                                {AMOUNTS[step]}
                            </p>
                        </div>
                        <p className="text-lg leading-6 font-semibold">
                            Happy birthday, Ana! Buy something you love.
                        </p>
                        <p className="text-xs">From Maya</p>
                    </Tile>
                    <Split ratio="1:1:1">
                        {AMOUNTS.map((amount, index) => (
                            <Tile
                                key={amount}
                                className={cn(
                                    "items-center p-2 font-semibold",
                                    index === step &&
                                        "border-primary bg-primary text-primary-foreground",
                                )}
                            >
                                {amount}
                            </Tile>
                        ))}
                    </Split>
                </div>
            )}
        </Steps>
    ),
    bouquetColors: () => (
        <Steps count={BOUQUETS.length}>
            {(step) => (
                <Tile className="gap-0 border-0 bg-tone-9-accent p-0 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="relative h-40">
                        {BOUQUETS.map(({ name, picture }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "absolute inset-0 transition-opacity duration-500",
                                    index !== step && "opacity-0",
                                )}
                            >
                                <Picture number={picture} className="h-40" />
                            </div>
                        ))}
                        <Badge
                            variant="outline"
                            className="absolute top-3 left-3 bg-card text-foreground dark:bg-muted-accent"
                        >
                            Picked this morning
                        </Badge>
                    </div>
                    <div className="space-y-3 p-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-lg leading-6 font-semibold">
                                    Market bouquet
                                </p>
                                <p className="text-xs">
                                    {BOUQUETS[step]!.name}, 15 stems
                                </p>
                            </div>
                            <p className="text-2xl font-semibold">$34</p>
                        </div>
                        <div className="flex gap-2">
                            {BOUQUETS.map(({ name, swatch }, index) => (
                                <span
                                    key={name}
                                    className={cn(
                                        "grid size-8 place-items-center rounded-full border-2 border-transparent transition-colors duration-300",
                                        index === step && "border-tone-9-dark",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "size-6 rounded-full",
                                            swatch,
                                        )}
                                    />
                                </span>
                            ))}
                        </div>
                        <Button className="w-full">Add to cart</Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    deliveryAddress: () => (
        <Steps count={STREETS.length} start={1}>
            {(step) => (
                <Tile className="gap-2">
                    <p className="text-lg leading-6 font-semibold">
                        Delivery address
                    </p>
                    <div>
                        <p className="mb-1 text-xs font-medium">Street</p>
                        <div className="flex h-9 items-center gap-2 rounded-lg border border-ring px-3">
                            <SearchIcon className="size-4 text-muted-foreground" />
                            <span className="flex items-center">
                                {STREETS[step]}
                                <span
                                    className={cn(
                                        "h-4 w-0.5 bg-primary",
                                        MOVES.blink,
                                    )}
                                />
                            </span>
                        </div>
                        <div className="mt-1 rounded-lg border p-1 shadow-md">
                            {[
                                ["18 Garden Street", "Porto, 4050-221"],
                                ["18 Gardner Road", "Bath, BA1 5LY"],
                            ].map(([street, town], index) => (
                                <div
                                    key={street}
                                    className={cn(
                                        "flex items-center gap-2 rounded-md px-2 py-1",
                                        index === 0 && "bg-muted-accent",
                                    )}
                                >
                                    <MapPinIcon className="size-4" />
                                    <p>
                                        <span className="block font-medium">
                                            {street}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {town}
                                        </span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-2">
                        <div>
                            <p className="mb-1 text-xs font-medium">City</p>
                            <Input
                                aria-label="City"
                                placeholder="City"
                                readOnly
                            />
                        </div>
                        <div>
                            <p className="mb-1 text-xs font-medium">Postcode</p>
                            <Input
                                aria-label="Postcode"
                                placeholder="0000"
                                readOnly
                            />
                        </div>
                    </div>
                    <Button className="w-full">Save address</Button>
                </Tile>
            )}
        </Steps>
    ),
    discountCode: () => (
        <Steps count={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="gap-2 border-0 bg-tone-9-accent p-3 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                        <p className="text-4xl font-semibold">30% off</p>
                        <div className="flex items-center justify-between gap-1 rounded-lg border border-dashed border-tone-9-dark bg-card py-1 ps-2 pe-1 text-foreground dark:bg-muted-accent">
                            <span className="font-semibold">BLOOM30</span>
                            <Button size="icon-sm" aria-label="Copy the code">
                                <span className="grid">
                                    <CopyIcon
                                        className={cn(
                                            "col-start-1 row-start-1 size-4 transition-opacity duration-300",
                                            step === 1 && "opacity-0",
                                        )}
                                    />
                                    <CheckIcon
                                        className={cn(
                                            "col-start-1 row-start-1 size-4 transition-opacity duration-300",
                                            step === 0 && "opacity-0",
                                        )}
                                    />
                                </span>
                            </Button>
                        </div>
                        <p className="text-xs">Ends Sunday, 14 March</p>
                    </Tile>
                    <Tile className="p-0">
                        <Picture number={36} className="h-full" />
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    orderTracking: () => (
        <Steps count={4} start={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Order 20377
                            </p>
                            <p className="text-lg leading-6 font-semibold">
                                Arrives today
                            </p>
                        </div>
                        <Picture number={36} className="size-12 rounded-lg" />
                    </div>
                    <div>
                        {STOPS.map(({ title, text }, index) => (
                            <div key={title} className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <span
                                        className={cn(
                                            "grid size-6 place-items-center rounded-full border-2 transition-colors duration-300",
                                            index <= step &&
                                                "border-success bg-success text-success-foreground",
                                        )}
                                    >
                                        {index <= step && (
                                            <CheckIcon className="size-4" />
                                        )}
                                    </span>
                                    {index < 3 && (
                                        <span
                                            className={cn(
                                                "h-6 w-0.5 transition-colors duration-300",
                                                index < step
                                                    ? "bg-success"
                                                    : "bg-muted-light",
                                            )}
                                        />
                                    )}
                                </div>
                                <div>
                                    <p className="leading-6 font-medium">
                                        {title}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-muted-accent p-2">
                        <Avatar size="sm" label="Ivan">
                            <AvatarFallback>IV</AvatarFallback>
                        </Avatar>
                        <p className="flex-1 text-xs">
                            <span className="block font-semibold">Ivan</span>
                            Your driver, 4 stops away
                        </p>
                        <Button size="icon-sm" aria-label="Write to Ivan">
                            <SendIcon />
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    cafeMenu: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <Picture number={97} className="h-20" />
                    <div className="flex items-start justify-between px-4 pt-3 pb-2">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Cafe on Mill Street
                            </p>
                            <p className="text-xs text-success-dark">
                                Open until 18:00
                            </p>
                        </div>
                        <span className="flex items-center gap-1 font-medium">
                            <StarIcon className="size-4 fill-tone-6 stroke-tone-6" />
                            4.8
                        </span>
                    </div>
                    <Tabs value={TABS[step]!} variant="underline">
                        <TabList
                            label="Cafe page"
                            className="w-full bg-transparent px-4"
                        >
                            {TABS.map((tab) => (
                                <Tab key={tab} value={tab} className="flex-1">
                                    {tab}
                                </Tab>
                            ))}
                        </TabList>
                        <TabPanel value="Menu" className="space-y-1 px-4 pb-2">
                            {MENU.map(({ name, text, price }) => (
                                <div
                                    key={name}
                                    className="flex h-10 items-center justify-between"
                                >
                                    <div>
                                        <p className="font-medium">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                    <p className="font-medium tabular-nums">
                                        {price}
                                    </p>
                                </div>
                            ))}
                        </TabPanel>
                        <TabPanel
                            value="Reviews"
                            className="space-y-1 px-4 pb-2"
                        >
                            {REVIEWS.map(({ name, text, stars }) => (
                                <div
                                    key={name}
                                    className="flex h-10 items-center gap-3"
                                >
                                    <Avatar size="sm" label={name}>
                                        <AvatarFallback>{name}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-medium">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                    <span className="flex items-center gap-1 text-xs">
                                        <StarIcon className="size-3 fill-tone-6 stroke-tone-6" />
                                        {stars}
                                    </span>
                                </div>
                            ))}
                        </TabPanel>
                        <TabPanel value="Info" className="space-y-1 px-4 pb-2">
                            {INFO.map(({ icon: Icon, name, text }) => (
                                <div
                                    key={name}
                                    className="flex h-10 items-center gap-3"
                                >
                                    <span className="grid size-8 place-items-center rounded-full bg-muted-accent">
                                        <Icon className="size-4" />
                                    </span>
                                    <div>
                                        <p className="font-medium">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </TabPanel>
                    </Tabs>
                </Tile>
            )}
        </Steps>
    ),
    shopCategories: () => (
        <div className="flex flex-col gap-4">
            <Split ratio="3:2" className="h-52">
                <Category
                    name="Flowers"
                    count={128}
                    picture={36}
                    isMoving
                    className="h-full"
                />
                <Pile>
                    <Category name="Lighting" count={64} picture={109} />
                    <Category name="Music" count={41} picture={104} />
                </Pile>
            </Split>
            <Category
                name="Desks and work"
                count={87}
                picture={113}
                className="h-24"
            />
        </div>
    ),
    cartDrawer: () => (
        <Tile className="relative h-80 gap-0 p-0">
            <div className="grid grid-cols-2 gap-2 p-2">
                {SHOP.map((number) => (
                    <Picture
                        key={number}
                        number={number}
                        className="h-24 rounded-lg"
                    />
                ))}
            </div>
            <div className="absolute inset-0 bg-overlay" />
            <div className="absolute inset-y-0 right-0 flex w-56 flex-col gap-3 border-s bg-card p-3 shadow-lg">
                <div className="flex items-center justify-between">
                    <p className="flex items-center gap-2 text-lg leading-6 font-semibold">
                        <ShoppingBagIcon className="size-5" /> Cart
                    </p>
                    <XIcon className="size-4 text-muted-foreground" />
                </div>
                {CART.map(({ name, price, picture }) => (
                    <div key={name} className="flex gap-2">
                        <Picture
                            number={picture}
                            className="size-14 rounded-lg"
                        />
                        <div>
                            <p className="font-semibold">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                Qty 1
                            </p>
                            <p className="text-xs font-semibold">{price}</p>
                        </div>
                    </div>
                ))}
                <div className="mt-auto space-y-2 border-t pt-3">
                    <p className="flex justify-between font-semibold">
                        Subtotal <span>$121.00</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Delivery is free over $100.
                    </p>
                    <Button className="w-full">
                        Checkout <ArrowRightIcon className={MOVES.nudge} />
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    foodOrder: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={101} isMoving className="h-28" />
                <div className="absolute inset-x-0 top-0 -bottom-px flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-4 text-light">
                    <p className="text-2xl font-semibold">Ready in 12 min</p>
                    <p className="text-xs">Order 63, pick up at the counter</p>
                </div>
            </div>
            <div className="flex flex-col gap-3 p-4">
                <Steps count={3} every={3}>
                    {(step) => (
                        <div className="flex flex-col gap-1.5">
                            <div className="grid grid-cols-4 gap-1">
                                {STAGES.map((stage, index) => (
                                    <span
                                        key={stage}
                                        className={cn(
                                            "h-1.5 rounded-full transition-colors duration-500",
                                            index <= step + 1
                                                ? "bg-tone-7"
                                                : "bg-muted-light",
                                        )}
                                    />
                                ))}
                            </div>
                            <p className="flex justify-between text-xs">
                                <span className="font-semibold text-tone-7-dark">
                                    {STAGES[step + 1]}
                                </span>
                                <span className="text-muted-foreground">
                                    Step {step + 2} of 4
                                </span>
                            </p>
                        </div>
                    )}
                </Steps>
                <div className="flex flex-col gap-1.5 border-t pt-3">
                    {[
                        ["2 x Fruit bowl", "$14.00"],
                        ["1 x Orange juice", "$4.50"],
                        ["1 x Banana bread", "$3.50"],
                    ].map(([name, price]) => (
                        <p key={name} className="flex justify-between">
                            <span>{name}</span>
                            <span className="tabular-nums">{price}</span>
                        </p>
                    ))}
                    <p className="flex justify-between font-semibold">
                        <span>Total</span>
                        <span className="tabular-nums">$22.00</span>
                    </p>
                </div>
            </div>
        </Tile>
    ),
    giftShop: () => (
        <Steps count={2}>
            {(step) => (
                <Pile>
                    <Tile className="flex-row items-center justify-between p-3">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Home and gifts
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Free delivery over $50
                            </p>
                        </div>
                        <span className="relative grid size-10 place-items-center rounded-full border">
                            <ShoppingBagIcon className="size-5" />
                            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                                {step + 1}
                            </span>
                        </span>
                    </Tile>
                    <Split>
                        {PRODUCTS.map(({ name, price, picture }, index) => (
                            <Tile key={name} className="gap-0 p-0">
                                <Picture number={picture} className="h-32" />
                                <div className="space-y-2 p-3">
                                    <div>
                                        <p className="font-semibold">{name}</p>
                                        <p className="text-muted-foreground tabular-nums">
                                            {price}
                                        </p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant={
                                            index <= step
                                                ? "secondary-light"
                                                : "outline"
                                        }
                                        className="w-full"
                                    >
                                        {index <= step ? (
                                            <CheckIcon />
                                        ) : (
                                            <PlusIcon />
                                        )}
                                        {index <= step ? "Added" : "Add"}
                                    </Button>
                                </div>
                            </Tile>
                        ))}
                    </Split>
                </Pile>
            )}
        </Steps>
    ),
    deliveryOptions: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-2">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Delivery
                        </p>
                        <span className="text-xs text-muted-foreground">
                            Step 2 of 3
                        </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-muted-accent p-2">
                        <MapPinIcon className="size-5" />
                        <div className="flex-1 text-xs">
                            <p className="font-semibold">Ana Costa</p>
                            <p className="text-muted-foreground">
                                18 Garden Street, Porto
                            </p>
                        </div>
                        <Button size="sm" variant="outline">
                            Edit
                        </Button>
                    </div>
                    <div className="space-y-2">
                        {DELIVERIES.map(({ name, day, price }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg border px-3 py-1 transition-colors duration-300",
                                    index === step &&
                                        "border-primary bg-muted-accent",
                                )}
                            >
                                <Radio
                                    aria-label={name}
                                    value={name}
                                    checked={index === step}
                                    readOnly
                                />
                                <div className="flex-1">
                                    <p className="font-semibold">{name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {day}
                                    </p>
                                </div>
                                <p className="font-medium tabular-nums">
                                    {price}
                                </p>
                            </div>
                        ))}
                    </div>
                    <Button className="w-full">
                        Pay {DELIVERIES[step]!.total} <ArrowRightIcon />
                    </Button>
                </Tile>
            )}
        </Steps>
    ),
    dinnerMenu: () => (
        <Tile className="border-0 bg-tone-6-accent p-2 dark:border dark:bg-card">
            <div className="flex flex-col gap-3 rounded-lg border border-tone-6 p-4 dark:border-border">
                <div className="flex flex-col items-center gap-1.5">
                    <p className="font-serif text-2xl font-semibold">Dinner</p>
                    <span className="flex items-center gap-2">
                        <span className="h-px w-12 bg-tone-6" />
                        <span className="size-2 rotate-45 border border-tone-6" />
                        <span className="h-px w-12 bg-tone-6" />
                    </span>
                </div>
                <Course name="Starters" dishes={STARTERS} />
                <Course name="Mains" dishes={MAINS} />
            </div>
        </Tile>
    ),
};
