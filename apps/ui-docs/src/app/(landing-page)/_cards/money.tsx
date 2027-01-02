import {
    ArrowDownIcon,
    ArrowDownLeftIcon,
    ArrowDownUpIcon,
    ArrowLeftRightIcon,
    ArrowUpRightIcon,
    BatteryFullIcon,
    BedDoubleIcon,
    CarIcon,
    CheckIcon,
    ChevronDownIcon,
    CreditCardIcon,
    HouseIcon,
    LockIcon,
    PackageIcon,
    PieChartIcon,
    PlusIcon,
    SearchIcon,
    Share2Icon,
    SignalIcon,
    TrainFrontIcon,
    UserIcon,
    UtensilsIcon,
    WifiIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { ToggleGroup } from "@/components/ui/toggle-group";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

const CONTACTS = [
    { name: "Maya", initials: "MR", look: "bg-tone-9-accent text-tone-9-dark" },
    { name: "Leo", initials: "LK", look: "bg-tone-2-accent text-tone-2-dark" },
    { name: "Ana", initials: "AS", look: "bg-tone-4-accent text-tone-4-dark" },
    { name: "Sam", initials: "SB", look: "bg-tone-7-accent text-tone-7-dark" },
];

const INVOICE = [
    { name: "Garden design", text: "6 hours at $45", sum: "$270.00" },
    { name: "Plants and soil", text: "Herbs and lavender", sum: "$118.00" },
    { name: "Delivery", text: "One trip", sum: "$12.00" },
];

const DEALS = [
    {
        name: "Cafe refit",
        person: "Ana",
        stage: "Won",
        look: "success-light",
        value: "$18,400",
    },
    {
        name: "Office setup",
        person: "Leo",
        stage: "Offer",
        look: "warn-light",
        value: "$12,750",
    },
    {
        name: "Wedding meals",
        person: "Maya",
        stage: "Offer",
        look: "warn-light",
        value: "$8,900",
    },
    {
        name: "Roof garden",
        person: "Sam",
        stage: "New",
        look: "muted-light",
        value: "$4,200",
    },
    {
        name: "Yoga studio",
        person: "Nora",
        stage: "New",
        look: "muted-light",
        value: "$2,650",
    },
] as const;

const STAGES = [
    {
        name: "New",
        sum: "$4,200",
        dot: "bg-tone-2",
        deals: [
            { name: "Bakery", value: "$2,400", person: "AN" },
            { name: "Florist", value: "$1,800", person: "LE" },
        ],
    },
    {
        name: "Offer",
        sum: "$10,000",
        dot: "bg-tone-7",
        deals: [
            { name: "Gym", value: "$6,500", person: "MA" },
            { name: "Hotel", value: "$3,500", person: "SA" },
        ],
    },
    {
        name: "Won",
        sum: "$13,000",
        dot: "bg-tone-4",
        deals: [
            { name: "Clinic", value: "$8,200", person: "NO" },
            { name: "School", value: "$4,800", person: "IV" },
        ],
    },
];

const PAYMENTS = [
    {
        name: "Salary",
        text: "Today, 09:12",
        sum: "+$3,200.00",
        icon: ArrowDownLeftIcon,
        look: "bg-tone-4-accent text-tone-4-dark",
    },
    {
        name: "Groceries",
        text: "Yesterday",
        sum: "-$64.20",
        icon: PackageIcon,
        look: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        name: "Train pass",
        text: "2 January",
        sum: "-$89.00",
        icon: CarIcon,
        look: "bg-tone-2-accent text-tone-2-dark",
    },
];

const PLANS = [
    {
        name: "Solo",
        month: "$9",
        year: "$7",
        holds: ["3 projects", "5 GB space", "Email help"],
    },
    {
        name: "Team",
        month: "$19",
        year: "$15",
        holds: ["10 people", "100 GB space", "Chat help"],
    },
];

const RECEIPTS = [
    {
        name: "Train tickets",
        text: "Travel, 12 Feb",
        sum: "$42.50",
        icon: TrainFrontIcon,
        look: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        name: "Client dinner",
        text: "Meals, 13 Feb",
        sum: "$86.40",
        icon: UtensilsIcon,
        look: "bg-tone-7-accent text-tone-7-dark",
    },
    {
        name: "Hotel, 2 nights",
        text: "Stay, 14 Feb",
        sum: "$268.00",
        icon: BedDoubleIcon,
        look: "bg-tone-10-accent text-tone-10-dark",
    },
];

/** Cards about money. */
export const cards = {
    sendMoney: () => (
        <Steps count={3}>
            {(step) => (
                <Tile>
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Send money
                        </p>
                        <SearchIcon className="size-4 text-muted-foreground" />
                    </div>
                    <div className="grid grid-cols-4 text-center text-xs">
                        {CONTACTS.map(({ name, initials, look }, index) => (
                            <div
                                key={name}
                                className="flex flex-col items-center gap-1"
                            >
                                <span
                                    className={cn(
                                        "rounded-full border-2 border-transparent p-0.5 transition-colors duration-300",
                                        index === step && "border-primary",
                                    )}
                                >
                                    <Avatar size="lg" label={name}>
                                        <AvatarFallback className={look}>
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                </span>
                                <span
                                    className={cn(
                                        index === step
                                            ? "font-semibold"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {name}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="text-center">
                        <p className="text-4xl font-semibold tabular-nums">
                            $45.00
                        </p>
                        <p className="text-xs text-muted-foreground">
                            From card ending 4821
                        </p>
                    </div>
                    <Input
                        aria-label="Note"
                        defaultValue="Dinner on Friday, thank you!"
                        readOnly
                    />
                    <Button className="w-full">
                        Send to {CONTACTS[step]!.name}
                    </Button>
                </Tile>
            )}
        </Steps>
    ),
    subscription: () => (
        <Split ratio="3:2">
            <Tile look="primary" className="justify-between p-3">
                <div>
                    <p className="text-xs">Music, yearly plan</p>
                    <p className="text-2xl font-semibold tabular-nums">
                        $59.00
                    </p>
                    <p className="text-xs">Renews 14 March</p>
                </div>
                <div className="space-y-1.5">
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-0 bg-card text-foreground dark:bg-muted-accent"
                    >
                        Manage
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-primary-foreground text-primary-foreground dark:border-border dark:text-foreground"
                    >
                        Cancel plan
                    </Button>
                </div>
            </Tile>
            <Pile>
                <Tile className="justify-center gap-1 p-3">
                    <CreditCardIcon className="size-5 text-muted-foreground" />
                    <p className="font-semibold">Card 4821</p>
                    <p className="text-xs text-muted-foreground">
                        Expires 08/29
                    </p>
                </Tile>
                <Tile className="justify-center gap-1.5 p-3">
                    <p className="text-xs">
                        <span className="text-2xl font-semibold">72</span> days
                        left
                    </p>
                    <Progress value={80} label="Year used" size="sm" />
                </Tile>
            </Pile>
        </Split>
    ),
    invoice: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-start justify-between p-4 pb-3">
                <div>
                    <p className="text-xs text-muted-foreground">
                        Invoice 0042
                    </p>
                    <p className="text-2xl font-semibold tabular-nums">
                        $440.00
                    </p>
                </div>
                <Badge
                    variant="success-outline"
                    className="-rotate-6 border-2 px-3 py-1"
                >
                    Paid 28 Dec
                </Badge>
            </div>
            <div className="flex items-center gap-2 px-4 pb-3">
                <Avatar size="sm" label="Leo">
                    <AvatarFallback>LE</AvatarFallback>
                </Avatar>
                <p className="text-xs">
                    <span className="block font-semibold">Billed to Leo</span>
                    <span className="text-muted-foreground">
                        14 Rose Street, Dublin
                    </span>
                </p>
            </div>
            <Table density="compact" className="border-t">
                <TableBody>
                    {INVOICE.map(({ name, text, sum }) => (
                        <TableRow key={name}>
                            <TableCell className="ps-4">
                                <span className="block font-medium">
                                    {name}
                                </span>
                                <span className="text-muted-foreground">
                                    {text}
                                </span>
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
            <div className="space-y-1 border-t bg-muted-accent px-4 py-3 tabular-nums">
                <p className="flex justify-between text-muted-foreground">
                    Subtotal <span>$400.00</span>
                </p>
                <p className="flex justify-between text-muted-foreground">
                    Tax 10% <span>$40.00</span>
                </p>
                <p className="flex justify-between font-semibold">
                    Total <span>$440.00</span>
                </p>
            </div>
        </Tile>
    ),
    cardPayment: () => (
        <Tile className="gap-2">
            <div
                className={cn(
                    "relative h-32 overflow-hidden rounded-xl text-light shadow-md",
                    MOVES.float,
                )}
            >
                <Picture number={78} className="absolute inset-0 h-full" />
                <div className="absolute inset-0 bg-overlay" />
                <div className="relative flex h-full flex-col justify-between p-4">
                    <p className="flex items-center justify-between font-semibold">
                        Travel card
                        <span className="text-xs font-medium">Debit</span>
                    </p>
                    <p className="text-lg font-semibold tabular-nums">
                        5312 8840 1627 4821
                    </p>
                    <div className="flex justify-between text-xs">
                        <p>
                            <span className="block">Card holder</span>
                            <span className="font-semibold">Maya Stone</span>
                        </p>
                        <p className="text-end">
                            <span className="block">Expires</span>
                            <span className="font-semibold">08/29</span>
                        </p>
                    </div>
                </div>
            </div>
            <Input
                size="sm"
                label="Card number"
                defaultValue="5312 8840 1627 4821"
                readOnly
            />
            <div className="grid grid-cols-2 gap-2">
                <Input size="sm" label="Expiry" defaultValue="08/29" readOnly />
                <Input
                    size="sm"
                    label="CVC"
                    type="password"
                    defaultValue="482"
                    readOnly
                />
            </div>
            <Button size="sm" className="mt-1 w-full">
                <LockIcon /> Pay $36.00
            </Button>
        </Tile>
    ),
    salesDeals: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center justify-between p-4 pb-2">
                <p className="text-lg leading-6 font-semibold">Deals</p>
                <Badge variant="outline">5 deals</Badge>
            </div>
            <Table density="compact" className="rounded-none border-0">
                <TableHeader>
                    <TableRow>
                        <TableHead>Deal</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead align="end">
                            <span className="inline-flex items-center gap-1">
                                Value <ArrowDownIcon className="size-3" />
                            </span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {DEALS.map(({ name, person, stage, look, value }) => (
                        <TableRow key={name}>
                            <TableCell>
                                <span className="block font-medium whitespace-nowrap">
                                    {name}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {person}
                                </span>
                            </TableCell>
                            <TableCell>
                                <Badge variant={look}>{stage}</Badge>
                            </TableCell>
                            <TableCell
                                align="end"
                                className="font-semibold tabular-nums"
                            >
                                {value}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={2}>Total</TableCell>
                        <TableCell align="end" className="tabular-nums">
                            $46,900
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </Tile>
    ),
    currencyExchange: () => (
        <Tile className="gap-2 border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
            <p className="text-lg leading-6 font-semibold">Exchange money</p>
            <div className="relative space-y-1 text-foreground">
                {[
                    {
                        label: "You send",
                        sum: "500.00",
                        code: "USD",
                        text: "Balance $2,140.00",
                    },
                    {
                        label: "You get",
                        sum: "460.00",
                        code: "EUR",
                        text: "Balance €318.40",
                    },
                ].map(({ label, sum, code, text }) => (
                    <div
                        key={code}
                        className="rounded-lg bg-card p-3 dark:bg-muted-accent"
                    >
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <div className="flex items-center justify-between">
                            <p className="text-2xl font-semibold tabular-nums">
                                {sum}
                            </p>
                            <Button size="sm" variant="muted-light">
                                {code} <ChevronDownIcon />
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">{text}</p>
                    </div>
                ))}
                <span className="absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border bg-card dark:bg-muted-accent">
                    <ArrowDownUpIcon className={cn("size-4", MOVES.turn)} />
                </span>
            </div>
            <p className="flex justify-between text-xs">
                <span>1 USD = 0.9200 EUR</span>
                <span>No fee</span>
            </p>
            <Button className="w-full">Exchange $500.00</Button>
        </Tile>
    ),
    salesPipeline: () => (
        <Split ratio="1:1:1" className="gap-1">
            {STAGES.map(({ name, sum, dot, deals }) => (
                <Tile key={name} className="gap-2 p-2">
                    <div>
                        <p className="flex items-center gap-1.5 text-xs font-medium">
                            <span className={cn("size-2 rounded-full", dot)} />
                            {name}
                        </p>
                        <p className="font-semibold tabular-nums">{sum}</p>
                    </div>
                    {deals.map((deal) => (
                        <div
                            key={deal.name}
                            className={cn(
                                "space-y-1 rounded-lg border bg-card p-1.5 text-xs shadow-sm",
                                deal.name === "Gym" && MOVES.float,
                            )}
                        >
                            <p className="font-semibold">{deal.name}</p>
                            <p className="text-muted-foreground tabular-nums">
                                {deal.value}
                            </p>
                            <Avatar size="xs" label={deal.person}>
                                <AvatarFallback>{deal.person}</AvatarFallback>
                            </Avatar>
                        </div>
                    ))}
                </Tile>
            ))}
        </Split>
    ),
    bankingApp: () => (
        <Tile look="secondary" className="gap-2 p-0 pt-3">
            <div className="flex items-center justify-between px-4 text-xs font-medium">
                9:41
                <span className="flex gap-1">
                    <SignalIcon className="size-4" />
                    <WifiIcon className="size-4" />
                    <BatteryFullIcon className="size-4" />
                </span>
            </div>
            <div className="px-4">
                <p className="text-xs">Main account</p>
                <p className="text-3xl font-semibold tabular-nums">$8,412.60</p>
            </div>
            <div className="grid grid-cols-3 gap-2 px-4 text-center text-xs">
                {[
                    { name: "Send", icon: ArrowUpRightIcon },
                    { name: "Add", icon: PlusIcon },
                    { name: "Exchange", icon: ArrowLeftRightIcon },
                ].map(({ name, icon: Icon }) => (
                    <span
                        key={name}
                        className="flex flex-col items-center gap-1 rounded-lg bg-secondary-light p-1.5 text-secondary-dark dark:bg-muted-light dark:text-foreground"
                    >
                        <Icon className="size-5" /> {name}
                    </span>
                ))}
            </div>
            <div className="rounded-t-2xl bg-card text-foreground dark:bg-muted-accent">
                <div className="space-y-2 px-4 pt-3 pb-2">
                    {PAYMENTS.map(({ name, text, sum, icon: Icon, look }) => (
                        <div key={name} className="flex items-center gap-3">
                            <span
                                className={cn(
                                    "grid size-9 place-items-center rounded-full",
                                    look,
                                )}
                            >
                                <Icon className="size-4" />
                            </span>
                            <div className="flex-1">
                                <p className="font-semibold">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                            <p
                                className={cn(
                                    "font-medium tabular-nums",
                                    sum.startsWith("+") && "text-success-dark",
                                )}
                            >
                                {sum}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="flex justify-around border-t py-2 text-muted-foreground">
                    <HouseIcon className="size-5 text-secondary-dark" />
                    <CreditCardIcon className="size-5" />
                    <PieChartIcon className="size-5" />
                    <UserIcon className="size-5" />
                </div>
            </div>
        </Tile>
    ),
    accountBalance: () => (
        <div className="flex flex-col gap-4">
            <Tile className="gap-2">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-muted-foreground">Balance</p>
                        <p className="text-2xl font-semibold tabular-nums">
                            $4,280.50
                        </p>
                    </div>
                    <Badge variant="success-light">+$1,150</Badge>
                </div>
                <BarChart
                    label="Income and expenses, July to December"
                    labelHidden
                    animate={false}
                    height={120}
                    labels={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]}
                    formatValue={(value) => `$${value / 1000}k`}
                    series={[
                        {
                            name: "Income",
                            color: "var(--tone-3-dark)",
                            values: [2900, 3100, 2800, 3300, 3000, 3400],
                        },
                        {
                            name: "Expenses",
                            color: "var(--tone-7-dark)",
                            values: [2300, 2600, 2100, 2500, 2700, 2250],
                        },
                    ]}
                />
            </Tile>
            <Split>
                <Tile className="gap-1 p-3">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowDownLeftIcon className="size-4 text-tone-3-dark" />
                        Came in
                    </p>
                    <p className="text-lg font-semibold tabular-nums">$3,400</p>
                </Tile>
                <Tile className="gap-1 p-3">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowUpRightIcon className="size-4 text-tone-7-dark" />
                        Went out
                    </p>
                    <p className="text-lg font-semibold tabular-nums">$2,250</p>
                </Tile>
            </Split>
        </div>
    ),
    paymentReceipt: () => (
        <Tile className="items-center gap-2 text-center">
            <Steps count={2} every={4}>
                {(step) => (
                    <>
                        <div className="relative size-14">
                            <span
                                className={cn(
                                    "absolute inset-0 flex items-center justify-center rounded-full bg-success text-success-foreground transition-[opacity,scale] duration-500",
                                    step === 1 && "scale-50 opacity-0",
                                )}
                            >
                                <CheckIcon className="size-8" />
                            </span>
                            <span
                                className={cn(
                                    "absolute inset-0 transition-opacity duration-500",
                                    step === 0 && "opacity-0",
                                )}
                            >
                                <span className="block size-14 animate-spin rounded-full border-4 border-muted-light border-t-secondary" />
                            </span>
                        </div>
                        <p className="text-muted-foreground">
                            {step === 0 ? "Payment sent" : "Processing payment"}
                        </p>
                    </>
                )}
            </Steps>
            <p className="text-4xl font-semibold">$186.00</p>
            <p className="text-xs text-muted-foreground">
                to Nora, 1 January at 12:40
            </p>
            <div className="flex w-full flex-col gap-1.5 border-t border-dashed pt-3 text-left">
                {[
                    ["Cabin, 1 night", "$140.00"],
                    ["Boat rental", "$46.00"],
                    ["Paid with", "Card ending 4821"],
                ].map(([name, value]) => (
                    <p key={name} className="flex justify-between">
                        <span className="text-muted-foreground">{name}</span>
                        <span className="font-medium">{value}</span>
                    </p>
                ))}
            </div>
            <Button variant="outline" className="mt-1 w-full">
                <Share2Icon />
                Share receipt
            </Button>
        </Tile>
    ),
    pricingPlans: () => (
        <Steps count={2}>
            {(step) => (
                <div className="flex flex-col gap-4">
                    <Tile className="flex-row items-center justify-between p-3">
                        <ToggleGroup
                            label="Billing"
                            size="sm"
                            options={["Monthly", "Yearly"]}
                            value={[step === 0 ? "Monthly" : "Yearly"]}
                        />
                        <Badge variant="success-light">Save 20%</Badge>
                    </Tile>
                    <Split>
                        {PLANS.map(({ name, month, year, holds }, index) => (
                            <Tile
                                key={name}
                                className={cn(
                                    "p-3",
                                    index === 1 && "border-2 border-primary",
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold">{name}</p>
                                    {index === 1 && (
                                        <Badge size="sm">Best</Badge>
                                    )}
                                </div>
                                <p>
                                    <span className="text-3xl font-semibold tabular-nums">
                                        {step === 0 ? month : year}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        a month
                                    </span>
                                </p>
                                <ul className="space-y-1.5 text-xs">
                                    {holds.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-center gap-1.5"
                                        >
                                            <CheckIcon className="size-4 text-success-dark" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    size="sm"
                                    variant={
                                        index === 1 ? "primary" : "outline"
                                    }
                                >
                                    Choose
                                </Button>
                            </Tile>
                        ))}
                    </Split>
                </div>
            )}
        </Steps>
    ),
    cardWallet: () => (
        <Tile look="primary">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">Wallet</p>
                <span className="text-xs">3 cards</span>
            </div>
            <div>
                <p className="h-12 rounded-xl bg-tone-6-accent px-4 pt-2 text-xs font-medium text-tone-6-dark dark:bg-muted-light">
                    Travel card ending 9034
                </p>
                <p className="-mt-4 h-12 rounded-xl bg-tone-3-accent px-4 pt-2 text-xs font-medium text-tone-3-dark dark:bg-muted">
                    Savings card ending 1276
                </p>
                <div
                    className={cn(
                        "relative -mt-4 overflow-hidden rounded-xl",
                        MOVES.float,
                    )}
                >
                    <Picture number={84} className="h-32" />
                    <div className="absolute inset-0 flex flex-col justify-between bg-overlay p-4 text-light">
                        <p className="flex items-center justify-between font-semibold">
                            Everyday <CreditCardIcon className="size-6" />
                        </p>
                        <p className="text-lg font-semibold tabular-nums">
                            •••• •••• •••• 4821
                        </p>
                        <p className="flex justify-between text-xs">
                            <span>Maya Reyes</span>
                            <span>Expires 08/29</span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="flex items-end justify-between">
                <div>
                    <p className="text-xs">Balance</p>
                    <p className="text-2xl font-semibold tabular-nums">
                        $2,184.35
                    </p>
                </div>
                <Button size="sm" variant="secondary">
                    <PlusIcon /> Add money
                </Button>
            </div>
        </Tile>
    ),
    expenseReport: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-start justify-between bg-tone-2-accent p-4 text-tone-2-dark dark:bg-muted-accent dark:text-foreground">
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Lisbon trip
                    </p>
                    <p className="text-xs">Expenses, 12 to 14 February</p>
                </div>
                <Badge variant="outline" className="bg-card text-foreground">
                    Draft
                </Badge>
            </div>
            <div className="divide-y px-4">
                {RECEIPTS.map(({ name, text, sum, icon: Icon, look }) => (
                    <div key={name} className="flex items-center gap-3 py-3">
                        <span
                            className={cn(
                                "grid size-9 place-items-center rounded-lg",
                                look,
                            )}
                        >
                            <Icon className="size-4" />
                        </span>
                        <div className="flex-1">
                            <p className="font-semibold">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                {text}
                            </p>
                        </div>
                        <p className="font-medium tabular-nums">{sum}</p>
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-between border-t bg-muted-accent p-4">
                <div>
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="text-2xl font-semibold tabular-nums">
                        $396.90
                    </p>
                </div>
                <Button>Submit report</Button>
            </div>
        </Tile>
    ),
    savingsGoals: () => (
        <div className="flex flex-col gap-4">
            <Split>
                {[
                    {
                        photo: 67,
                        name: "Trip to Budapest",
                        saved: "$840",
                        of: "of $1,200",
                        value: 70,
                    },
                    {
                        photo: 112,
                        name: "New laptop",
                        saved: "$1,300",
                        of: "of $2,000",
                        value: 65,
                    },
                ].map((goal) => (
                    <Tile key={goal.name} className="gap-0 p-0">
                        <Picture
                            number={goal.photo}
                            isMoving={goal.photo === 67}
                            className="h-24"
                        />
                        <div className="flex flex-col gap-1.5 p-3">
                            <p className="font-medium">{goal.name}</p>
                            <p className="text-2xl font-semibold">
                                {goal.saved}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {goal.of}
                            </p>
                            <Progress
                                value={goal.value}
                                variant="success"
                                label={goal.name}
                            />
                        </div>
                    </Tile>
                ))}
            </Split>
            <Tile look="secondary" className="flex-row items-center">
                <div className="grow">
                    <p className="text-xs">Total saved</p>
                    <p className="text-2xl font-semibold">$2,140</p>
                </div>
                <Button
                    variant="outline"
                    className="bg-card text-foreground dark:bg-muted-accent"
                >
                    <PlusIcon />
                    Add money
                </Button>
            </Tile>
        </div>
    ),
};
