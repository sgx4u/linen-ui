import {
    CameraIcon,
    CheckIcon,
    CreditCardIcon,
    DownloadIcon,
    GlobeIcon,
    KeyRoundIcon,
    LaptopIcon,
    LockIcon,
    LogOutIcon,
    MonitorIcon,
    PrinterIcon,
    ScanFaceIcon,
    ShieldCheckIcon,
    SmartphoneIcon,
    TabletIcon,
    UserPlusIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { QrCode } from "@/components/ui/qr-code";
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

const DEVICES = [
    {
        icon: LaptopIcon,
        name: "Work laptop",
        text: "Active now",
        color: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        icon: SmartphoneIcon,
        name: "Pocket phone",
        text: "Two hours ago",
        color: "bg-tone-10-accent text-tone-10-dark",
    },
    {
        icon: TabletIcon,
        name: "Drawing tablet",
        text: "On Monday",
        color: "bg-tone-7-accent text-tone-7-dark",
    },
];

const CHECKS = ["Passkey", "Two steps", "Backup"];

const ROLES = ["Owner", "Writer", "Guest"];

const RIGHTS = [
    { name: "Read", allowed: [1, 1, 1] },
    { name: "Comment", allowed: [1, 1, 1] },
    { name: "Edit", allowed: [1, 1, 0] },
    { name: "Publish", allowed: [1, 0, 0] },
    { name: "Delete", allowed: [1, 0, 0] },
];

const CODES = [
    { code: "fern-4821", isUsed: true },
    { code: "moss-7305", isUsed: true },
    { code: "pine-1964", isUsed: false },
    { code: "reed-5528", isUsed: false },
    { code: "sage-8072", isUsed: false },
    { code: "lime-3619", isUsed: false },
    { code: "iris-9043", isUsed: false },
    { code: "palm-2187", isUsed: false },
];

const CORNERS = [
    "top-3 left-3 rounded-tl-xl border-t-4 border-l-4",
    "top-3 right-3 rounded-tr-xl border-t-4 border-r-4",
    "bottom-3 left-3 rounded-bl-xl border-b-4 border-l-4",
    "right-3 bottom-3 rounded-br-xl border-r-4 border-b-4",
];

const SESSIONS = [
    {
        name: "Firefox",
        seen: "Now",
        state: "This one",
        look: "success-light",
        icon: MonitorIcon,
    },
    {
        name: "Chrome",
        seen: "2 h ago",
        state: "Active",
        look: "secondary-light",
        icon: GlobeIcon,
    },
    {
        name: "Safari",
        seen: "Monday",
        state: "Idle",
        look: "muted-light",
        icon: SmartphoneIcon,
    },
    {
        name: "Edge",
        seen: "12 Dec",
        state: "Old",
        look: "warn-light",
        icon: LaptopIcon,
    },
] as const;

const INVOICES = [
    { date: "1 January 2027", sum: "$24.00" },
    { date: "1 December 2026", sum: "$24.00" },
    { date: "1 November 2026", sum: "$19.00" },
];

const ACCOUNTS = [
    {
        initials: "MS",
        name: "Maya Stone",
        email: "maya@example.com",
        status: "Signed in",
        colors: "bg-tone-9-accent text-tone-9-dark",
    },
    {
        initials: "LK",
        name: "Leo Kim",
        email: "leo.kim@example.com",
        status: "Signed out",
        colors: "bg-tone-2-accent text-tone-2-dark",
    },
    {
        initials: "NP",
        name: "Nora Patel",
        email: "nora@example.org",
        status: "Signed out",
        colors: "bg-tone-3-accent text-tone-3-dark",
    },
];

/*** Cards about accounts. */
export const cards = {
    signIn: () => (
        <Tile className="gap-0 p-0">
            <Picture number={121} isMoving className="h-32" />
            <div className="relative -mt-8 space-y-2 rounded-t-2xl bg-card p-4">
                <p className="text-lg leading-6 font-semibold">Welcome back</p>
                <div className="rounded-md border px-3 py-1.5">
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p>writer@example.com</p>
                </div>
                <div className="rounded-md border border-primary px-3 py-1.5">
                    <p className="text-xs text-muted-foreground">Password</p>
                    <p className="flex h-5 items-center gap-1">
                        {Array.from({ length: 9 }, (_, index) => (
                            <span
                                key={index}
                                className="size-2 rounded-full bg-foreground"
                            />
                        ))}
                        <span
                            className={cn("h-4 w-0.5 bg-primary", MOVES.blink)}
                        />
                    </p>
                </div>
                <Button size="sm" className="w-full">
                    Sign in
                </Button>
            </div>
        </Tile>
    ),
    faceSignIn: () => (
        <Tile className="relative isolate h-56 items-center justify-end p-3 text-light">
            <Picture number={129} className="absolute inset-0 -z-20 h-full" />
            <span className="absolute inset-0 -z-10 bg-linear-to-t from-dark to-transparent" />
            {CORNERS.map((corner) => (
                <span
                    key={corner}
                    className={cn("absolute size-8 border-light", corner)}
                />
            ))}
            <ScanFaceIcon
                className={cn("absolute top-12 size-24", MOVES.beat)}
                strokeWidth={1}
            />
            <Badge variant="success">
                <CheckIcon className="size-3" /> Face found
            </Badge>
            <p className="font-semibold">Look at the camera</p>
        </Tile>
    ),
    passkey: () => (
        <Tile className="gap-2 border-0 bg-tone-10-accent p-3 text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-center gap-2">
                <SmartphoneIcon
                    className="size-10 dark:text-tone-10-dark"
                    strokeWidth={1.5}
                />
                <span className="grow border-t-2 border-dashed border-current" />
                <span className="flex size-10 items-center justify-center rounded-full bg-tone-10 text-light">
                    <KeyRoundIcon className={cn("size-5", MOVES.sway)} />
                </span>
                <span className="grow border-t-2 border-dashed border-current" />
                <LaptopIcon
                    className="size-12 dark:text-tone-10-dark"
                    strokeWidth={1.5}
                />
            </div>
            <p className="text-center font-semibold">
                One passkey, no password
            </p>
        </Tile>
    ),
    approveSignIn: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile look="primary" className="items-center text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-background text-foreground dark:bg-secondary-accent dark:text-secondary-dark">
                        <SmartphoneIcon className={cn("size-6", MOVES.sway)} />
                    </span>
                    <TileTitle title="Is it you signing in?" />
                    <div className="w-full rounded-lg bg-background p-3 text-left text-foreground dark:bg-muted-accent">
                        <p className="font-medium">Laptop, web browser</p>
                        <p className="text-xs text-muted-foreground">
                            Porto, Portugal. Today at 09:41
                        </p>
                    </div>
                    <p>Tap the number you see there</p>
                    <div className="grid w-full grid-cols-3 gap-3">
                        {["19", "47", "82"].map((number) => (
                            <span
                                key={number}
                                className={cn(
                                    "rounded-lg py-3 text-2xl font-semibold transition-colors duration-300",
                                    step === 1 && number === "47"
                                        ? "bg-success text-success-foreground"
                                        : "bg-background text-foreground dark:bg-muted-accent",
                                )}
                            >
                                {number}
                            </span>
                        ))}
                    </div>
                    <p className="font-medium underline underline-offset-4">
                        No, it is not me
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    signedInDevices: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-end justify-center gap-3 bg-secondary p-4 text-secondary-foreground dark:bg-muted-accent dark:text-foreground">
                <LaptopIcon className="size-20" strokeWidth={1} />
                <TabletIcon className="size-14" strokeWidth={1} />
                <SmartphoneIcon className="size-10" strokeWidth={1} />
            </div>
            <div className="space-y-3 p-4">
                <TileTitle title="Signed in on 3" />
                {DEVICES.map(({ icon: Icon, name, text, color }, index) => (
                    <div key={name} className="flex items-center gap-3">
                        <span
                            className={cn(
                                "flex size-9 items-center justify-center rounded-lg",
                                color,
                            )}
                        >
                            <Icon className="size-5" />
                        </span>
                        <div className="grow">
                            <p className="font-medium">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                {text}
                            </p>
                        </div>
                        {index === 0 ? (
                            <span
                                className={cn(
                                    "size-2 rounded-full bg-success",
                                    MOVES.beat,
                                )}
                            />
                        ) : (
                            <span className="text-xs text-danger-dark">
                                Sign out
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </Tile>
    ),
    safetyScore: () => (
        <Steps count={4} every={3} start={3}>
            {(step) => (
                <Tile look="primary" className="items-center gap-2">
                    <div className="relative">
                        <svg viewBox="0 0 160 90" className="w-44">
                            {[0, 1, 2, 3].map((part) => (
                                <path
                                    key={part}
                                    d="M14 82a66 66 0 0 1 132 0"
                                    fill="none"
                                    strokeWidth="14"
                                    pathLength="100"
                                    strokeDasharray="23 200"
                                    strokeDashoffset={-part * 25.6}
                                    className={cn(
                                        "transition-opacity duration-300",
                                        [
                                            "stroke-tone-8",
                                            "stroke-tone-7",
                                            "stroke-tone-6",
                                            "stroke-tone-4",
                                        ][part],
                                        part > step && "opacity-30",
                                    )}
                                />
                            ))}
                        </svg>
                        <p className="absolute inset-x-0 bottom-0 text-center text-3xl font-semibold tabular-nums">
                            {[42, 61, 78, 96][step]}
                        </p>
                    </div>
                    <p className="flex items-center gap-1.5 font-semibold">
                        <ShieldCheckIcon className="size-4 dark:text-success-dark" />{" "}
                        Safety score
                    </p>
                    <div className="flex gap-1.5">
                        {CHECKS.map((name) => (
                            <span
                                key={name}
                                className="flex items-center gap-1 rounded-full border border-current px-2 py-0.5 text-xs whitespace-nowrap dark:border-border dark:text-muted-foreground"
                            >
                                <CheckIcon className="size-3" />
                                {name}
                            </span>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    chooseAccount: () => (
        <Tile className="gap-2">
            <div className="flex flex-col items-center gap-1 text-center">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <KeyRoundIcon className="size-5" />
                </span>
                <p className="text-lg leading-6 font-semibold">
                    Choose an account
                </p>
            </div>
            <ul className="divide-y rounded-lg border">
                {ACCOUNTS.map((account, index) => (
                    <li
                        key={account.email}
                        className={cn(
                            "flex items-center gap-2 p-2",
                            index === 0 && "bg-muted-accent",
                        )}
                    >
                        <Avatar label={account.name}>
                            <AvatarFallback colors={[account.colors]}>
                                {account.name}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 grow">
                            <div className="flex items-center justify-between gap-2">
                                <p className="font-medium">{account.name}</p>
                                <Badge
                                    size="sm"
                                    variant={
                                        index === 0 ? "success-light" : "muted"
                                    }
                                >
                                    {account.status}
                                </Badge>
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                                {account.email}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
            <Button variant="outline" className="w-full">
                <UserPlusIcon />
                Use another account
            </Button>
        </Tile>
    ),
    roleRights: () => (
        <Tile className="gap-2">
            <TileTitle title="Who can do what" />
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,3rem)] items-center gap-y-2 text-center">
                <span />
                {ROLES.map((role) => (
                    <span key={role} className="text-xs font-semibold">
                        {role}
                    </span>
                ))}
                {RIGHTS.map(({ name, allowed }) => [
                    <span key={name} className="text-left">
                        {name}
                    </span>,
                    ...allowed.map((isAllowed, index) => (
                        <span
                            key={`${name}-${index}`}
                            className="flex justify-center"
                        >
                            <span
                                className={cn(
                                    "flex size-7 items-center justify-center rounded-md",
                                    isAllowed
                                        ? "bg-tone-4-accent text-tone-4-dark"
                                        : "bg-muted-accent text-muted-foreground",
                                )}
                            >
                                {isAllowed ? (
                                    <CheckIcon className="size-4" />
                                ) : (
                                    <LockIcon className="size-3" />
                                )}
                            </span>
                        </span>
                    )),
                ])}
            </div>
        </Tile>
    ),
    recoveryCodes: () => (
        <Tile className="items-center border-0 bg-tone-2-accent text-tone-2-dark dark:border dark:bg-card dark:text-foreground">
            <div className="relative w-full">
                <span className="absolute inset-0 rotate-3 rounded-lg bg-tone-2 dark:bg-tone-2-light" />
                <div className="relative rounded-lg border bg-card p-3 text-foreground dark:bg-muted-accent">
                    <p className="text-lg leading-6 font-semibold">
                        Recovery codes
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Each one works once
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-dashed pt-3 text-center font-mono text-xs">
                        {CODES.map(({ code, isUsed }) => (
                            <span
                                key={code}
                                className={cn(
                                    "rounded-sm bg-muted-accent py-1.5 dark:bg-muted-light",
                                    isUsed &&
                                        "text-muted-foreground line-through",
                                )}
                            >
                                {code}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            <Button
                size="sm"
                variant="dark"
                className="mt-1 dark:bg-primary dark:text-primary-foreground"
            >
                <PrinterIcon /> Print the sheet
            </Button>
        </Tile>
    ),
    scanToSignIn: () => (
        <Steps count={5} every={1} start={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="items-center p-3">
                        <div className="relative">
                            <QrCode
                                text="https://linen-ui.com"
                                label="Code to sign in"
                                size="sm"
                            />
                            <span
                                className="absolute inset-x-0 top-0 h-1 rounded-full bg-tone-2 transition-transform duration-300"
                                style={{ translate: `0 ${step * 31}px` }}
                            />
                        </div>
                        <p className="text-xs font-semibold">Scan to sign in</p>
                    </Tile>
                    <Tile
                        look="primary"
                        className="items-center justify-center gap-2 p-1.5 text-center"
                    >
                        <SmartphoneIcon
                            className={cn("size-12", MOVES.float)}
                            strokeWidth={1.2}
                        />
                        <p className="text-xs">Use your phone</p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    activeSessions: () => (
        <Steps count={SESSIONS.length} every={3} start={1}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <div className="flex items-center justify-between">
                        <TileTitle title="Sessions" />
                        <Button size="xs" variant="danger-light">
                            <LogOutIcon /> End others
                        </Button>
                    </div>
                    <Table aria-label="Sessions" density="compact">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="px-1">Browser</TableHead>
                                <TableHead className="px-1">Seen</TableHead>
                                <TableHead className="px-1">State</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {SESSIONS.map(
                                (
                                    { name, seen, state, look, icon: Icon },
                                    index,
                                ) => (
                                    <TableRow
                                        key={name}
                                        className={cn(
                                            "transition-colors duration-300",
                                            index === step &&
                                                "bg-secondary-accent",
                                        )}
                                    >
                                        <TableCell className="px-1">
                                            <span className="flex items-center gap-1.5 whitespace-nowrap">
                                                <Icon className="size-4" />
                                                {name}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-1 text-xs whitespace-nowrap text-muted-foreground">
                                            {seen}
                                        </TableCell>
                                        <TableCell className="px-1">
                                            <Badge variant={look} size="xs">
                                                {state}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ),
                            )}
                        </TableBody>
                    </Table>
                </Tile>
            )}
        </Steps>
    ),
    billing: () => (
        <Pile>
            <Split ratio="1:1">
                <Tile look="secondary" className="gap-1 p-3">
                    <p className="text-xs">Next invoice</p>
                    <p className="text-2xl font-semibold tabular-nums">
                        $24.00
                    </p>
                    <p className="text-xs">1 February</p>
                </Tile>
                <Tile className="gap-1 p-3">
                    <CreditCardIcon className="size-6" />
                    <p className="font-semibold">•••• 4821</p>
                    <p className="text-xs text-muted-foreground">
                        Expires 08/29
                    </p>
                </Tile>
            </Split>
            <Tile className="gap-1">
                <p className="text-lg leading-6 font-semibold">Past invoices</p>
                <div className="divide-y">
                    {INVOICES.map(({ date, sum }) => (
                        <div
                            key={date}
                            className="flex items-center gap-2 py-2"
                        >
                            <div className="flex-1">
                                <p className="font-medium">{date}</p>
                                <p className="text-xs text-success-dark">
                                    Paid
                                </p>
                            </div>
                            <span className="tabular-nums">{sum}</span>
                            <Button
                                size="icon-sm"
                                variant="outline"
                                aria-label="Download"
                            >
                                <DownloadIcon />
                            </Button>
                        </div>
                    ))}
                </div>
            </Tile>
        </Pile>
    ),
    editProfile: () => (
        <Steps count={4} every={2} start={2}>
            {(step) => (
                <Split ratio="2:3">
                    <Tile className="items-center justify-center gap-2 border-dashed p-3 text-center">
                        <div className="relative">
                            <Picture
                                number={35}
                                className="size-16 rounded-full"
                            />
                            <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <CameraIcon className="size-3" />
                            </span>
                        </div>
                        <Progress
                            label="Upload"
                            size="sm"
                            value={[35, 60, 85, 100][step]}
                            variant="success"
                            className="w-full"
                        />
                        <p className="text-xs text-muted-foreground">
                            Drop a photo
                        </p>
                    </Tile>
                    <Tile className="gap-2 p-3">
                        <Input
                            label="Name"
                            name="name"
                            size="sm"
                            value="Page Builder"
                            readOnly
                        />
                        <Input
                            label="Handle"
                            name="handle"
                            size="sm"
                            value="page-builder"
                            readOnly
                        />
                        <Button size="sm" className="w-full">
                            Save
                        </Button>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
};
