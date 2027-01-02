"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    ArrowRightIcon,
    BlocksIcon,
    BookOpenIcon,
    BugIcon,
    ChevronsUpDownIcon,
    HeartHandshakeIcon,
    LightbulbIcon,
    MapIcon,
    PaletteIcon,
    PlusIcon,
    RocketIcon,
} from "lucide-react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupAction,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar";

const pages = [
    {
        name: "Components",
        group: "Library",
        icon: BlocksIcon,
        image: { file: "26.webp", alt: "Lilac petals" },
        text: "Every part you can add to your app. Each one is a file you own and can change.",
        href: "/docs/components",
        parts: [
            { name: "Button", text: "Starts an action" },
            { name: "Dialog", text: "Asks before it goes on" },
            { name: "Select", text: "Picks one from a list" },
            { name: "Table", text: "Shows rows of data" },
        ],
    },
    {
        name: "Themes",
        group: "Library",
        icon: PaletteIcon,
        image: { file: "15.webp", alt: "A long dark leaf with drops of water" },
        text: "One file holds the look of the whole library. Change it once and every component follows.",
        href: "/docs/styling",
        parts: [
            { name: "Colors", text: "For light and dark mode" },
            { name: "Corners", text: "From square to round" },
            { name: "Fonts", text: "For text and for code" },
            { name: "Motion", text: "How fast things move" },
        ],
    },
    {
        name: "Releases",
        group: "Library",
        icon: RocketIcon,
        badge: "New",
        image: {
            file: "124.webp",
            alt: "A curved stem of small white flowers",
        },
        text: "Version 1.0.0 adds components for larger apps, and parts to talk with an agent.",
        href: "/docs/releases",
        parts: [
            { name: "Sidebar", text: "The menu of an app" },
            { name: "Prompt Input", text: "Writes to an agent" },
            { name: "Questionnaire", text: "One question at a time" },
            { name: "Selection Area", text: "Picks many by dragging" },
        ],
    },
    {
        name: "Guides",
        group: "Project",
        icon: BookOpenIcon,
        image: {
            file: "59.webp",
            alt: "Long blades of grass with drops of rain",
        },
        text: "Start here. The guides take you from an empty project to your first page.",
        href: "/docs/installation",
        parts: [
            { name: "Installation", text: "Set up your project" },
            { name: "Commands", text: "Add and update files" },
            { name: "Configuration", text: "Folders and options" },
            { name: "Styling", text: "Make it look like yours" },
        ],
    },
    {
        name: "Roadmap",
        group: "Project",
        icon: MapIcon,
        image: { file: "98.webp", alt: "A long table set with glasses" },
        text: "What comes next, and what we think about for later. Your ideas are welcome.",
        href: "/docs/roadmap",
        parts: [
            { name: "Now", text: "What we work on" },
            { name: "Next", text: "What follows after it" },
            { name: "Later", text: "What we think about" },
            { name: "Ideas", text: "What people ask for" },
        ],
    },
    {
        name: "Contributing",
        group: "Project",
        icon: HeartHandshakeIcon,
        image: { file: "91.webp", alt: "A fountain pen beside a red flower" },
        text: "Help with the code, the docs or the tests. A small fix is a good first step.",
        href: "/docs/contributing",
        parts: [
            { name: "Code", text: "Fix or add a component" },
            { name: "Docs", text: "Make a page clearer" },
            { name: "Tests", text: "Catch a bug early" },
            { name: "Reviews", text: "Read the work of others" },
        ],
    },
];

const people = [
    { name: "Theme Designer", image: IMAGES.USER[0] },
    { name: "Docs Writer", image: IMAGES.USER[1] },
    { name: "Page Builder", image: IMAGES.USER[2] },
];

type PersonType = (typeof people)[number];

function PersonAvatar({ person }: { person: PersonType }): JSX.Element {
    return (
        <Avatar size="sm" label={person.name} aria-hidden="true">
            <AvatarImage src={person.image} alt="" />
            <AvatarFallback>{person.name}</AvatarFallback>
        </Avatar>
    );
}

function AppSidebar({
    current,
    onSelect,
}: {
    current: string;
    onSelect: (name: string) => void;
}): JSX.Element {
    const { isMobile, setOpen } = useSidebar();
    const [person, setPerson] = useState(people[0]!);

    return (
        <Sidebar label="Library">
            <SidebarHeader className="flex-row items-center gap-2 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <BlocksIcon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                        Linen UI
                    </span>
                    <span className="block text-xs text-muted-foreground">
                        v1.0.0
                    </span>
                </span>
            </SidebarHeader>
            <SidebarContent>
                {["Library", "Project"].map((group) => (
                    <SidebarGroup key={group} label={group}>
                        {group === "Project" && (
                            <SidebarGroupAction
                                asChild
                                aria-label="Suggest an idea"
                            >
                                <a
                                    href={
                                        URLS.PACKAGE_URLS
                                            .GITHUB_ISSUES_FEATURE_REQUEST
                                    }
                                >
                                    <PlusIcon aria-hidden="true" />
                                </a>
                            </SidebarGroupAction>
                        )}
                        <SidebarMenu>
                            {pages
                                .filter((page) => page.group === group)
                                .map(({ name, icon: Icon, badge }) => (
                                    <SidebarMenuItem key={name}>
                                        <SidebarMenuButton
                                            active={name === current}
                                            aria-current={
                                                name === current
                                                    ? "page"
                                                    : undefined
                                            }
                                            onClick={() => {
                                                onSelect(name);
                                                if (isMobile) setOpen(false);
                                            }}
                                        >
                                            <Icon aria-hidden="true" />
                                            <span>{name}</span>
                                        </SidebarMenuButton>
                                        {badge && (
                                            <SidebarMenuBadge>
                                                {badge}
                                            </SidebarMenuBadge>
                                        )}
                                    </SidebarMenuItem>
                                ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
                <SidebarGroup label="Help" className="mt-auto">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                href={
                                    URLS.PACKAGE_URLS.GITHUB_ISSUES_BUG_REPORT
                                }
                            >
                                <BugIcon aria-hidden="true" />
                                <span>Report a bug</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                href={
                                    URLS.PACKAGE_URLS
                                        .GITHUB_ISSUES_FEATURE_REQUEST
                                }
                            >
                                <LightbulbIcon aria-hidden="true" />
                                <span>Ask for a change</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="border-t">
                <DropdownMenu>
                    <DropdownMenuTrigger
                        asChild
                        variant="ghost"
                        className="justify-start px-2"
                    >
                        <SidebarMenuButton className="h-12">
                            <PersonAvatar person={person} />
                            <span className="flex-1">{person.name}</span>
                            <ChevronsUpDownIcon aria-hidden="true" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-52">
                        {people.map((entry) => (
                            <DropdownMenuItem
                                key={entry.name}
                                onSelect={() => setPerson(entry)}
                            >
                                <PersonAvatar person={entry} />
                                {entry.name}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarFooter>
        </Sidebar>
    );
}

export function SidebarDefaultDemo(): JSX.Element {
    const [current, setCurrent] = useState("Components");
    const page = pages.find(({ name }) => name === current)!;

    return (
        <div className="h-150 w-full overflow-hidden rounded-xl border">
            <SidebarProvider width="14rem">
                <AppSidebar current={current} onSelect={setCurrent} />
                <SidebarInset>
                    <header className="sticky top-0 z-1 flex items-center gap-2 border-b bg-background p-3">
                        <SidebarTrigger />
                        <span className="flex-1 truncate text-sm font-medium">
                            {page.name}
                        </span>
                        <Button asChild size="sm" variant="outline">
                            <Link href={page.href}>
                                Open
                                <ArrowRightIcon aria-hidden="true" />
                            </Link>
                        </Button>
                    </header>
                    <div className="@container space-y-3 p-4 tablet:p-6">
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/${page.image.file}`}
                            alt={page.image.alt}
                            className="h-44 w-full rounded-xl object-cover tablet:h-56"
                        />
                        <div>
                            <h3 className="text-lg leading-6 font-semibold">
                                {page.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {page.text}
                            </p>
                        </div>
                        <ul className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
                            {page.parts.map(({ name, text }) => (
                                <li
                                    key={name}
                                    className="rounded-xl border p-3 text-sm"
                                >
                                    <p className="font-semibold">{name}</p>
                                    <p className="text-muted-foreground">
                                        {text}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
