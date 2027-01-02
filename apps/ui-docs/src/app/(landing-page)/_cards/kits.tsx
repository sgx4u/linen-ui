import {
    ArrowUpIcon,
    CalendarIcon,
    CheckIcon,
    ChevronsUpDownIcon,
    EyeIcon,
    LightbulbIcon,
    LockIcon,
    LogOutIcon,
    MoonIcon,
    PauseIcon,
    PlusIcon,
    SearchIcon,
    SettingsIcon,
    SlidersHorizontalIcon,
    SmilePlusIcon,
    ThermometerIcon,
    UserIcon,
    UsersIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkline } from "@/components/ui/chart";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import {
    Message,
    MessageAvatar,
    MessageBody,
    MessageContent,
    MessageName,
} from "@/components/ui/message";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tab, TabList, Tabs } from "@/components/ui/tabs";

import { cn } from "linen-ui";

import { SoundBars, Steps } from "../_components/Motion";
import { Picture, PictureSizes, Pile, Split, Tile } from "../_components/Tile";

const TEAM = [
    { name: "Docs Writer", look: "bg-tone-3-accent text-tone-3-dark" },
    { name: "Theme Designer", look: "bg-tone-9-accent text-tone-9-dark" },
    { name: "Page Builder", look: "bg-tone-7-accent text-tone-7-dark" },
];

const MENU = [
    { name: "Profile", icon: UserIcon, keys: "shift+p" },
    { name: "Team", icon: UsersIcon, keys: "shift+t" },
    { name: "Settings", icon: SettingsIcon, keys: "mod+," },
];

const MILESTONES = [
    { name: "Color tokens", date: "Mar 4", done: true },
    { name: "Form parts", date: "Mar 18", done: true },
    { name: "Dark theme", date: "Apr 2", done: false },
];

const FILTERS = ["Forms", "Overlay", "New"];

/** The initials of the people of the team, overlapping. */
function Team({ size = "sm" }: { size?: "sm" | "md" }) {
    return (
        <span className="flex">
            {TEAM.map(({ name, look }) => (
                <Avatar
                    key={name}
                    size={size}
                    label={name}
                    className="-mr-2 border-2 border-card"
                >
                    <AvatarFallback className={look}>{name}</AvatarFallback>
                </Avatar>
            ))}
        </span>
    );
}

/** Cards about kits. */
export const cards = {
    siteOverview: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <div className="flex flex-col gap-4">
                    <Split ratio="3:2">
                        <Tile className="justify-between p-3">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Docs visits
                                </p>
                                <p className="text-2xl font-semibold">8,204</p>
                            </div>
                            <Sparkline
                                kind="area"
                                label="Visits rise over two weeks"
                                values={[3, 5, 4, 6, 5, 8, 7, 9, 8, 12]}
                                color="var(--tone-10)"
                                showLast
                                className="h-16 w-full"
                            />
                            <Badge
                                variant="success-light"
                                className="self-start"
                            >
                                <ArrowUpIcon /> This week
                            </Badge>
                        </Tile>
                        <Pile>
                            <Tile
                                look="secondary"
                                className="items-center justify-center p-3"
                            >
                                <Button
                                    size="icon"
                                    variant="secondary-light"
                                    aria-label="New page"
                                >
                                    <PlusIcon />
                                </Button>
                                <p className="text-xs font-semibold">
                                    New page
                                </p>
                            </Tile>
                            <Tile className="items-center justify-center gap-2 p-3">
                                <Switch
                                    size="lg"
                                    aria-label="Live preview"
                                    checked={step === 0}
                                />
                                <p className="text-xs font-semibold">
                                    Live preview
                                </p>
                            </Tile>
                        </Pile>
                    </Split>
                    <Tile className="flex-row items-center justify-between p-3">
                        <Team size="md" />
                        <Button variant="outline" size="sm">
                            <UsersIcon /> Invite
                        </Button>
                    </Tile>
                </div>
            )}
        </Steps>
    ),
    accountMenu: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <div className="flex flex-col gap-2">
                    <Tile className="flex-row items-center gap-2 p-2">
                        <Avatar size="sm" label="Theme Designer">
                            <PictureSizes number={133}>
                                <AvatarImage
                                    src="/assets/images/nature/133.webp"
                                    alt=""
                                />
                            </PictureSizes>
                            <AvatarFallback>Theme Designer</AvatarFallback>
                        </Avatar>
                        <p className="grow font-semibold">Theme Designer</p>
                        <ChevronsUpDownIcon className="size-4 text-muted-foreground" />
                    </Tile>
                    <Tile className="gap-1 p-1.5">
                        {MENU.map(({ name, icon: Icon, keys }, index) => (
                            <div
                                key={name}
                                className={cn(
                                    "flex items-center gap-3 rounded-md px-2 py-1.5 transition-colors",
                                    step === index && "bg-muted-accent",
                                )}
                            >
                                <Icon className="size-4" />
                                <span className="grow">{name}</span>
                                <KeyboardShortcut keys={keys} size="sm" />
                            </div>
                        ))}
                        <span className="my-0.5 border-t" />
                        <div className="flex items-center gap-3 px-2 py-1.5">
                            <MoonIcon className="size-4" />
                            <span className="grow">Dark mode</span>
                            <Switch size="sm" aria-label="Dark mode" checked />
                        </div>
                        <span className="my-0.5 border-t" />
                        <div className="flex items-center gap-3 px-2 py-1.5 text-danger-dark">
                            <LogOutIcon className="size-4" />
                            Sign out
                        </div>
                    </Tile>
                </div>
            )}
        </Steps>
    ),
    releasePlan: () => (
        <Tile className="gap-0 p-0">
            <div className="flex flex-col gap-3 bg-secondary p-4 text-secondary-foreground dark:bg-muted-accent dark:text-foreground">
                <div className="flex items-center justify-between">
                    <p className="text-lg leading-6 font-semibold">
                        Release 2.4
                    </p>
                    <Badge variant="secondary-light">On track</Badge>
                </div>
                <div className="flex items-end justify-between">
                    <p className="text-5xl leading-12 font-semibold">68%</p>
                    <Team />
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary-dark dark:bg-muted">
                    <Steps count={2} every={3}>
                        {(step) => (
                            <div
                                className="h-full origin-left rounded-full bg-secondary-foreground transition-transform duration-1000 dark:bg-secondary"
                                style={{ scale: step ? "0.74 1" : "0.68 1" }}
                            />
                        )}
                    </Steps>
                </div>
            </div>
            <div className="flex flex-col gap-3 p-4">
                {MILESTONES.map(({ name, date, done }) => (
                    <div key={name} className="flex items-center gap-3">
                        <span
                            className={cn(
                                "grid size-6 place-items-center rounded-full border",
                                done
                                    ? "border-success bg-success-accent text-success-dark"
                                    : "border-dashed border-muted-foreground",
                            )}
                        >
                            {done && <CheckIcon className="size-4" />}
                        </span>
                        <span className="grow font-medium">{name}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <CalendarIcon className="size-3" />
                            {date}
                        </span>
                    </div>
                ))}
            </div>
        </Tile>
    ),
    quickReply: () => (
        <Steps count={2} every={3}>
            {(step) => (
                <Tile>
                    <Message align="start">
                        <MessageAvatar>
                            <Avatar size="sm" label="Docs Writer">
                                <AvatarFallback className={TEAM[0]!.look}>
                                    Docs Writer
                                </AvatarFallback>
                            </Avatar>
                        </MessageAvatar>
                        <MessageBody>
                            <MessageName>Docs Writer</MessageName>
                            <MessageContent variant="tinted">
                                Can the dialog close with Escape too?
                            </MessageContent>
                        </MessageBody>
                    </Message>
                    <div className="flex gap-1 pl-12">
                        <Badge
                            variant={
                                step ? "secondary-light" : "secondary-outline"
                            }
                            size="lg"
                        >
                            <EyeIcon /> {step + 1}
                        </Badge>
                        <Badge variant="success-light" size="lg">
                            <CheckIcon /> 3
                        </Badge>
                        <Badge variant="outline" size="lg">
                            <SmilePlusIcon />
                        </Badge>
                    </div>
                    <InputGroup>
                        <InputGroupInput
                            aria-label="Reply"
                            placeholder="Reply"
                            readOnly
                        />
                        <InputGroupAddon place="end">
                            <Button size="icon-sm" aria-label="Send">
                                <ArrowUpIcon />
                            </Button>
                        </InputGroupAddon>
                    </InputGroup>
                </Tile>
            )}
        </Steps>
    ),
    smartHome: () => (
        <div className="space-y-4">
            <Split ratio="3:2">
                <Tile className="relative h-48 justify-end p-3">
                    <Picture number={96} className="absolute inset-0 h-full" />
                    <div className="absolute inset-0 bg-linear-to-t from-dark to-transparent" />
                    <div className="relative text-light">
                        <p className="flex items-center gap-1 text-2xl font-semibold">
                            <ThermometerIcon className="size-5" /> 21°
                        </p>
                        <p className="text-xs">Living room</p>
                    </div>
                </Tile>
                <Pile>
                    <Tile className="gap-1 border-0 bg-tone-6-accent p-3 text-tone-6-dark dark:border dark:bg-card dark:text-foreground">
                        <LightbulbIcon className="size-6 dark:text-tone-6-dark" />
                        <p className="font-semibold">Lights 70%</p>
                        <Slider
                            label="Brightness"
                            labelHidden
                            defaultValue={70}
                        />
                    </Tile>
                    <Tile className="gap-1 border-0 bg-tone-4-accent p-3 text-tone-4-dark dark:border dark:bg-card dark:text-foreground">
                        <LockIcon className="size-6 dark:text-tone-4-dark" />
                        <p>
                            <span className="block font-semibold">
                                Front door
                            </span>
                            <span className="text-xs">Locked</span>
                        </p>
                    </Tile>
                </Pile>
            </Split>
            <Tile look="primary" className="flex-row items-center p-3">
                <Picture number={104} className="size-12 rounded-lg" />
                <p className="flex-1">
                    <span className="block font-semibold">Slow strings</span>
                    <span className="text-xs">Kitchen speaker</span>
                </p>
                <SoundBars />
                <span className="grid size-8 place-items-center rounded-full bg-primary-foreground text-primary dark:bg-primary dark:text-primary-foreground">
                    <PauseIcon className="size-4 fill-current" />
                </span>
            </Tile>
        </div>
    ),
    creatorProfile: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-0 p-0">
                    <Picture number={56} className="h-24" />
                    <div className="flex flex-col gap-3 px-4 pb-4">
                        <div className="relative -mt-6 flex items-end justify-between">
                            <Avatar
                                size="lg"
                                label="Page Builder"
                                className="border-4 border-card"
                            >
                                <PictureSizes number={47}>
                                    <AvatarImage
                                        src="/assets/images/nature/47.webp"
                                        alt=""
                                    />
                                </PictureSizes>
                                <AvatarFallback>Page Builder</AvatarFallback>
                            </Avatar>
                            <Button size="sm">Follow</Button>
                        </div>
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                Page Builder
                            </p>
                            <p className="text-muted-foreground">
                                Layouts and dark themes
                            </p>
                        </div>
                        <div className="grid grid-cols-3 rounded-lg border py-2 text-center">
                            {[
                                ["24", "Pages"],
                                ["7", "Themes"],
                                ["118", "Edits"],
                            ].map(([value, name]) => (
                                <div key={name}>
                                    <p className="text-2xl font-semibold">
                                        {value}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {name}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <Tabs
                            value={["pages", "themes", "activity"][step]!}
                            variant="underline"
                        >
                            <TabList label="Profile" className="w-full *:grow">
                                <Tab value="pages">Pages</Tab>
                                <Tab value="themes">Themes</Tab>
                                <Tab value="activity">Activity</Tab>
                            </TabList>
                        </Tabs>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
    filteredSearch: () => (
        <Steps count={3} every={2}>
            {(step) => (
                <Tile className="gap-2 p-3">
                    <InputGroup>
                        <InputGroupAddon>
                            <SearchIcon className="size-4" />
                        </InputGroupAddon>
                        <InputGroupInput
                            aria-label="Search"
                            value="gal"
                            readOnly
                        />
                        <InputGroupAddon place="end">
                            <SlidersHorizontalIcon className="size-4" />
                        </InputGroupAddon>
                    </InputGroup>
                    <div className="flex gap-1">
                        {FILTERS.map((name, index) => (
                            <Badge
                                key={name}
                                size="lg"
                                radius="full"
                                variant={step === index ? "primary" : "outline"}
                            >
                                {name}
                            </Badge>
                        ))}
                    </div>
                    <div className="overflow-hidden rounded-lg border">
                        <Picture number={130} className="h-20" />
                        <div className="flex items-center justify-between p-2">
                            <div>
                                <p className="font-semibold">Gallery</p>
                                <p className="text-xs text-muted-foreground">
                                    Pictures in a grid
                                </p>
                            </div>
                            <Button size="sm" variant="secondary-light">
                                Open
                            </Button>
                        </div>
                    </div>
                </Tile>
            )}
        </Steps>
    ),
};
