import {
    BathIcon,
    BatteryFullIcon,
    BedDoubleIcon,
    CalendarIcon,
    CheckIcon,
    HeartIcon,
    HouseIcon,
    LockIcon,
    LockOpenIcon,
    MapPinIcon,
    MessageCircleIcon,
    MinusIcon,
    PhoneIcon,
    PlaneIcon,
    PlusIcon,
    RulerIcon,
    SearchIcon,
    Share2Icon,
    SignalIcon,
    StarIcon,
    TicketIcon,
    TrainFrontIcon,
    UserIcon,
    UsersIcon,
    UtensilsIcon,
    WifiIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { QrCode } from "@/components/ui/qr-code";
import { Rating } from "@/components/ui/rating";

import { cn } from "linen-ui";

import { MOVES, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

const AVATAR_COLORS: Record<string, string> = {
    AN: "bg-tone-9-accent text-tone-9-dark",
    SA: "bg-tone-1-accent text-tone-1-dark",
    MA: "bg-tone-10-accent text-tone-10-dark",
    NO: "bg-tone-2-accent text-tone-2-dark",
    LE: "bg-tone-7-accent text-tone-7-dark",
    ME: "bg-primary text-primary-foreground",
};

const SEAT_ROWS = [
    { row: 12, taken: "ABEF" },
    { row: 13, taken: "CD" },
    { row: 14, taken: "ABDF" },
    { row: 15, taken: "BCE" },
    { row: 16, taken: "ADEF" },
];

const FLIGHTS = [
    {
        out: "07:25",
        back: "10:10",
        time: "2h 45m",
        stops: "Direct",
        price: "$124",
    },
    {
        out: "11:40",
        back: "16:05",
        time: "4h 25m",
        stops: "1 stop",
        price: "$86",
    },
    {
        out: "18:15",
        back: "21:00",
        time: "2h 45m",
        stops: "Direct",
        price: "$142",
    },
];

const TIMES = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

const PLACES = [
    { name: "Porto", text: "Portugal, 1,240 stays", picture: 45 },
    { name: "Portimão", text: "Portugal, 610 stays", picture: 117 },
    { name: "Port Douglas", text: "Australia, 320 stays", picture: 47 },
];

const GUESTS = [
    { name: "Adults", text: "13 years and up" },
    { name: "Children", text: "Ages 2 to 12" },
    { name: "Pets", text: "Small dogs and cats" },
];

const TRAINS = [
    {
        time: "14:05",
        to: "Bath Spa",
        platform: "3",
        state: "Boarding",
        variant: "warn",
    },
    {
        time: "14:12",
        to: "Oxford",
        platform: "7",
        state: "On time",
        variant: "success",
    },
    {
        time: "14:20",
        to: "York",
        platform: "1",
        state: "12 min late",
        variant: "danger",
    },
    {
        time: "14:34",
        to: "Cardiff",
        platform: "5",
        state: "On time",
        variant: "success",
    },
] as const;

/** Cards about trips and bookings. */
export const cards = {
    hotelRoom: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="relative">
                        <Picture number={96} className="h-28" />
                        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-dark to-transparent p-3 text-light">
                            <p className="text-2xl font-semibold">Room 412</p>
                            <p className="text-xs">
                                Fri 12 to Mon 15 March, 2 guests
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                        <Button
                            size="xl"
                            variant={step === 1 ? "success" : "primary"}
                            className="w-full"
                        >
                            {step === 1 ? <LockOpenIcon /> : <LockIcon />}
                            {step === 1 ? "Unlocked" : "Unlock door"}
                        </Button>
                        <div className="flex items-center gap-3">
                            <UtensilsIcon className="size-5 text-muted-foreground" />
                            <div className="grow">
                                <p className="font-medium">Breakfast</p>
                                <p className="text-xs text-muted-foreground">
                                    07:00 to 10:30, ground floor
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center justify-between border-t pt-3">
                            <div>
                                <p className="font-medium">Late checkout</p>
                                <p className="text-xs text-muted-foreground">
                                    Until 14:00, $20.00
                                </p>
                            </div>
                            <Button size="sm" variant="outline">
                                Add
                            </Button>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    rideStatus: () => (
        <Steps count={4} every={2}>
            {(step) => (
                <Tile look="secondary">
                    <div>
                        <p className="text-lg leading-6 font-semibold">
                            Arrives in {4 - step} min
                        </p>
                        <p>Pick up at 14 Garden Street</p>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-secondary-light dark:bg-muted-light">
                        <div
                            className="h-full origin-left bg-success transition-transform duration-700"
                            style={{
                                scale: `${[0.4, 0.55, 0.7, 0.85][step]} 1`,
                            }}
                        />
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-secondary-light p-3 text-secondary-dark dark:bg-muted-accent dark:text-foreground">
                        <Avatar size="lg" label="Ivan">
                            <AvatarFallback colors={[AVATAR_COLORS.SA!]}>
                                Ivan
                            </AvatarFallback>
                        </Avatar>
                        <div className="grow">
                            <p className="font-semibold">Ivan</p>
                            <div className="flex items-center gap-1 text-xs">
                                <Rating
                                    label="Driver rating"
                                    size="sm"
                                    readOnly
                                    value={5}
                                />
                                4.9
                            </div>
                            <p className="text-xs">Grey hatchback, TX 58 KLM</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            [PhoneIcon, "Call"] as const,
                            [MessageCircleIcon, "Message"] as const,
                            [Share2Icon, "Share trip"] as const,
                        ].map(([Icon, name]) => (
                            <span
                                key={name}
                                className="flex flex-col items-center gap-1 rounded-lg bg-secondary-light py-2 text-xs font-medium text-secondary-dark dark:bg-muted-accent dark:text-foreground"
                            >
                                <Icon className="size-5 dark:text-secondary-dark" />
                                {name}
                            </span>
                        ))}
                    </div>
                    <p className="text-center font-medium">Cancel ride</p>
                </Tile>
            )}
        </Steps>
    ),
    seatPicker: () => (
        <Tile look="secondary">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Choose a seat
                    </p>
                    <p className="text-xs">Porto to Oslo, Sat, 13 March</p>
                </div>
                <span className="text-xs">Ana</span>
            </div>
            <div className="space-y-1 rounded-t-3xl rounded-b-lg bg-card p-3 text-foreground dark:bg-background">
                <div className="grid grid-cols-7 justify-items-center text-xs text-muted-foreground">
                    {["A", "B", "C", "", "D", "E", "F"].map((letter) => (
                        <span key={letter}>{letter}</span>
                    ))}
                </div>
                {SEAT_ROWS.map(({ row, taken }) => (
                    <div
                        key={row}
                        className="grid grid-cols-7 place-items-center"
                    >
                        {["A", "B", "C", "", "D", "E", "F"].map((letter) =>
                            letter ? (
                                <span
                                    key={letter}
                                    className={cn(
                                        "grid size-6 place-items-center rounded-md border",
                                        taken.includes(letter) &&
                                            "border-muted-light bg-muted-light",
                                        row === 14 &&
                                            letter === "C" && [
                                                "border-primary bg-primary text-primary-foreground",
                                                MOVES.beat,
                                            ],
                                    )}
                                >
                                    {row === 14 && letter === "C" && (
                                        <CheckIcon className="size-4" />
                                    )}
                                </span>
                            ) : (
                                <span
                                    key="aisle"
                                    className="text-xs text-muted-foreground"
                                >
                                    {row}
                                </span>
                            ),
                        )}
                    </div>
                ))}
            </div>
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-semibold">Seat 14C, aisle</p>
                    <p className="text-xs">$12.00</p>
                </div>
                <Button
                    size="sm"
                    variant="outline"
                    className="bg-card text-foreground dark:bg-primary dark:text-primary-foreground"
                >
                    Confirm seat
                </Button>
            </div>
        </Tile>
    ),
    hotelRooms: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={47} isMoving className="h-32" />
                <Badge
                    variant="outline"
                    className="absolute top-3 left-3 bg-card"
                >
                    2 rooms left
                </Badge>
            </div>
            <div className="space-y-2 p-3">
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Sea view double
                    </p>
                    <p className="text-xs text-muted-foreground">
                        28 m², king bed, breakfast
                    </p>
                </div>
                <div className="flex items-center justify-between">
                    <p>
                        <span className="text-2xl font-semibold">$168</span> a
                        night
                    </p>
                    <Button size="sm">Select</Button>
                </div>
            </div>
            <div className="flex items-center gap-3 border-t p-3">
                <Picture number={31} className="size-14 rounded-lg" />
                <div className="flex-1">
                    <p className="font-semibold">Garden double</p>
                    <p className="text-xs text-muted-foreground">
                        24 m², queen bed
                    </p>
                    <p className="font-semibold">$118 a night</p>
                </div>
                <Button size="sm" variant="outline">
                    Select
                </Button>
            </div>
        </Tile>
    ),
    flightResults: () => (
        <Steps count={3}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between bg-tone-2-accent px-4 py-3 text-tone-2-dark dark:bg-muted-accent dark:text-foreground">
                        <p>
                            <span className="block text-2xl font-semibold">
                                LIS
                            </span>
                            <span className="text-xs">Lisbon</span>
                        </p>
                        <div className="text-center text-xs">
                            <PlaneIcon className="mx-auto size-5 rotate-45 dark:text-tone-2-dark" />
                            Fri, 12 March
                        </div>
                        <p className="text-end">
                            <span className="block text-2xl font-semibold">
                                BER
                            </span>
                            <span className="text-xs">Berlin</span>
                        </p>
                    </div>
                    <div className="space-y-2 p-3">
                        {FLIGHTS.map(
                            ({ out, back, time, stops, price }, index) => (
                                <div
                                    key={out}
                                    className={cn(
                                        "flex items-center justify-between rounded-lg border px-3 py-2 transition-colors duration-300",
                                        index === step &&
                                            "border-tone-2-dark bg-tone-2-accent",
                                    )}
                                >
                                    <div>
                                        <p className="font-semibold tabular-nums">
                                            {out} to {back}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {time}, {stops}
                                        </p>
                                    </div>
                                    <p className="text-lg font-semibold">
                                        {price}
                                    </p>
                                </div>
                            ),
                        )}
                        <Button className="w-full">
                            Continue with {FLIGHTS[step]!.price}
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    concertTicket: () => (
        <Tile look="primary" className="gap-0 p-0">
            <div className="relative">
                <Picture number={114} isMoving className="h-20" />
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 text-light">
                    <p className="text-lg leading-6 font-semibold">
                        An evening of jazz
                    </p>
                    <p className="text-xs">City Hall, Vienna</p>
                </div>
            </div>
            <div className="flex justify-between px-4 py-2 text-center">
                {[
                    ["Date", "13 Mar"],
                    ["Time", "19:30"],
                    ["Row", "C"],
                    ["Seat", "14"],
                ].map(([name, value]) => (
                    <p key={name}>
                        <span className="block text-xs">{name}</span>
                        <span className="text-lg font-semibold">{value}</span>
                    </p>
                ))}
            </div>
            <div className="flex items-center">
                <span className="-ms-3 size-6 rounded-full bg-background dark:border" />
                <span className="flex-1 border-t-2 border-dashed border-primary-foreground dark:border-muted-dark" />
                <span className="-me-3 size-6 rounded-full bg-background dark:border" />
            </div>
            <div className="flex items-center gap-4 p-3">
                <QrCode text="ticket 4471 C14" label="Ticket code" size="xs" />
                <div>
                    <p className="flex items-center gap-2 font-semibold">
                        <TicketIcon className="size-4" /> Admit one
                    </p>
                    <p className="text-xs">Doors open at 19:00</p>
                </div>
            </div>
        </Tile>
    ),
    tableReservation: () => (
        <Steps count={3} start={0}>
            {(step) => {
                const chosen = [3, 4, 2][step]!;

                return (
                    <Tile className="gap-0 p-0">
                        <div className="relative">
                            <Picture number={98} className="h-24" />
                            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent px-3 pt-6 pb-2 text-light">
                                <p className="text-lg leading-6 font-semibold">
                                    Dinner in Old Town
                                </p>
                            </div>
                        </div>
                        <div className="space-y-3 p-3">
                            <div className="grid grid-cols-2 gap-2">
                                <p className="flex items-center gap-2 rounded-lg border px-3 py-2">
                                    <UserIcon className="size-4" /> 2 guests
                                </p>
                                <p className="flex items-center gap-2 rounded-lg border px-3 py-2">
                                    <CalendarIcon className="size-4" /> Sat, 2
                                    Jan
                                </p>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                                {TIMES.map((time, index) => (
                                    <span
                                        key={time}
                                        className={cn(
                                            "rounded-lg border py-1.5 font-medium transition-colors duration-300",
                                            index === chosen &&
                                                "border-primary bg-primary text-primary-foreground",
                                            index === 1 &&
                                                "text-muted-foreground line-through",
                                        )}
                                    >
                                        {time}
                                    </span>
                                ))}
                            </div>
                            <Button className="w-full">
                                Reserve for {TIMES[chosen]}
                            </Button>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    staySearch: () => (
        <Steps count={3}>
            {(step) => (
                <Tile look="secondary" className="gap-2 p-2">
                    <p className="px-2 pt-1 text-lg leading-6 font-semibold">
                        Find your next stay
                    </p>
                    <div className="space-y-2 rounded-lg bg-card p-2 text-foreground dark:bg-background">
                        <InputGroup size="sm">
                            <InputGroupAddon>
                                <SearchIcon className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label="Where"
                                defaultValue="Por"
                                readOnly
                            />
                        </InputGroup>
                        <div>
                            {PLACES.map(({ name, text, picture }, index) => (
                                <div
                                    key={name}
                                    className={cn(
                                        "flex items-center gap-3 rounded-md p-1 transition-colors duration-300",
                                        index === step && "bg-muted-accent",
                                    )}
                                >
                                    <Picture
                                        number={picture}
                                        className="size-8 rounded-md"
                                    />
                                    <div className="flex-1">
                                        <p className="font-semibold">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                    <MapPinIcon className="size-4 text-muted-foreground" />
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 divide-x rounded-lg border text-xs">
                            <p className="p-2">
                                <span className="flex items-center gap-1 text-muted-foreground">
                                    <CalendarIcon className="size-3" /> When
                                </span>
                                <span className="font-semibold">
                                    12 to 15 March
                                </span>
                            </p>
                            <p className="p-2">
                                <span className="flex items-center gap-1 text-muted-foreground">
                                    <UsersIcon className="size-3" /> Guests
                                </span>
                                <span className="font-semibold">2 adults</span>
                            </p>
                        </div>
                        <Button size="sm" className="w-full">
                            Search stays
                        </Button>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    homeForSale: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={96} isMoving className="h-32" />
                <Badge
                    variant="outline"
                    className="absolute top-3 left-3 bg-card"
                >
                    Open house Sun, 10 January
                </Badge>
            </div>
            <div className="space-y-2 p-4">
                <div>
                    <p className="text-2xl font-semibold tabular-nums">
                        $485,000
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPinIcon className="size-3" /> 18 Garden Street, Bath
                    </p>
                </div>
                <p className="flex justify-between text-xs font-medium">
                    <span className="flex items-center gap-1">
                        <BedDoubleIcon className="size-4" /> 3 beds
                    </span>
                    <span className="flex items-center gap-1">
                        <BathIcon className="size-4" /> 2 baths
                    </span>
                    <span className="flex items-center gap-1">
                        <RulerIcon className="size-4" /> 124 m²
                    </span>
                </p>
                <div className="flex items-center gap-2 border-t pt-3">
                    <Avatar size="sm" label="Ivan">
                        <AvatarFallback>IV</AvatarFallback>
                    </Avatar>
                    <p className="flex-1 text-xs">
                        <span className="block font-semibold">Ivan Reed</span>
                        <span className="text-muted-foreground">
                            Your agent
                        </span>
                    </p>
                    <Button size="sm">
                        <PhoneIcon /> Call
                    </Button>
                </div>
            </div>
        </Tile>
    ),
    travelApp: () => (
        <Tile look="primary" className="gap-3 rounded-3xl p-3">
            <div className="flex items-center justify-between px-1 text-xs font-medium">
                9:41
                <span className="flex gap-1">
                    <SignalIcon className="size-4" />
                    <WifiIcon className="size-4" />
                    <BatteryFullIcon className="size-4" />
                </span>
            </div>
            <div className="px-1">
                <p>Hi Nora</p>
                <p className="text-2xl font-semibold">Where to next?</p>
            </div>
            <InputGroup className="bg-card text-foreground dark:bg-background">
                <InputGroupAddon>
                    <SearchIcon className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                    readOnly
                    aria-label="Search places"
                    placeholder="Beaches, lakes, cities"
                />
            </InputGroup>
            <div className="relative overflow-hidden rounded-2xl">
                <Picture number={117} isMoving className="h-32" />
                <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-card text-foreground dark:bg-muted-accent">
                    <HeartIcon className="size-4" />
                </span>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-dark to-transparent p-3 text-light">
                    <div>
                        <p className="font-semibold">Algarve coast</p>
                        <p className="text-xs">5 nights, Portugal</p>
                    </div>
                    <p className="font-semibold">$420</p>
                </div>
            </div>
            <div className="flex justify-around pt-1">
                <HouseIcon className="size-5" />
                <SearchIcon className="size-5" />
                <TicketIcon className="size-5" />
                <UserIcon className="size-5" />
            </div>
        </Tile>
    ),
    cancelBooking: () => (
        <Tile className="relative h-80 gap-0 p-0">
            <div className="flex items-center justify-between p-4">
                <p className="text-lg leading-6 font-semibold">Your booking</p>
                <Badge variant="success">Confirmed</Badge>
            </div>
            <Picture number={117} className="h-32" />
            <div className="space-y-2 p-4">
                <p className="font-semibold">House on the beach</p>
                <p className="text-muted-foreground">
                    Sat, 8 May to Tue, 11 May
                </p>
                <p className="flex justify-between">
                    Paid <span className="font-semibold">$330.00</span>
                </p>
            </div>
            <div className="absolute inset-0 flex items-end bg-overlay p-3">
                <div className="w-full space-y-3 rounded-xl border bg-card p-4 shadow-lg">
                    <p className="text-lg leading-6 font-semibold">
                        Cancel this booking?
                    </p>
                    <div className="space-y-1 rounded-lg bg-muted-accent p-3">
                        <p className="flex justify-between font-semibold">
                            You get back <span>$312.00</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                            3 nights, to card ending 4821. The $18.00 fee stays.
                        </p>
                    </div>
                    <div className="grid grid-cols-[2fr_3fr] gap-2">
                        <Button size="sm" variant="outline">
                            Keep it
                        </Button>
                        <Button size="sm" variant="danger">
                            Cancel booking
                        </Button>
                    </div>
                </div>
            </div>
        </Tile>
    ),
    guestPicker: () => (
        <Steps count={3} start={1}>
            {(step) => {
                const counts = [2, step, 1];

                return (
                    <Tile look="secondary" className="gap-2 p-3">
                        <div className="flex items-center gap-3 rounded-lg bg-card p-2 text-foreground dark:bg-muted-accent">
                            <SearchIcon className="ms-1 size-4" />
                            <div className="flex-1">
                                <p className="font-semibold">
                                    Porto, 12 to 15 March
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {2 + step} guests, 1 pet
                                </p>
                            </div>
                        </div>
                        <div className="space-y-3 rounded-lg bg-card p-3 text-foreground shadow-lg dark:bg-muted-accent">
                            {GUESTS.map(({ name, text }, index) => (
                                <div
                                    key={name}
                                    className="flex items-center gap-2"
                                >
                                    <div className="flex-1">
                                        <p className="font-semibold">{name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                    <Button
                                        size="icon-sm"
                                        variant="outline"
                                        aria-label={`Fewer ${name}`}
                                    >
                                        <MinusIcon />
                                    </Button>
                                    <span className="w-4 text-center font-semibold tabular-nums">
                                        {counts[index]}
                                    </span>
                                    <Button
                                        size="icon-sm"
                                        variant="outline"
                                        aria-label={`More ${name}`}
                                    >
                                        <PlusIcon />
                                    </Button>
                                </div>
                            ))}
                            <Button className="w-full">Done</Button>
                        </div>
                    </Tile>
                );
            }}
        </Steps>
    ),
    cabinStay: () => (
        <Tile className="gap-0 p-0">
            <div className="relative">
                <Picture number={55} isMoving className="h-36" />
                <Badge
                    variant="outline"
                    className="absolute top-3 left-3 bg-card"
                >
                    Guests love it
                </Badge>
                <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-card">
                    <HeartIcon
                        className={cn(
                            "size-4 fill-danger text-danger-dark",
                            MOVES.beat,
                        )}
                    />
                </span>
            </div>
            <div className="space-y-3 p-4">
                <div>
                    <p className="flex items-center justify-between font-semibold">
                        Cabin by the lake
                        <span className="flex items-center gap-1 font-medium">
                            <StarIcon className="size-4 fill-tone-6 stroke-tone-6" />
                            4.9
                        </span>
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPinIcon className="size-3" /> Hallstatt, Austria
                    </p>
                </div>
                <div className="grid grid-cols-2 divide-x rounded-lg border text-xs">
                    <p className="p-2">
                        <span className="block text-muted-foreground">
                            Check in
                        </span>
                        <span className="font-semibold">Fri, 12 March</span>
                    </p>
                    <p className="p-2">
                        <span className="block text-muted-foreground">
                            Check out
                        </span>
                        <span className="font-semibold">Mon, 15 March</span>
                    </p>
                </div>
                <div className="flex items-center justify-between">
                    <p>
                        <span className="text-lg font-semibold">$140</span> a
                        night
                    </p>
                    <Button size="sm">Book now</Button>
                </div>
            </div>
        </Tile>
    ),
    flightStatus: () => (
        <Steps count={4}>
            {(step) => (
                <Pile>
                    <Tile look="primary">
                        <div className="flex items-center justify-between">
                            <p className="font-semibold">Flight 482</p>
                            <Badge variant="success">On time</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <p>
                                <span className="block text-3xl font-semibold">
                                    OSL
                                </span>
                                <span className="text-xs">Oslo, 15:05</span>
                            </p>
                            <PlaneIcon
                                className={cn("size-6 rotate-45", MOVES.float)}
                            />
                            <p className="text-end">
                                <span className="block text-3xl font-semibold">
                                    FCO
                                </span>
                                <span className="text-xs">Rome, 18:20</span>
                            </p>
                        </div>
                        <p className="border-t pt-3 text-center">
                            Boarding in{" "}
                            <span className="font-semibold tabular-nums">
                                {24 - step} minutes
                            </span>
                        </p>
                    </Tile>
                    <Split ratio="1:1:1">
                        {[
                            ["Gate", "B12"],
                            ["Boards", "14:35"],
                            ["Seat", "14A"],
                        ].map(([name, value]) => (
                            <Tile
                                key={name}
                                className="items-center gap-0 border-0 bg-tone-2-accent p-3 text-tone-2-dark dark:border dark:bg-card dark:text-foreground"
                            >
                                <p className="text-xs">{name}</p>
                                <p className="text-lg font-semibold tabular-nums">
                                    {value}
                                </p>
                            </Tile>
                        ))}
                    </Split>
                </Pile>
            )}
        </Steps>
    ),
    trainDepartures: () => (
        <Tile look="primary" className="gap-0 p-0">
            <div className="flex items-center gap-2 border-b border-primary-dark p-4 dark:border-border">
                <TrainFrontIcon className="size-6" />
                <p className="grow text-lg leading-6 font-semibold">
                    Departures
                </p>
                <span className="font-mono text-base tabular-nums">13:58</span>
            </div>
            {TRAINS.map((train) => (
                <div
                    key={train.time}
                    className="flex items-center gap-3 border-b border-primary-dark px-4 py-2 dark:border-border"
                >
                    <span className="font-mono text-base font-semibold tabular-nums">
                        {train.time}
                    </span>
                    <div className="grow">
                        <p className="font-medium">{train.to}</p>
                        <p className="text-xs">Platform {train.platform}</p>
                    </div>
                    <Badge
                        variant={train.variant}
                        size="sm"
                        className={cn(train.state === "Boarding" && "gap-1.5")}
                    >
                        {train.state === "Boarding" && (
                            <span
                                className={cn(
                                    "size-1.5 rounded-full bg-current",
                                    MOVES.blink,
                                )}
                            />
                        )}
                        {train.state}
                    </Badge>
                </div>
            ))}
            <p className="px-4 py-2 text-xs">
                Next: Bristol at 14:48, platform 2
            </p>
        </Tile>
    ),
};
