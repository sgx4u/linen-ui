import {
    CheckIcon,
    HeartIcon,
    MailIcon,
    MessageCircleIcon,
    PlusIcon,
    ReplyIcon,
    SendIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Rating } from "@/components/ui/rating";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import {
    Picture,
    PictureSizes,
    Split,
    Tile,
    TileTitle,
} from "../_components/Tile";

const TEAM = [
    { name: "Theme Designer", text: "Colors and type", picture: 128 },
    { name: "Docs Writer", text: "Guides and examples", picture: 36 },
    { name: "Page Builder", text: "Layouts of the site", picture: 89 },
];

/** The days each of the team is here, Monday to Friday. */
const HERE = [
    [1, 1, 0, 1, 1],
    [1, 0, 1, 1, 0],
    [0, 1, 1, 1, 1],
];

const DAYS = ["M", "T", "W", "T", "F"];

const HOURS = [
    { from: "ms-0", long: "w-1/2", tone: "bg-tone-4" },
    { from: "ms-6", long: "w-2/3", tone: "bg-tone-9" },
];

const ACCESS = ["Editor", "Viewer", "Admin"];

const PENDING = [
    { who: "TD", mail: "theme@example.com", role: "Editor" },
    { who: "PB", mail: "pages@example.com", role: "Viewer" },
];

const MEMBERS = [
    {
        who: "DW",
        name: "Docs Writer",
        role: "Admin",
        variant: "primary",
    },
    {
        who: "TD",
        name: "Theme Designer",
        role: "Editor",
        variant: "secondary-light",
    },
    {
        who: "PB",
        name: "Page Builder",
        role: "Editor",
        variant: "secondary-light",
    },
] as const;

const WEEK = [
    "Read the guide",
    "Add a button",
    "Pick your colors",
    "Share a page",
];

const ZONES = [
    { city: "North", time: "09:00", from: "col-start-1", long: "col-span-5" },
    { city: "East", time: "13:00", from: "col-start-3", long: "col-span-6" },
    { city: "West", time: "06:00", from: "col-start-4", long: "col-span-5" },
];

/** Renders the picture of someone, which is one of nature here. */
function Person({
    index,
    size = "md",
    className,
}: {
    index: number;
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    className?: string;
}) {
    const { name, picture } = TEAM[index]!;

    return (
        <Avatar label={name} size={size} className={className}>
            <PictureSizes number={picture}>
                <AvatarImage
                    src={`/assets/images/nature/${picture}.webp`}
                    alt=""
                />
            </PictureSizes>
            <AvatarFallback>{name}</AvatarFallback>
        </Avatar>
    );
}

const STAGES = ["Applied", "Screen", "Interview", "Offer"];

const SHIFTS_DAYS = ["Mon 11", "Tue 12", "Wed 13", "Thu 14", "Fri 15"];

const SHIFTS = {
    Early: "bg-tone-6-accent text-tone-6-dark",
    Late: "bg-tone-2-accent text-tone-2-dark",
    Night: "bg-tone-10-accent text-tone-10-dark",
    Off: "border border-dashed text-muted-foreground",
};

const ROTA: { name: string; week: (keyof typeof SHIFTS)[] }[] = [
    { name: "Maya", week: ["Off", "Early", "Early", "Night", "Night"] },
    { name: "Leo", week: ["Early", "Early", "Off", "Late", "Late"] },
    { name: "Sam", week: ["Late", "Late", "Late", "Off", "Early"] },
];

/*** Cards about the people of a project. */
export const cards = {
    teamSchedule: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center justify-between bg-tone-2-accent px-4 py-3 text-tone-2-dark dark:bg-muted-accent dark:text-foreground">
                <p className="text-lg leading-6 font-semibold">The team</p>
                <div className="flex w-24 justify-between px-1 text-xs font-semibold">
                    {DAYS.map((day, index) => (
                        <span key={index} className="w-3 text-center">
                            {day}
                        </span>
                    ))}
                </div>
            </div>
            <Steps count={5} every={2}>
                {(today) => (
                    <div className="flex flex-col gap-4 p-4">
                        {TEAM.map(({ name, text }, index) => (
                            <div key={name} className="flex items-center gap-2">
                                <Person index={index} size="sm" />
                                <div className="flex-1">
                                    <p className="text-xs leading-4 font-semibold">
                                        {name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {text.split(" ")[0]}
                                    </p>
                                </div>
                                <div className="flex w-24 justify-between px-1">
                                    {HERE[index]!.map((is, day) => (
                                        <span
                                            key={day}
                                            className={cn(
                                                "size-3 rounded-full transition-transform",
                                                is ? "bg-tone-2" : "bg-muted",
                                                day === today && "scale-150",
                                            )}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Steps>
            <p className="border-t px-4 py-2 text-xs text-muted-foreground">
                A filled dot is a day at the desk.
            </p>
        </Tile>
    ),
    writerProfile: () => (
        <Tile className="gap-0 p-0">
            <Picture number={133} isMoving className="h-20" />
            <div className="-mbe-2 -translate-y-6 px-4">
                <div className="mbe-3 flex items-end justify-between">
                    <span className="rounded-full border-4 border-card">
                        <Person index={1} />
                    </span>
                    <Button size="sm">Follow</Button>
                </div>
                <div>
                    <p className="font-semibold">Docs Writer</p>
                    <p className="text-muted-foreground">
                        Makes long guides short.
                    </p>
                </div>
            </div>
        </Tile>
    ),
    personComment: () => (
        <Tile className="gap-0 p-0">
            <div className="flex flex-col gap-2 bg-muted-accent p-4">
                <span className="h-2 w-1/3 rounded-full bg-muted-foreground" />
                <span className="h-2 w-full rounded-full bg-muted" />
                <span className="h-4 w-4/5 rounded-sm bg-warn-light" />
                <span className="h-2 w-2/3 rounded-full bg-muted" />
            </div>
            <div className="relative -translate-y-2 px-3">
                <div className="flex gap-2 rounded-xl border bg-card p-3 shadow-lg">
                    <Person index={0} size="sm" />
                    <div>
                        <p className="text-xs font-semibold">Theme Designer</p>
                        <p>This line reads so well now.</p>
                    </div>
                </div>
            </div>
            <Steps count={2} every={3}>
                {(step) => (
                    <div className="flex items-center gap-2 px-4 pbe-3">
                        <Badge variant="danger-light" size="lg">
                            <HeartIcon className="fill-current" />
                            {step === 0 ? "2" : "3"}
                        </Badge>
                        <Badge variant="success-light" size="lg">
                            <CheckIcon />
                            Fixed
                        </Badge>
                        <span className="ms-auto flex items-center gap-1 text-xs text-muted-foreground">
                            <ReplyIcon className="size-3" />
                            Reply
                        </span>
                    </div>
                )}
            </Steps>
        </Tile>
    ),
    openSeat: () => (
        <Tile className="flex-row items-center justify-between border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
            <div>
                <p className="text-lg leading-6 font-semibold">One seat left</p>
                <div className="flex items-center -space-x-2 pbs-2">
                    {TEAM.map(({ name }, index) => (
                        <Person
                            key={name}
                            index={index}
                            size="sm"
                            className="border-2 border-tone-10-accent"
                        />
                    ))}
                    <span className="relative flex size-8 items-center justify-center rounded-full border border-dashed border-tone-10-dark bg-tone-10-accent">
                        <PlusIcon className={cn("size-4", MOVES.beat)} />
                    </span>
                </div>
            </div>
            <Button size="sm" variant="primary">
                Invite
            </Button>
        </Tile>
    ),
    personIntro: () => (
        <Split ratio="2:3">
            <Picture
                number={12}
                isMoving
                className="h-full rounded-xl shadow-lg"
            />
            <Tile>
                <div>
                    <p className="font-semibold">Page Builder</p>
                    <p className="text-muted-foreground">Layouts</p>
                </div>
                <Button size="sm" variant="outline" className="self-start">
                    Say hello
                </Button>
            </Tile>
        </Split>
    ),
    workingHours: () => (
        <Split>
            {[0, 1].map((index) => (
                <Tile
                    key={index}
                    look={index === 0 ? "plain" : "primary"}
                    className="items-center gap-2 p-3 text-center"
                >
                    <span
                        className={cn(
                            "rounded-full border-2 p-0.5",
                            index === 0 ? "border-success" : "border-warn",
                        )}
                    >
                        <Person index={index} size="lg" />
                    </span>
                    <div>
                        <p className="text-xs font-semibold">
                            {TEAM[index]!.name}
                        </p>
                        <p className="text-xs">
                            {index === 0 ? "Online" : "Back at 14:00"}
                        </p>
                    </div>
                    <div className="w-full rounded-full border p-0.5">
                        <div
                            className={cn(
                                "h-2 rounded-full",
                                HOURS[index]!.from,
                                HOURS[index]!.long,
                                HOURS[index]!.tone,
                            )}
                        />
                    </div>
                    <div className="flex w-full justify-between text-xs">
                        <span>9</span>
                        <span>18</span>
                    </div>
                </Tile>
            ))}
        </Split>
    ),
    memberBadge: () => (
        <Tile className="items-center gap-0 border-0 bg-tone-3-accent p-0 pbe-4 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
            <div className={cn("flex flex-col items-center", MOVES.float)}>
                <svg viewBox="0 0 120 64" className="h-16 w-32 fill-none">
                    <path
                        d="M8 -6 56 56M112 -6 64 56"
                        className="stroke-tone-3"
                        strokeWidth="10"
                    />
                    <rect
                        x="50"
                        y="48"
                        width="20"
                        height="16"
                        rx="3"
                        className="fill-tone-3"
                    />
                </svg>
                <div className="w-44 overflow-hidden rounded-xl border bg-card text-center text-foreground shadow-lg dark:bg-muted-accent">
                    <Picture number={17} className="h-16" />
                    <div className="-translate-y-6">
                        <span className="inline-block rounded-full border-4 border-card">
                            <Person index={2} size="lg" />
                        </span>
                        <p className="font-semibold">Page Builder</p>
                        <Badge variant="success-light">Core team</Badge>
                    </div>
                    <div className="-mbs-3 mbe-3 flex h-6 justify-center gap-0.5">
                        {[1, 0.5, 0.5, 1, 1.5, 0.5, 1, 0.5, 1.5, 1, 0.5, 1].map(
                            (wide, index) => (
                                <span
                                    key={index}
                                    className="bg-foreground"
                                    style={{ width: wide * 3 }}
                                />
                            ),
                        )}
                    </div>
                </div>
            </div>
        </Tile>
    ),
    invitePeople: () => (
        <Tile>
            <TileTitle title="Invite people" text="To the docs website" />
            <InputGroup>
                <InputGroupAddon>
                    <MailIcon className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                    aria-label="Email"
                    defaultValue="writer@example.com"
                />
            </InputGroup>
            <div className="grid grid-cols-2 gap-2">
                <Steps count={3} every={3}>
                    {(step) => (
                        <Select value={ACCESS[step]!}>
                            <SelectTrigger aria-label="Role" className="w-full">
                                <SelectValue>{ACCESS[step]}</SelectValue>
                            </SelectTrigger>
                        </Select>
                    )}
                </Steps>
                <Button>
                    <SendIcon />
                    Invite
                </Button>
            </div>
            <div className="-mx-4 -mbe-4 flex flex-col gap-3 border-t bg-muted-accent p-4">
                <p className="text-xs font-semibold text-muted-foreground">
                    Waiting for a reply
                </p>
                {PENDING.map(({ who, mail, role }) => (
                    <div key={who} className="flex items-center gap-2">
                        <Avatar size="sm">
                            <AvatarFallback>{who}</AvatarFallback>
                        </Avatar>
                        <span className="grow text-xs">{mail}</span>
                        <Badge variant="outline">{role}</Badge>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    memberList: () => (
        <Tile className="gap-2 border-0 bg-tone-3-accent p-2 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
            <div className="flex items-center justify-between p-2">
                <p className="text-lg leading-6 font-semibold">Members</p>
                <Button size="xs" variant="dark">
                    <PlusIcon />
                    Add
                </Button>
            </div>
            <div className="rounded-lg bg-card text-foreground dark:bg-muted-accent">
                <Steps count={2} every={3}>
                    {(step) => (
                        <Table density="compact" aria-label="Members">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead align="end">Role</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {MEMBERS.map(
                                    ({ who, name, role, variant }, index) => (
                                        <TableRow key={who}>
                                            <TableCell>
                                                <span className="flex items-center gap-2">
                                                    <Avatar size="sm">
                                                        <AvatarFallback>
                                                            {who}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span>
                                                        <span className="block text-xs font-semibold">
                                                            {name}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                                            <span
                                                                className={cn(
                                                                    "size-2 rounded-full transition-colors",
                                                                    index <
                                                                        2 + step
                                                                        ? "bg-success"
                                                                        : "bg-muted",
                                                                )}
                                                            />
                                                            {index < 2 + step
                                                                ? "Online"
                                                                : "Away"}
                                                        </span>
                                                    </span>
                                                </span>
                                            </TableCell>
                                            <TableCell align="end">
                                                <Badge variant={variant}>
                                                    {role}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ),
                                )}
                            </TableBody>
                        </Table>
                    )}
                </Steps>
            </div>
        </Tile>
    ),
    jobCandidate: () => (
        <Tile>
            <div className="flex items-center gap-3">
                <Avatar size="lg" label="Sam Okoro">
                    <AvatarFallback>SO</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <p className="text-lg leading-6 font-semibold">Sam Okoro</p>
                    <p className="text-xs text-muted-foreground">
                        Product designer, 6 years
                    </p>
                </div>
            </div>
            <div className="flex items-center justify-between">
                <Rating
                    label="Team rating"
                    labelHidden
                    readOnly
                    half
                    defaultValue={4.5}
                    size="sm"
                />
                <p className="text-xs text-muted-foreground">
                    4.5 from 3 people
                </p>
            </div>
            <div className="grid grid-cols-4 gap-1 text-center text-xs">
                {STAGES.map((stage, index) => (
                    <div key={stage} className="space-y-1">
                        <div
                            className={cn(
                                "h-1.5 rounded-full",
                                index < 2 && "bg-success",
                                index === 2 && "bg-primary",
                                index > 2 && "bg-muted-light",
                            )}
                        />
                        <p
                            className={cn(
                                index === 2
                                    ? "font-semibold"
                                    : "text-muted-foreground",
                            )}
                        >
                            {stage}
                        </p>
                    </div>
                ))}
            </div>
            <p className="rounded-lg bg-muted-accent p-3">
                &ldquo;Clear thinking and a strong portfolio.&rdquo;
                <span className="mt-1 block text-xs text-muted-foreground">
                    Ana, after the first call
                </span>
            </p>
            <div className="flex gap-2">
                <Button className="flex-1">Schedule interview</Button>
                <Button variant="outline">Pass</Button>
            </div>
        </Tile>
    ),
    shiftPlan: () => (
        <Steps count={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-baseline justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Week rota
                        </p>
                        <p className="text-xs text-muted-foreground">
                            11 to 15 January
                        </p>
                    </div>
                    <div className="grid grid-cols-[2.5rem_repeat(5,minmax(0,1fr))] items-center gap-1 text-center text-xs">
                        <span />
                        {SHIFTS_DAYS.map((day) => (
                            <p key={day} className="text-muted-foreground">
                                {day.split(" ")[0]}
                                <span className="block font-semibold text-foreground">
                                    {day.split(" ")[1]}
                                </span>
                            </p>
                        ))}
                        {ROTA.map(({ name, week }) => (
                            <div key={name} className="contents">
                                <p className="text-start font-semibold">
                                    {name}
                                </p>
                                {week.map((shift, day) => {
                                    const isSwapped =
                                        step === 1 &&
                                        day === 1 &&
                                        name !== "Maya";
                                    const shown = isSwapped
                                        ? name === "Leo"
                                            ? "Late"
                                            : "Early"
                                        : shift;

                                    return (
                                        <span
                                            key={day}
                                            className={cn(
                                                "grid h-9 place-items-center rounded-md border border-transparent font-medium transition-colors duration-300",
                                                SHIFTS[shown],
                                            )}
                                        >
                                            {shown}
                                        </span>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-muted-accent p-2">
                        <Avatar size="sm" label="Leo">
                            <AvatarFallback>LE</AvatarFallback>
                        </Avatar>
                        <p className="flex-1 text-xs">
                            <span className="block font-semibold">
                                Swap on Tue 12
                            </span>
                            Leo and Sam
                        </p>
                        <Button
                            size="sm"
                            variant={step === 0 ? "primary" : "success-light"}
                            className="w-24"
                        >
                            {step === 0 ? (
                                "Approve"
                            ) : (
                                <>
                                    <CheckIcon /> Approved
                                </>
                            )}
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    thankYouNote: () => (
        <Split ratio="3:2">
            <Tile className="justify-center border-0 bg-tone-9-accent p-3 text-tone-9-dark dark:border dark:bg-card dark:text-foreground">
                <div className="relative">
                    <div className="absolute inset-0 -rotate-6 rounded-lg bg-tone-9 dark:bg-tone-9-light" />
                    <div className="relative flex flex-col gap-2 rounded-lg border bg-card p-3 text-foreground dark:bg-muted-accent">
                        <p>Thank you for fixing the menu!</p>
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <Person index={1} size="xs" />
                            Docs Writer
                        </div>
                    </div>
                </div>
            </Tile>
            <Tile className="items-center justify-center gap-1 p-3">
                <HeartIcon
                    className={cn(
                        "size-12 fill-tone-9 text-tone-9-dark",
                        MOVES.beat,
                    )}
                />
                <Steps count={3} every={3}>
                    {(step) => (
                        <p className="text-2xl font-semibold">{12 + step}</p>
                    )}
                </Steps>
                <p className="text-xs text-muted-foreground">thanks</p>
            </Tile>
        </Split>
    ),
    welcomeAboard: () => (
        <Steps count={4} every={2} start={2}>
            {(step) => (
                <Tile className="items-center text-center">
                    <div className="relative flex h-20 w-full items-center justify-center">
                        <svg viewBox="0 0 256 80" className="absolute inset-0">
                            <g className="fill-tone-6">
                                <circle cx="40" cy="20" r="5" />
                                <circle cx="214" cy="62" r="4" />
                            </g>
                            <g className="fill-tone-9">
                                <path d="m66 56 10-4-2 11Z" />
                                <circle cx="196" cy="16" r="5" />
                            </g>
                            <g className="fill-tone-1">
                                <path d="m226 30 12 2-7 9Z" />
                                <circle cx="24" cy="58" r="3" />
                                <path d="m84 10 9 2-6 8Z" />
                            </g>
                        </svg>
                        <span className="relative rounded-full border-4 border-tone-6">
                            <Person index={2} size="xl" />
                        </span>
                    </div>
                    <TileTitle
                        title="Welcome aboard"
                        text="First week of the Page Builder"
                    />
                    <div className="flex w-full gap-1">
                        {WEEK.map((item, index) => (
                            <span
                                key={item}
                                className={cn(
                                    "h-2 flex-1 rounded-full transition-colors",
                                    index <= step ? "bg-tone-4" : "bg-muted",
                                )}
                            />
                        ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Next: {WEEK[(step + 1) % 4]}
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    timeZones: () => (
        <Tile className="gap-0 p-0">
            <div className="relative h-24">
                <Picture number={99} className="h-full" />
                <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-4 text-light">
                    <p className="text-2xl leading-7 font-semibold">15:00</p>
                    <p className="text-xs">Best hour to meet</p>
                </div>
            </div>
            <div className="relative flex flex-col gap-2 p-4">
                {ZONES.map(({ city, time, from, long }, index) => (
                    <div key={city} className="flex items-center gap-2">
                        <Person index={index} size="xs" />
                        <span className="w-10 text-xs font-semibold">
                            {city}
                        </span>
                        <div className="grid h-4 flex-1 grid-cols-10 rounded-full bg-muted-accent">
                            <span
                                className={cn(
                                    "rounded-full bg-tone-1",
                                    from,
                                    long,
                                )}
                            />
                        </div>
                        <span className="w-10 text-end text-xs text-muted-foreground">
                            {time}
                        </span>
                    </div>
                ))}
                <div className="absolute inset-y-3 left-34 w-7 rounded-md border-2 border-tone-9" />
            </div>
        </Tile>
    ),
    freelancerProfile: () => (
        <Tile className="gap-0 p-0">
            <Picture number={113} isMoving className="h-24" />
            <div className="space-y-3 px-4 pb-4">
                <div className="flex items-end justify-between">
                    <Avatar
                        size="xl"
                        label="Nora Lind"
                        className="relative -mt-8 ring-3 ring-card"
                    >
                        <AvatarFallback>NL</AvatarFallback>
                    </Avatar>
                    <p className="pt-2 text-muted-foreground">
                        <span className="text-2xl font-semibold text-foreground">
                            $65
                        </span>{" "}
                        an hour
                    </p>
                </div>
                <div>
                    <p className="text-lg leading-6 font-semibold">Nora Lind</p>
                    <p className="text-muted-foreground">
                        Front end developer, Porto
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Rating
                        label="Rating"
                        labelHidden
                        readOnly
                        defaultValue={5}
                        size="sm"
                    />
                    <p className="text-xs text-muted-foreground">
                        4.9 from 38 jobs
                    </p>
                </div>
                <div className="flex gap-1.5">
                    <Badge variant="muted-light">Web apps</Badge>
                    <Badge variant="muted-light">Design systems</Badge>
                    <Badge variant="muted-light">+3</Badge>
                </div>
                <div className="flex gap-2">
                    <Button className="flex-1">Hire Nora</Button>
                    <Button
                        size="icon"
                        variant="outline"
                        aria-label="Write to Nora"
                    >
                        <MessageCircleIcon />
                    </Button>
                </div>
            </div>
        </Tile>
    ),
};
