import {
    CalendarIcon,
    CheckIcon,
    ChevronRightIcon,
    HashIcon,
    HeartIcon,
    ImageIcon,
    MapPinIcon,
    MessageCircleIcon,
    MessageSquareIcon,
    MicIcon,
    MicOffIcon,
    PhoneOffIcon,
    PinIcon,
    PlayIcon,
    PlusIcon,
    ScreenShareIcon,
    SendIcon,
    SmileIcon,
    UtensilsIcon,
    VideoIcon,
    VolumeIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { cn } from "linen-ui";

import { MOVES, SoundBars, Steps } from "../_components/Motion";
import { Picture, Pile, Split, Tile } from "../_components/Tile";

const PEOPLE = {
    writer: { initials: "DW", tone: "bg-tone-2-accent text-tone-2-dark" },
    theme: { initials: "TD", tone: "bg-tone-10-accent text-tone-10-dark" },
    builder: { initials: "PB", tone: "bg-tone-4-accent text-tone-4-dark" },
    tester: { initials: "TE", tone: "bg-tone-7-accent text-tone-7-dark" },
};

type PersonNameType = keyof typeof PEOPLE;

const WAVE = [
    2, 4, 6, 3, 5, 8, 6, 4, 7, 3, 5, 2, 6, 8, 5, 3, 4, 6, 3, 2, 5, 4, 2, 3,
];

const WAVE_HEIGHTS: Record<number, string> = {
    2: "h-2",
    3: "h-3",
    4: "h-4",
    5: "h-5",
    6: "h-6",
    7: "h-8",
    8: "h-8",
};

const CHANNELS = [
    { name: "design", unread: 3 },
    { name: "docs", unread: 0 },
    { name: "releases", unread: 1 },
    { name: "help", unread: 5 },
];

const REPLIES: { who: PersonNameType; text: string }[] = [
    { who: "theme", text: "Green, I think." },
    { who: "builder", text: "Yes, and a soft card." },
    { who: "writer", text: "I will note it." },
];

const NOTES = [
    {
        text: "Release on Friday",
        by: "Docs Writer",
        tone: "bg-tone-6-accent text-tone-6-dark -rotate-3",
    },
    {
        text: "Check the dark theme",
        by: "Theme Designer",
        tone: "bg-tone-1-accent text-tone-1-dark rotate-2",
    },
    {
        text: "Write the guide first",
        by: "Page Builder",
        tone: "bg-tone-9-accent text-tone-9-dark -rotate-1",
    },
];

/** Renders the round sign of a person of the project. */
function Person({
    who,
    size = "sm",
    className,
}: {
    who: PersonNameType;
    size?: "sm" | "md" | "lg";
    className?: string;
}) {
    const { initials, tone } = PEOPLE[who];

    return (
        <Avatar size={size} label={initials} className={className}>
            <AvatarFallback colors={[tone]}>{initials}</AvatarFallback>
        </Avatar>
    );
}

const CHATS = [
    {
        name: "Maya",
        initials: "MR",
        look: "bg-tone-9-accent text-tone-9-dark",
        text: "See you at the station!",
        time: "09:38",
        unread: 2,
    },
    {
        name: "Leo",
        initials: "LK",
        look: "bg-tone-2-accent text-tone-2-dark",
        text: "The photos look great",
        time: "09:12",
        unread: 0,
    },
    {
        name: "Book club",
        initials: "BC",
        look: "bg-tone-10-accent text-tone-10-dark",
        text: "Ana: Chapter 6 tonight",
        time: "Yesterday",
        unread: 5,
    },
    {
        name: "Sam",
        initials: "SB",
        look: "bg-tone-7-accent text-tone-7-dark",
        text: "Sent you the tickets",
        time: "Monday",
        unread: 0,
    },
];

const AVATAR_COLORS: Record<string, string> = {
    AN: "bg-tone-9-accent text-tone-9-dark",
    SA: "bg-tone-1-accent text-tone-1-dark",
    MA: "bg-tone-10-accent text-tone-10-dark",
    NO: "bg-tone-2-accent text-tone-2-dark",
    LE: "bg-tone-7-accent text-tone-7-dark",
    ME: "bg-primary text-primary-foreground",
};

const PLACES = [
    { name: "Noodle bar", votes: 2, voters: ["AN", "SA"] },
    { name: "Pizza by the river", votes: 2, voters: ["MA", "NO"] },
    { name: "Taco truck", votes: 1, voters: ["LE"] },
];

/*** Cards about talks between the people of a project. */
export const cards = {
    holidayPhotos: () => (
        <Tile className="gap-0 p-0">
            <div className="flex items-center gap-3 border-b px-3 py-2">
                <Avatar size="sm" label="Sam">
                    <AvatarFallback colors={[AVATAR_COLORS.SA!]}>
                        Sam
                    </AvatarFallback>
                </Avatar>
                <div className="grow">
                    <p className="font-semibold">Sam</p>
                </div>
                <VideoIcon className="size-5 text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1.5 p-3">
                <div className="flex w-56 flex-col gap-1">
                    <Picture number={117} className="h-16 rounded-t-xl" />
                    <div className="grid grid-cols-2 gap-1">
                        <Picture number={47} className="h-12 rounded-bl-xl" />
                        <Picture number={45} className="h-12 rounded-br-xl" />
                    </div>
                </div>
                <p className="w-fit rounded-xl rounded-bl-sm bg-muted-accent px-3 py-1.5">
                    Day two. The water is so warm!
                </p>
                <p className="w-fit self-end rounded-xl rounded-br-sm bg-primary px-3 py-1.5 text-primary-foreground">
                    So jealous. Send more!
                </p>
                <p className="self-end text-xs text-muted-foreground">
                    Read 14:32
                </p>
                <div className="flex items-center gap-2 rounded-full border py-1 pr-1 pl-3 text-muted-foreground">
                    <span className="grow">Message</span>
                    <ImageIcon className="size-4" />
                    <MicIcon className="size-4" />
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <SendIcon className="size-4" />
                    </span>
                </div>
            </div>
        </Tile>
    ),
    groupPoll: () => (
        <Steps count={2} every={4}>
            {(step) => (
                <Tile className="border-0 bg-tone-3-accent text-tone-3-dark dark:border dark:bg-card dark:text-foreground">
                    <div className="flex items-center justify-between">
                        <p className="font-semibold">Friday crew</p>
                        <p className="text-xs">6 people</p>
                    </div>
                    <div className="flex flex-col gap-3 rounded-xl rounded-tl-sm bg-card p-3 text-foreground dark:bg-background">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Where do we eat on Friday?
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Poll by Maya, ends today at 18:00
                            </p>
                        </div>
                        {PLACES.map(({ name, votes, voters }, index) => {
                            const isMine = step === 1 && index === 0;
                            const total = isMine ? votes + 1 : votes;

                            return (
                                <div key={name} className="flex flex-col gap-1">
                                    <div className="flex h-6 items-center gap-1.5">
                                        <span
                                            className={cn(
                                                "flex size-4 items-center justify-center rounded-full border",
                                                isMine &&
                                                    "border-success bg-success text-success-foreground",
                                            )}
                                        >
                                            {isMine && (
                                                <CheckIcon className="size-4" />
                                            )}
                                        </span>
                                        <span className="grow truncate font-medium">
                                            {name}
                                        </span>
                                        <span className="flex -space-x-1.5">
                                            {[
                                                ...voters,
                                                ...(isMine ? ["ME"] : []),
                                            ].map((voter) => (
                                                <span
                                                    key={voter}
                                                    className={cn(
                                                        "flex size-6 items-center justify-center rounded-full border border-card text-xs",
                                                        AVATAR_COLORS[voter],
                                                    )}
                                                >
                                                    {voter === "ME"
                                                        ? "Me"
                                                        : voter[0]}
                                                </span>
                                            ))}
                                        </span>
                                        <span className="w-4 text-right font-semibold">
                                            {total}
                                        </span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-muted-accent">
                                        <div
                                            className="h-full origin-left bg-tone-3 transition-transform duration-700"
                                            style={{ scale: `${total / 6} 1` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-xs">
                        {step === 1 ? "6 of 6 voted" : "5 of 6 voted"}
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    messageThread: () => (
        <Tile className="gap-0">
            <div className="flex gap-3">
                <Person who="writer" size="md" />
                <div>
                    <p className="font-semibold">Docs Writer</p>
                    <p>Which color for the start button?</p>
                </div>
            </div>
            <div className="ms-4 border-s-2 ps-6 pbs-3">
                <div className="space-y-3">
                    {REPLIES.map(({ who, text }) => (
                        <div key={who} className="flex items-center gap-2">
                            <Person who={who} />
                            <p className="rounded-lg bg-muted-accent px-3 py-1.5 text-xs">
                                {text}
                            </p>
                        </div>
                    ))}
                </div>
                <div className="pbs-3">
                    <span className="flex h-9 items-center justify-center rounded-md bg-success text-sm font-semibold text-success-foreground">
                        Start now
                    </span>
                </div>
            </div>
            <p className="flex items-center gap-1.5 pbs-3 text-xs font-medium text-primary">
                <MessageSquareIcon className={`size-4 ${MOVES.nudge}`} />5 more
                replies
            </p>
        </Tile>
    ),
    voiceMessage: () => (
        <Steps count={5} start={2} every={2}>
            {(step) => (
                <Tile className="flex-row items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <PlayIcon className="size-4 fill-current" />
                    </span>
                    <div className="grow">
                        <div className="flex h-8 items-center justify-between">
                            {WAVE.map((height, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        "w-1 rounded-full transition-colors duration-500",
                                        WAVE_HEIGHTS[height],
                                        index < step * 6
                                            ? "bg-primary"
                                            : "bg-muted",
                                    )}
                                />
                            ))}
                        </div>
                        <p className="flex justify-between text-xs text-muted-foreground">
                            <span>Voice note</span>
                            <span>0:24</span>
                        </p>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    supportChat: () => (
        <Steps count={3} start={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center gap-3 border-b p-3">
                        <Avatar label="Nora">
                            <AvatarFallback>NR</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <p className="font-semibold">Nora</p>
                            <p className="text-xs text-success-dark">
                                Support, online now
                            </p>
                        </div>
                    </div>
                    <div className="space-y-2 p-3">
                        <p className="ms-auto w-fit rounded-xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">
                            One candle came broken.
                        </p>
                        <div
                            className={cn(
                                "flex w-52 items-center gap-2 rounded-xl border p-2 transition-opacity duration-300",
                                step < 1 && "opacity-0",
                            )}
                        >
                            <Picture
                                number={108}
                                className="size-10 rounded-lg"
                            />
                            <div>
                                <p className="text-xs font-semibold">
                                    Order 20418
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Delivered on Monday
                                </p>
                            </div>
                        </div>
                        <p
                            className={cn(
                                "w-56 rounded-xl rounded-bl-sm bg-muted-accent px-3 py-2 transition-opacity duration-300",
                                step < 2 && "opacity-0",
                            )}
                        >
                            So sorry! Shall I send a new one or pay you back?
                        </p>
                        <div className="flex gap-2 pt-1">
                            <Button
                                size="sm"
                                variant="outline"
                                className="flex-1"
                            >
                                Send a new one
                            </Button>
                            <Button size="sm" variant="outline">
                                Pay back
                            </Button>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    typingIndicator: () => (
        <Split ratio="2:1">
            <Tile className="justify-center gap-1.5 p-3">
                <div className="flex items-center gap-2">
                    <Person who="tester" />
                    <span className="flex gap-1 rounded-xl bg-muted px-3 py-2">
                        {[0, 1, 2].map((index) => (
                            <span
                                key={index}
                                className={`size-2 rounded-full bg-foreground ${MOVES.bar}`}
                                style={{
                                    animationDelay: `${index * -370}ms`,
                                }}
                            />
                        ))}
                    </span>
                </div>
                <p className="text-xs text-muted-foreground">Tester types</p>
            </Tile>
            <Tile
                look="primary"
                className="items-center justify-center gap-0 p-3"
            >
                <p className="text-2xl font-semibold">4</p>
                <p className="flex items-center gap-1.5 text-xs">
                    <span className="size-2 rounded-full bg-success" />
                    here
                </p>
            </Tile>
        </Split>
    ),
    groupCall: () => (
        <Steps count={3}>
            {(step) => (
                <Tile look="primary" className="gap-2 p-2">
                    <p className="flex items-center justify-between px-2 pbs-1">
                        <span className="font-semibold">Design review</span>
                        <span className="flex items-center gap-1.5 text-xs">
                            <span
                                className={`size-2 rounded-full bg-danger ${MOVES.blink}`}
                            />
                            12:08
                        </span>
                    </p>
                    <div className="relative">
                        <Picture number={114} className="h-32 rounded-lg" />
                        <span className="absolute inset-s-2 inset-be-2 flex items-center gap-1.5 rounded-full bg-overlay px-2 py-1 text-xs text-light">
                            <VolumeIcon className="size-3" />
                            Docs Writer
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {(["theme", "builder", "tester"] as const).map(
                            (who, index) => (
                                <div
                                    key={who}
                                    className={cn(
                                        "flex h-20 items-center justify-center rounded-lg border-2 bg-card transition-colors duration-300 dark:bg-muted-accent",
                                        index === step
                                            ? "border-success"
                                            : "border-transparent",
                                    )}
                                >
                                    <Person who={who} size="md" />
                                </div>
                            ),
                        )}
                    </div>
                    <div className="flex justify-center gap-3 p-1 text-foreground">
                        {[MicIcon, VideoIcon, ScreenShareIcon].map(
                            (Icon, index) => (
                                <span
                                    key={index}
                                    className="flex size-9 items-center justify-center rounded-full bg-card dark:bg-muted-accent"
                                >
                                    <Icon className="size-4" />
                                </span>
                            ),
                        )}
                        <span className="flex size-9 items-center justify-center rounded-full bg-danger text-danger-foreground">
                            <PhoneOffIcon className="size-4" />
                        </span>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    channelList: () => (
        <Steps count={4}>
            {(step) => (
                <Split ratio="1:2">
                    <Tile
                        look="secondary"
                        className="items-center gap-2 p-2 pbs-3"
                    >
                        {(["writer", "theme", "builder"] as const).map(
                            (who) => (
                                <Person key={who} who={who} size="md" />
                            ),
                        )}
                        <span className="text-xs">Team</span>
                    </Tile>
                    <Tile className="gap-1 p-2">
                        <p className="px-2 pbs-1 font-semibold">Channels</p>
                        {CHANNELS.map(({ name, unread }, index) => (
                            <p
                                key={name}
                                className={cn(
                                    "flex h-8 items-center gap-1.5 rounded-md px-2 transition-colors duration-300",
                                    index === step && "bg-muted-accent",
                                )}
                            >
                                <HashIcon className="size-3.5 text-muted-foreground" />
                                <span
                                    className={cn(
                                        "grow",
                                        unread > 0 && "font-semibold",
                                    )}
                                >
                                    {name}
                                </span>
                                {unread > 0 && (
                                    <span className="flex size-5 items-center justify-center rounded-full bg-danger text-xs text-danger-foreground">
                                        {unread}
                                    </span>
                                )}
                            </p>
                        ))}
                    </Tile>
                </Split>
            )}
        </Steps>
    ),
    sharedPicture: () => (
        <Tile className="gap-2 p-2">
            <div className="flex items-center gap-2 px-2 pbs-1">
                <Person who="builder" />
                <div className="grow">
                    <p className="leading-4 font-semibold">Page Builder</p>
                    <p className="text-xs text-muted-foreground">
                        shared a picture
                    </p>
                </div>
                <ImageIcon className="size-4 text-muted-foreground" />
            </div>
            <div className="relative">
                <Picture number={72} isMoving className="h-48 rounded-lg" />
                <span className="absolute inset-s-2 inset-be-2 rounded-xl rounded-es-none bg-card px-3 py-1.5 text-xs text-foreground">
                    For the hero block?
                </span>
            </div>
            <div className="flex items-center gap-2 rounded-full border py-1.5 ps-3 pe-1.5">
                <SmileIcon className="size-4 text-muted-foreground" />
                <span className="grow text-muted-foreground">Reply</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <SendIcon className="size-3.5" />
                </span>
            </div>
        </Tile>
    ),
    chatList: () => (
        <Steps count={2} start={1}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <div className="flex items-center justify-between px-4 py-3">
                        <p className="text-lg leading-6 font-semibold">Chats</p>
                        <Button
                            size="icon-sm"
                            variant="outline"
                            aria-label="New chat"
                        >
                            <PlusIcon />
                        </Button>
                    </div>
                    {CHATS.map(
                        (
                            { name, initials, look, text, time, unread },
                            index,
                        ) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 border-t px-4 py-2",
                                    index === 0 && "bg-muted-accent",
                                )}
                            >
                                <Avatar label={name}>
                                    <AvatarFallback className={look}>
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold">{name}</p>
                                    {index === 1 && step === 1 ? (
                                        <p className="truncate text-xs text-success-dark">
                                            typing
                                            <span className={MOVES.blink}>
                                                ...
                                            </span>
                                        </p>
                                    ) : (
                                        <p className="truncate text-xs text-muted-foreground">
                                            {text}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className="text-xs text-muted-foreground">
                                        {time}
                                    </span>
                                    <Badge
                                        size="sm"
                                        className={cn(!unread && "invisible")}
                                    >
                                        {unread}
                                    </Badge>
                                </div>
                            </div>
                        ),
                    )}
                </Tile>
            )}
        </Steps>
    ),
    pinnedMessages: () => (
        <Tile className="gap-2">
            <p className="flex items-center gap-2 font-semibold">
                <PinIcon className={`size-4 ${MOVES.sway}`} />
                Pinned
            </p>
            <div className="space-y-2 px-2">
                {NOTES.map(({ text, by, tone }) => (
                    <div
                        key={text}
                        className={cn(
                            "relative rounded-md px-3 py-2 shadow-md",
                            tone,
                        )}
                    >
                        <span className="absolute inset-e-2 inset-bs-2 size-2 rounded-full bg-current" />
                        <p className="font-semibold">{text}</p>
                        <p className="text-xs">{by}</p>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    dinnerInvite: () => (
        <Steps count={2}>
            {(step) => (
                <Tile className="gap-2 border-0 bg-tone-9-accent p-3 dark:border dark:bg-card">
                    <div className="flex items-center gap-2 text-tone-9-dark dark:text-foreground">
                        <Avatar size="sm" label="Leo">
                            <AvatarFallback>LK</AvatarFallback>
                        </Avatar>
                        <p className="text-xs font-semibold">Leo, 18:04</p>
                    </div>
                    <div className="overflow-hidden rounded-xl rounded-tl-sm bg-card dark:bg-muted-accent">
                        <Picture number={98} className="h-24" />
                        <div className="space-y-2 p-3">
                            <p className="text-lg leading-6 font-semibold">
                                Dinner at my place
                            </p>
                            <div className="space-y-1 text-xs text-muted-foreground">
                                <p className="flex items-center gap-1.5">
                                    <CalendarIcon className="size-4" />
                                    Saturday, 9 January, 19:30
                                </p>
                                <p className="flex items-center gap-1.5">
                                    <MapPinIcon className="size-4" />
                                    14 Garden Street, Porto
                                </p>
                                <p className="flex items-center gap-1.5">
                                    <UtensilsIcon className="size-4" />
                                    Bring a dessert if you like
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant={step ? "primary" : "outline"}
                                    className="flex-1"
                                >
                                    {step === 1 && <CheckIcon />}
                                    Going
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex-1"
                                >
                                    Maybe
                                </Button>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-tone-9-dark dark:text-muted-foreground">
                        {step ? "You, Maya, Ana and Sam" : "Maya, Ana and Sam"}{" "}
                        are going
                    </p>
                </Tile>
            )}
        </Steps>
    ),
    photoAlbum: () => (
        <Split ratio="3:2">
            <Tile className="p-2">
                <Picture number={110} isMoving className="h-36 rounded-lg" />
                <p className="px-1 text-xs font-medium">Desk at night</p>
            </Tile>
            <Pile>
                <Tile
                    look="secondary"
                    className="items-center justify-center gap-0 p-3"
                >
                    <p className="text-2xl font-semibold">+12</p>
                    <p className="text-xs">pictures</p>
                </Tile>
                <Tile className="items-center justify-center border-0 bg-tone-7-accent p-3 text-tone-7-dark dark:border dark:bg-card dark:text-foreground">
                    <HeartIcon
                        className={`size-7 fill-current ${MOVES.beat} dark:text-tone-7-dark`}
                    />
                </Tile>
            </Pile>
        </Split>
    ),
    incomingCall: () => (
        <Tile className="relative h-80 items-center justify-between border-0 text-light">
            <div className="absolute inset-0 scale-110 blur-sm">
                <Picture number={56} className="h-full" />
            </div>
            <div className="absolute inset-0 bg-overlay" />
            <div className="relative flex flex-col items-center gap-2">
                <span className={cn("rounded-full", MOVES.beat)}>
                    <Avatar size="xl" label="Leo Marsh">
                        <AvatarFallback colors={[AVATAR_COLORS.NO!]}>
                            Leo Marsh
                        </AvatarFallback>
                    </Avatar>
                </span>
                <p className="text-2xl font-semibold">Leo Marsh</p>
                <p>Incoming video call</p>
            </div>
            <div className="relative flex w-full flex-col items-center gap-4">
                <div className="flex w-full justify-around">
                    <div className="flex flex-col items-center gap-1 text-xs">
                        <span className="flex size-12 items-center justify-center rounded-full bg-danger text-danger-foreground">
                            <PhoneOffIcon className="size-6" />
                        </span>
                        Decline
                    </div>
                    <div className="flex flex-col items-center gap-1 text-xs">
                        <span className="flex size-12 items-center justify-center rounded-full bg-success text-success-foreground">
                            <VideoIcon className={cn("size-6", MOVES.sway)} />
                        </span>
                        Accept
                    </div>
                </div>
                <p className="flex items-center gap-1.5 font-medium">
                    <MessageCircleIcon className="size-4" />
                    Reply with a message
                    <ChevronRightIcon className="size-4" />
                </p>
            </div>
        </Tile>
    ),
    videoCallWindow: () => (
        <Tile className="relative h-80 gap-2">
            <p className="text-xs text-muted-foreground">Saved just now</p>
            <p className="text-lg leading-6 font-semibold">Weekend in Kyoto</p>
            <p>We land on Friday and stay by the river.</p>
            <p className="font-semibold">Saturday</p>
            <p>
                Temple walk early, then the market
                <span className={cn("ms-0.5 font-semibold", MOVES.blink)}>
                    |
                </span>
            </p>
            <div className="absolute right-3 bottom-3 w-36 space-y-2 rounded-xl border bg-dark p-2 text-light shadow-lg">
                <div className="flex flex-col items-center gap-1 pt-1">
                    <Avatar size="lg" label="Sam">
                        <AvatarFallback>Sam</AvatarFallback>
                    </Avatar>
                    <p className="flex items-center gap-2 text-xs font-semibold">
                        Sam <SoundBars className="h-4" />
                    </p>
                </div>
                <div className="flex justify-center gap-2">
                    <Button size="icon-sm" variant="muted" aria-label="Mute">
                        <MicOffIcon />
                    </Button>
                    <Button
                        size="icon-sm"
                        variant="danger"
                        aria-label="Hang up"
                    >
                        <PhoneOffIcon />
                    </Button>
                </div>
            </div>
        </Tile>
    ),
};
