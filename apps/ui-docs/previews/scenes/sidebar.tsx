import type { JSX } from "react";
import {
    BlocksIcon,
    BookOpenIcon,
    CalendarDaysIcon,
    ChevronUpIcon,
    ChevronsUpDownIcon,
    GripVerticalIcon,
    LayoutGridIcon,
    ListTodoIcon,
    MessageSquareIcon,
    SettingsIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
} from "@/components/ui/sidebar";

import { Cursor, Live, nature, Panel, Plane, Scene } from "../frame";

const PAGES = [
    { name: "Overview", icon: LayoutGridIcon },
    { name: "Messages", icon: MessageSquareIcon, count: 8 },
    { name: "Calendar", icon: CalendarDaysIcon },
];

const STATES = [
    { name: "In progress", mark: "rounded-full bg-tone-1" },
    { name: "In review", mark: "rounded-xs bg-tone-8", count: 12 },
    { name: "Done", mark: "rotate-45 rounded-xs bg-tone-5" },
];

const PROJECTS = [
    { name: "Docs website", text: "Guides and examples", picture: 90 },
    { name: "Component library", text: "Elements and modules", picture: 85 },
    { name: "Theme builder", text: "Colors and corners", picture: 21 },
    { name: "Release notes", text: "What is new", picture: 62 },
];

function Header({ isOpen }: { isOpen: boolean }): JSX.Element {
    return (
        <SidebarHeader className={cn("gap-3 pbs-4", !isOpen && "items-center")}>
            <div className="flex items-center gap-2 px-1">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <BlocksIcon className="size-4.5" />
                </span>
                {isOpen && (
                    <span className="text-base font-semibold">Linen UI</span>
                )}
            </div>
            <div
                className={cn(
                    "flex h-9 items-center justify-between rounded-lg bg-muted-accent px-3 text-xs font-medium",
                    !isOpen && "w-9 justify-center px-0",
                )}
            >
                {isOpen && "Task board"}
                <ChevronsUpDownIcon className="size-3.5 text-muted-foreground" />
            </div>
        </SidebarHeader>
    );
}

function Expanded(): JSX.Element {
    return (
        <SidebarProvider shortcut="" breakpoint={0} width="15rem">
            <Sidebar label="Open">
                <Header isOpen />
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarMenu className="gap-1">
                            {PAGES.map(({ name, icon: Icon, count }) => (
                                <SidebarMenuItem key={name}>
                                    <SidebarMenuButton>
                                        <Icon />
                                        <span>{name}</span>
                                        {count && (
                                            <Badge
                                                size="sm"
                                                variant="muted-light"
                                                className="ms-auto"
                                            >
                                                {count}
                                            </Badge>
                                        )}
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                    <SidebarGroup className="border-t pbs-3">
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton className="font-medium">
                                    <ListTodoIcon />
                                    <span>Tasks</span>
                                    <ChevronUpIcon className="ms-auto" />
                                </SidebarMenuButton>
                                <SidebarMenuSub className="mbs-1 gap-1">
                                    {STATES.map(({ name, mark, count }) => (
                                        <SidebarMenuSubItem key={name}>
                                            <SidebarMenuSubButton
                                                active={count !== undefined}
                                            >
                                                <span
                                                    className={cn(
                                                        "size-2 shrink-0",
                                                        mark,
                                                    )}
                                                />
                                                <span>{name}</span>
                                                {count && (
                                                    <span className="ms-auto text-xs">
                                                        {count}
                                                    </span>
                                                )}
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    ))}
                                </SidebarMenuSub>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
        </SidebarProvider>
    );
}

function Rail(): JSX.Element {
    const icons = [
        LayoutGridIcon,
        MessageSquareIcon,
        CalendarDaysIcon,
        ListTodoIcon,
        BookOpenIcon,
        SettingsIcon,
    ];

    return (
        <SidebarProvider shortcut="" breakpoint={0} defaultOpen={false}>
            <Sidebar label="Closed" collapsible="icon">
                <Header isOpen={false} />
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarMenu className="gap-2">
                            {icons.map((Icon, index) => (
                                <SidebarMenuItem key={index}>
                                    <SidebarMenuButton active={index === 4}>
                                        <Icon />
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
        </SidebarProvider>
    );
}

export const live = { expanded: Expanded, rail: Rail };

export default function SidebarScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={10} pattern="dots">
            <Plane x={300} y={400} scale={1.75}>
                <Panel className="overflow-hidden p-0">
                    <Live name="expanded" width={240} height={440} />
                </Panel>
            </Plane>
            <Plane x={640} y={400} scale={1.75}>
                <Panel className="overflow-hidden p-0">
                    <Live name="rail" width={48} height={440} />
                </Panel>
            </Plane>
            <Plane x={945} y={410} width={240} scale={1.7}>
                <Panel className="space-y-1 p-2">
                    {PROJECTS.map(({ name, text, picture }, index) => (
                        <div
                            key={name}
                            className={cn(
                                "flex items-center gap-2 rounded-lg p-2",
                                index === 2 && "bg-muted-accent",
                            )}
                        >
                            <GripVerticalIcon className="size-3.5 text-muted-dark" />
                            <Avatar label={name}>
                                <AvatarImage src={nature(picture)} alt="" />
                                <AvatarFallback>{name}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm leading-tight font-medium">
                                {name}
                                <span className="block text-xs font-normal text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                        </div>
                    ))}
                </Panel>
            </Plane>
            <Cursor x={655} y={490} />
        </Scene>
    );
}
