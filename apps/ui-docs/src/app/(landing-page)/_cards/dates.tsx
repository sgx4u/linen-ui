import {
    CalendarCheckIcon,
    CalendarIcon,
    ClockIcon,
    CoffeeIcon,
    MapPinIcon,
    NavigationIcon,
    RepeatIcon,
    RocketIcon,
    SunIcon,
    VideoIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarModule } from "@/components/ui/calendar-module";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

/** The free times of a week, a row for each hour. */
const HOURS = [
    { hour: "09", free: [1, 0, 1, 0, 0] },
    { hour: "11", free: [0, 1, 0, 0, 1] },
    { hour: "14", free: [0, 0, 1, 1, 0] },
    { hour: "16", free: [1, 0, 0, 1, 0] },
];

const PICKS = ["0-0", "1-1", "2-2", "3-3", "1-4"];

const WEEK = [
    { letter: "M", day: 4, dots: 1 },
    { letter: "T", day: 5, dots: 3 },
    { letter: "W", day: 6, dots: 0 },
    { letter: "T", day: 7, dots: 2 },
    { letter: "F", day: 8, dots: 1 },
    { letter: "S", day: 9, dots: 0 },
    { letter: "S", day: 10, dots: 0 },
];

const AGENDA = [
    {
        time: "10:00",
        name: "Design review",
        place: "Theme room",
        color: "border-s-tone-2 bg-tone-2-accent text-tone-2-dark",
    },
    {
        time: "12:30",
        name: "Lunch walk",
        place: "River path",
        color: "border-s-tone-4 bg-tone-4-accent text-tone-4-dark",
    },
    {
        time: "14:00",
        name: "Release notes",
        place: "Docs desk",
        color: "border-s-tone-10 bg-tone-10-accent text-tone-10-dark",
    },
    {
        time: "16:30",
        name: "Ship the theme",
        place: "Home office",
        color: "border-s-tone-7 bg-tone-7-accent text-tone-7-dark",
    },
];

/** The days of 2027 which have something planned, by month. */
const YEAR = [
    { name: "Jan", first: 4, days: 31, marks: [18, 29] },
    { name: "Feb", first: 0, days: 28, marks: [10] },
    { name: "Mar", first: 0, days: 31, marks: [15, 20] },
    { name: "Apr", first: 3, days: 30, marks: [8] },
    { name: "May", first: 5, days: 31, marks: [3, 24] },
    { name: "Jun", first: 1, days: 30, marks: [21] },
    { name: "Jul", first: 3, days: 31, marks: [12] },
    { name: "Aug", first: 6, days: 31, marks: [2, 30] },
    { name: "Sep", first: 2, days: 30, marks: [16] },
];

const LANES = [
    { name: "Write", start: "col-start-1 col-span-3", color: "bg-tone-1" },
    { name: "Build", start: "col-start-3 col-span-4", color: "bg-tone-5" },
    { name: "Test", start: "col-start-5 col-span-3", color: "bg-tone-7" },
    { name: "Ship", start: "col-start-8 col-span-1", color: "bg-tone-9" },
];

const GUESTS = [
    { name: "Docs Writer", picture: 28 },
    { name: "Theme Designer", picture: 38 },
    { name: "Page Builder", picture: 53 },
];

const EVENTS = [
    {
        day: "18",
        month: "Jan",
        name: "Version 1 party",
        text: "Monday, 17:00",
        color: "bg-tone-8-accent text-tone-8-dark",
    },
    {
        day: "02",
        month: "Feb",
        name: "Theme workshop",
        text: "Tuesday, 11:00",
        color: "bg-tone-3-accent text-tone-3-dark",
    },
    {
        day: "15",
        month: "Mar",
        name: "Docs clean up",
        text: "Monday, 09:30",
        color: "bg-tone-6-accent text-tone-6-dark",
    },
];

/** Renders the faces of the people who come. */
function Guests(): React.JSX.Element {
    return (
        <span className="flex gap-1">
            {GUESTS.map(({ name, picture }) => (
                <Avatar key={name} label={name} size="sm">
                    <PictureSizes number={picture}>
                        <AvatarImage
                            src={`/assets/images/nature/${picture}.webp`}
                            alt=""
                        />
                    </PictureSizes>
                    <AvatarFallback>{name}</AvatarFallback>
                </Avatar>
            ))}
        </span>
    );
}

const CLOCK = [
    ["11", "12", "13", "14", "15", "16", "17"],
    ["45", "00", "15", "30", "45", "00", "15"],
];

/** The row of the wheel which is picked, in each step. */
const TURNS = [
    [3, 3],
    [4, 3],
    [4, 4],
    [2, 2],
];

const REPEATS = [
    { days: ["Mo"], next: [4, 11, 18] },
    { days: ["Mo", "Th"], next: [4, 7, 11] },
    { days: ["Th"], next: [7, 14, 21] },
];

const MEETINGS = [
    {
        start: "09:30",
        end: "10:00",
        name: "Design review",
        people: ["Maya", "Leo"],
        line: "bg-tone-10",
    },
    {
        start: "11:00",
        end: "11:45",
        name: "Call with Ana",
        people: ["Ana", "Sam", "Nora"],
        line: "bg-tone-2",
    },
    {
        start: "14:00",
        end: "15:00",
        name: "Spring planning",
        people: ["Ivan", "Maya"],
        line: "bg-tone-7",
    },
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

const KITS_WEEK = [
    { day: "Mon", date: 9 },
    { day: "Tue", date: 10 },
    { day: "Wed", date: 11 },
    { day: "Thu", date: 12 },
    { day: "Fri", date: 13 },
];

const KITS_EVENTS = [
    { name: "Design review", time: "10:00", variant: "secondary-light" },
    { name: "Write the guide", time: "13:30", variant: "success-light" },
    { name: "Release 2.4", time: "16:00", variant: "warn-light" },
] as const;

/*** Cards about days and times. */
export const cards = {
    monthCalendar: () => (
        <Tile className="items-center p-2">
            <CalendarModule label="Release day" defaultValue="2027-01-18" />
        </Tile>
    ),
    reviewSlots: () => (
        <Steps count={PICKS.length} every={2}>
            {(step) => (
                <Tile>
                    <div className="flex items-center justify-between">
                        <TileTitle title="Review slots" />
                        <Badge variant="success-light">8 free</Badge>
                    </div>
                    <div className="grid grid-cols-[2rem_repeat(5,minmax(0,1fr))] items-center gap-1.5 text-center text-xs">
                        <span />
                        {WEEKDAYS.map((day) => (
                            <span key={day} className="text-muted-foreground">
                                {day}
                            </span>
                        ))}
                        {HOURS.map(({ hour, free }, row) => [
                            <span key={hour} className="text-muted-foreground">
                                {hour}
                            </span>,
                            ...free.map((isFree, column) => (
                                <span
                                    key={`${hour}-${column}`}
                                    className={cn(
                                        "h-6 rounded-sm transition-colors duration-300",
                                        isFree
                                            ? "border border-tone-4 bg-tone-4-accent"
                                            : "bg-muted",
                                        PICKS[step] === `${row}-${column}` &&
                                            "bg-tone-4",
                                    )}
                                />
                            )),
                        ])}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    releaseCountdown: () => (
        <Steps count={6} start={5} every={2}>
            {(step) => (
                <Tile className="relative isolate h-52 justify-between text-light">
                    <Picture
                        number={66}
                        isMoving
                        className="absolute inset-0 -z-20 h-full"
                    />
                    <span className="absolute inset-0 -z-10 bg-overlay" />
                    <p className="flex items-center gap-1.5">
                        <RocketIcon className="size-4" /> Version 1 ships in
                    </p>
                    <p className="text-6xl font-semibold">
                        17 <span className="text-lg">days</span>
                    </p>
                    <div className="grid grid-cols-[repeat(17,minmax(0,1fr))] gap-1">
                        {Array.from({ length: 17 }, (_, index) => (
                            <span
                                key={index}
                                className={cn(
                                    "h-6 rounded-full bg-light transition-opacity duration-300",
                                    index > step + 2 && "opacity-40",
                                )}
                            />
                        ))}
                    </div>
                    <p className="flex justify-between text-xs">
                        <span>1 January</span>
                        <span>18 January</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    todaySchedule: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center justify-between bg-tone-2 p-4 text-light dark:bg-muted-accent dark:text-foreground">
                <div>
                    <p className="text-xs">Today</p>
                    <p className="text-lg leading-6 font-semibold">
                        Friday, 1 January
                    </p>
                </div>
                <SunIcon
                    className={`size-8 dark:text-tone-6-dark ${MOVES.turn}`}
                />
            </div>
            <div className="space-y-2 p-4">
                {AGENDA.map(({ time, name, place, color }) => (
                    <div key={name} className="flex items-center gap-3">
                        <span className="w-10 text-xs text-muted-foreground tabular-nums">
                            {time}
                        </span>
                        <div
                            className={cn(
                                "grow rounded-md border-s-4 px-3 py-1",
                                color,
                            )}
                        >
                            <p className="font-medium">{name}</p>
                            <p className="text-xs">{place}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    dayEvent: () => (
        <Split ratio="2:3">
            <Tile className="items-center gap-0 p-0">
                <div className="flex w-full justify-around bg-danger py-1.5 text-xs font-semibold text-danger-foreground">
                    <span className="size-1.5 self-center rounded-full bg-current" />
                    January
                    <span className="size-1.5 self-center rounded-full bg-current" />
                </div>
                <p className="pt-1 text-6xl font-semibold">18</p>
                <p className="pb-2 text-xs text-muted-foreground">Monday</p>
            </Tile>
            <Tile className="justify-between gap-2 p-3">
                <div>
                    <p className="font-semibold">Design review</p>
                    <p className="text-xs text-muted-foreground">
                        10:00 to 10:45
                    </p>
                </div>
                <Guests />
            </Tile>
        </Split>
    ),
    weekStrip: () => (
        <Steps count={5} every={2} start={1}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <p className="flex justify-between font-semibold">
                        This week
                        <span className="text-xs font-normal text-muted-foreground">
                            January
                        </span>
                    </p>
                    <div className="grid grid-cols-7 gap-1 text-center">
                        {WEEK.map(({ letter, day, dots }, index) => (
                            <div
                                key={day}
                                className={cn(
                                    "rounded-full py-1.5 transition-colors duration-300",
                                    index === step &&
                                        "bg-primary text-primary-foreground",
                                )}
                            >
                                <p className="text-xs">{letter}</p>
                                <p className="font-semibold">{day}</p>
                                <p className="flex h-1.5 justify-center gap-0.5">
                                    {Array.from({ length: dots }, (_, dot) => (
                                        <span
                                            key={dot}
                                            className="size-1.5 rounded-full bg-tone-7"
                                        />
                                    ))}
                                </p>
                            </div>
                        ))}
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    sprintDates: () => (
        <Steps count={5} start={4} every={1}>
            {(step) => {
                const end = [13, 15, 18, 20, 22][step]!;

                return (
                    <Tile className="border-0 bg-tone-10-accent text-tone-10-dark dark:border dark:bg-card dark:text-foreground">
                        <div className="flex items-end justify-between">
                            <TileTitle
                                title="Docs sprint"
                                text={
                                    <span className="text-tone-10-dark dark:text-muted-foreground">
                                        11 to 22 January
                                    </span>
                                }
                            />
                            <p className="text-2xl font-semibold tabular-nums">
                                {end - 10} <span className="text-xs">days</span>
                            </p>
                        </div>
                        <div className="rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent">
                            <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
                                {WEEK.map(({ letter }, index) => (
                                    <span
                                        key={index}
                                        className="text-muted-foreground"
                                    >
                                        {letter}
                                    </span>
                                ))}
                                {Array.from({ length: 28 }, (_, index) => {
                                    const day = index + 4;

                                    return (
                                        <span
                                            key={day}
                                            className={cn(
                                                "py-1.5 transition-colors duration-300",
                                                day > 11 &&
                                                    day < end &&
                                                    "bg-tone-10-accent text-tone-10-dark",
                                                (day === 11 || day === end) &&
                                                    "rounded-md bg-tone-10 font-semibold text-light dark:text-dark",
                                            )}
                                        >
                                            {day > 31 ? "" : day}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                        <p className="flex items-center gap-1.5 text-xs">
                            <CalendarCheckIcon className="size-4 dark:text-tone-10-dark" />
                            Write a page for every part
                        </p>
                    </Tile>
                );
            }}
        </Steps>
    ),
    yearOverview: () => (
        <Tile>
            <div className="flex items-baseline justify-between">
                <p className="text-2xl font-semibold">2027</p>
                <p className="text-xs text-muted-foreground">13 planned days</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
                {YEAR.map(({ name, first, days, marks }) => (
                    <div key={name}>
                        <p className="text-xs font-semibold">{name}</p>
                        <div className="grid grid-cols-7 gap-0.5">
                            {Array.from({ length: 35 }, (_, index) => {
                                const day = index - first + 1;

                                return (
                                    <span
                                        key={index}
                                        className={cn(
                                            "aspect-square rounded-full",
                                            day > 0 &&
                                                day <= days &&
                                                "bg-muted",
                                            marks.includes(day) && "bg-tone-8",
                                        )}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    releaseDinner: () => (
        <Tile className="gap-0 p-0">
            <div className="relative h-28">
                <Picture number={108} isMoving className="h-full" />
                <Badge variant="warn" className="absolute top-3 left-3">
                    You are invited
                </Badge>
            </div>
            <div className="space-y-2 p-4">
                <TileTitle title="First release dinner" />
                <p className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPinIcon className="size-4" /> The garden table
                </p>
            </div>
            <div className="relative border-t border-dashed">
                <span className="absolute top-0 -left-2 size-4 -translate-y-1/2 rounded-full border bg-background" />
                <span className="absolute top-0 -right-2 size-4 -translate-y-1/2 rounded-full border bg-background" />
            </div>
            <div className="grid grid-cols-3 p-4 text-center">
                {[
                    ["Date", "18 Jan"],
                    ["Time", "19:00"],
                    ["Seats", "12"],
                ].map(([name, value]) => (
                    <div key={name}>
                        <p className="text-xs text-muted-foreground">{name}</p>
                        <p className="font-semibold">{value}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    dayPlan: () => (
        <Steps count={8} every={1} start={3}>
            {(step) => (
                <Tile look="primary">
                    <div className="flex items-center justify-between">
                        <p className="text-lg leading-6 font-semibold">
                            Day plan
                        </p>
                        <p className="flex items-center gap-1.5 text-xs">
                            <CoffeeIcon className="size-4" /> Tuesday
                        </p>
                    </div>
                    <div className="relative space-y-2">
                        {LANES.map(({ name, start, color }) => (
                            <div key={name} className="flex items-center gap-2">
                                <span className="w-10 text-xs">{name}</span>
                                <div className="grid grow grid-cols-8">
                                    <span
                                        className={cn(
                                            "h-4 rounded-full",
                                            start,
                                            color,
                                        )}
                                    />
                                </div>
                            </div>
                        ))}
                        <div className="pointer-events-none absolute inset-y-0 right-0 left-12 -mt-2 pt-2">
                            <div
                                className="h-full border-s border-dashed border-current transition-transform duration-300"
                                style={{ translate: `${step * 12.5}% 0` }}
                            />
                        </div>
                    </div>
                    <p className="ms-12 flex justify-between text-xs tabular-nums">
                        <span>09</span>
                        <span>13</span>
                        <span>17</span>
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    upcomingEvents: () => (
        <Pile>
            {EVENTS.map(({ day, month, name, text, color }) => (
                <Tile key={name} className="flex-row items-center p-2">
                    <div
                        className={cn(
                            "w-12 rounded-lg py-1 text-center",
                            color,
                        )}
                    >
                        <p className="text-lg leading-6 font-semibold">{day}</p>
                        <p className="text-xs">{month}</p>
                    </div>
                    <div>
                        <p className="font-semibold">{name}</p>
                        <p className="text-xs text-muted-foreground">{text}</p>
                    </div>
                </Tile>
            ))}
        </Pile>
    ),
    weekendCountdown: () => (
        <Steps count={4} start={3} every={2}>
            {(step) => (
                <Split ratio="2:1">
                    <Tile className="gap-2 p-3">
                        <p className="font-semibold">Weekend soon</p>
                        <div className="flex h-12 items-end gap-1">
                            {["h-6", "h-8", "h-6", "h-10", "h-12"].map(
                                (height, index) => (
                                    <span
                                        key={index}
                                        className={cn(
                                            "grow rounded-sm transition-colors duration-300",
                                            height,
                                            index <= step
                                                ? "bg-tone-3"
                                                : "bg-muted",
                                        )}
                                    />
                                ),
                            )}
                            <span className="h-12 grow rounded-sm bg-tone-7" />
                            <span className="h-12 grow rounded-sm bg-tone-7" />
                        </div>
                    </Tile>
                    <Tile className="items-center justify-center gap-0 border-0 bg-tone-7-accent p-3 text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                        <p className="text-2xl font-semibold tabular-nums">
                            {4 - step}
                        </p>
                        <p className="text-xs">
                            {step === 3 ? "day" : "days"} left
                        </p>
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    timePicker: () => (
        <Steps count={TURNS.length} every={2}>
            {(step) => (
                <Tile>
                    <TileTitle title="Pick a time" />
                    <InputGroup>
                        <InputGroupAddon>
                            <CalendarIcon />
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label="Date"
                            defaultValue="Monday, 18 January"
                            readOnly
                        />
                    </InputGroup>
                    <div className="relative flex h-40 justify-center gap-8 overflow-hidden">
                        <span className="absolute inset-x-0 top-16 h-8 rounded-md bg-muted-accent" />
                        {CLOCK.map((values, column) => {
                            const picked = TURNS[step]![column]!;

                            return (
                                <div
                                    key={column}
                                    className="relative w-12 self-start text-center text-lg tabular-nums transition-transform duration-500"
                                    style={{
                                        translate: `0 ${(2 - picked) * 2}rem`,
                                    }}
                                >
                                    {values.map((value, row) => (
                                        <p
                                            key={row}
                                            className={cn(
                                                "h-8 leading-8 transition-opacity duration-300",
                                                row === picked
                                                    ? "font-semibold"
                                                    : Math.abs(row - picked) ===
                                                        1
                                                      ? "opacity-50"
                                                      : "opacity-20",
                                            )}
                                        >
                                            {value}
                                        </p>
                                    ))}
                                </div>
                            );
                        })}
                        <span className="absolute top-16 text-lg leading-8 font-semibold">
                            :
                        </span>
                    </div>
                    <Button>
                        Set {CLOCK[0]![TURNS[step]![0]!]}:
                        {CLOCK[1]![TURNS[step]![1]!]}
                    </Button>
                </Tile>
            )}
        </Steps>
    ),
    meetingAgenda: () => (
        <Tile className="gap-2">
            <div className="flex items-center justify-between">
                <p className="text-lg leading-6 font-semibold">
                    Monday, 4 January
                </p>
                <CalendarIcon className="size-5 text-muted-foreground" />
            </div>
            {MEETINGS.map(({ start, end, name, people, line }, index) => (
                <div
                    key={name}
                    className={cn(
                        "flex gap-3 rounded-lg p-2",
                        index === 1 && "bg-tone-2-accent",
                    )}
                >
                    <div className="w-10 text-xs tabular-nums">
                        <p className="font-semibold">{start}</p>
                        <p className="text-muted-foreground">{end}</p>
                    </div>
                    <span className={cn("w-1 rounded-full", line)} />
                    <div className="flex-1 space-y-1">
                        <p className="flex items-center justify-between font-semibold">
                            {name}
                            {index === 1 && (
                                <span className="flex items-center gap-1 text-xs font-medium text-tone-2-dark">
                                    <span
                                        className={cn(
                                            "size-2 rounded-full bg-tone-2",
                                            MOVES.blink,
                                        )}
                                    />
                                    Now
                                </span>
                            )}
                        </p>
                        <div className="flex items-center justify-between">
                            <Faces names={people} />
                            {index === 1 && (
                                <Button size="xs">
                                    <VideoIcon /> Join call
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </Tile>
    ),
    repeatRule: () => (
        <Steps count={REPEATS.length} start={1} every={3}>
            {(step) => (
                <Pile>
                    <Tile>
                        <p className="flex items-center gap-1.5 text-lg leading-6 font-semibold">
                            <RepeatIcon className="size-5" /> Repeat
                        </p>
                        <ToggleGroup
                            label="Every"
                            value={["Week"]}
                            size="sm"
                            className="w-full *:grow"
                        >
                            {["Day", "Week", "Month"].map((name) => (
                                <ToggleGroupItem key={name} value={name}>
                                    {name}
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                        <div className="flex justify-between">
                            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(
                                (day) => (
                                    <span
                                        key={day}
                                        className={cn(
                                            "flex size-8 items-center justify-center rounded-full border text-xs transition-colors duration-300",
                                            REPEATS[step]!.days.includes(day) &&
                                                "border-primary bg-primary text-primary-foreground",
                                        )}
                                    >
                                        {day}
                                    </span>
                                ),
                            )}
                        </div>
                    </Tile>
                    <Split ratio="1:1:1">
                        {REPEATS[step]!.next.map((day, index) => (
                            <Tile
                                key={index}
                                className="items-center gap-0 p-3"
                            >
                                <p className="text-xs text-muted-foreground">
                                    {index === 0 ? "Next" : "Then"}
                                </p>
                                <p className="text-2xl font-semibold tabular-nums">
                                    {day}
                                </p>
                                <p className="text-xs">January</p>
                            </Tile>
                        ))}
                    </Split>
                </Pile>
            )}
        </Steps>
    ),
    workWeek: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="border-0 bg-tone-2-accent dark:border dark:bg-card">
                    <div className="grid grid-cols-5 gap-1">
                        {KITS_WEEK.map(({ day, date }, index) => (
                            <div
                                key={day}
                                className={cn(
                                    "flex flex-col items-center gap-1 rounded-lg bg-card py-2 transition-colors dark:bg-muted-accent",
                                    index === step + 1 &&
                                        "bg-primary text-primary-foreground dark:bg-primary",
                                )}
                            >
                                <span className="text-xs">{day}</span>
                                <span className="font-semibold">{date}</span>
                                <span
                                    className={cn(
                                        "size-1.5 rounded-full",
                                        ["bg-tone-2", "bg-tone-4", "bg-tone-7"][
                                            index - 1
                                        ] ?? "bg-muted",
                                    )}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-card p-3 dark:bg-muted-accent">
                        <div>
                            <p className="font-semibold">
                                {KITS_EVENTS[step]!.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Components team
                            </p>
                        </div>
                        <Badge variant={KITS_EVENTS[step]!.variant}>
                            {KITS_EVENTS[step]!.time}
                        </Badge>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    haircutAppointment: () => (
        <Split ratio="2:3">
            <Tile className="items-center justify-center gap-0 border-0 bg-tone-3-accent p-3 text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                <p className="font-medium">Thursday</p>
                <p className="text-5xl font-semibold">14</p>
                <p>January</p>
                <p className="mt-3 flex items-center gap-1 text-lg font-semibold">
                    <ClockIcon className="size-4" /> 16:30
                </p>
            </Tile>
            <Tile className="gap-2 p-3">
                <div className="flex items-center gap-2">
                    <Avatar size="sm" label="Leo">
                        <AvatarFallback>LE</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">Haircut</p>
                        <p className="text-xs text-muted-foreground">
                            with Leo, 45 min
                        </p>
                    </div>
                </div>
                <p className="flex items-center gap-1 text-xs">
                    <MapPinIcon className="size-4" /> 24 Green Street
                </p>
                <Button size="sm">
                    <NavigationIcon /> Directions
                </Button>
                <Button size="sm" variant="outline">
                    Reschedule
                </Button>
            </Tile>
        </Split>
    ),
};
