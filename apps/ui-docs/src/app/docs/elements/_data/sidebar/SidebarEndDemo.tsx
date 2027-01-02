"use client";

import { type JSX, useState } from "react";
import {
    CheckIcon,
    EllipsisIcon,
    MessageSquareIcon,
    PanelRightIcon,
    PinIcon,
    PinOffIcon,
    Trash2Icon,
} from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarInset,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar";

const designer = { name: "Theme Designer", image: IMAGES.USER[0] };
const writer = { name: "Docs Writer", image: IMAGES.USER[1] };
const reviewer = { name: "Code Reviewer", image: IMAGES.USER[3] };

const allThreads = [
    {
        name: "Dark mode colors",
        pinned: true,
        messages: [
            {
                from: designer,
                text: "The lines are hard to see on a dark page. I made them a little lighter.",
            },
            {
                from: reviewer,
                text: "Much better. The table is easy to read now.",
            },
            {
                from: designer,
                text: "Then I will use the same color for cards.",
            },
        ],
    },
    {
        name: "Release notes",
        pinned: false,
        messages: [
            {
                from: writer,
                text: "The notes for v1.0.0 are ready. Can someone read them?",
            },
            {
                from: reviewer,
                text: "They are clear. Please add a picture of the new Sidebar.",
            },
            { from: writer, text: "Good idea, I will add it at the top." },
        ],
    },
    {
        name: "Dialog review",
        pinned: false,
        messages: [
            {
                from: reviewer,
                text: "Where does the focus go when the dialog closes?",
            },
            {
                from: designer,
                text: "Back to the button that opened it, so the keyboard user keeps their place.",
            },
            { from: writer, text: "I will say that in the docs." },
        ],
    },
    {
        name: "Shorter commands",
        pinned: false,
        messages: [
            { from: writer, text: "New users look for the add command first." },
            {
                from: designer,
                text: "Then it should be the first one on the page.",
            },
            { from: writer, text: "Done. The others follow below it." },
        ],
    },
];

type ThreadType = (typeof allThreads)[number];

function ThreadsSidebar({
    threads,
    current,
    onSelect,
    onPin,
    onRemove,
}: {
    threads: Array<ThreadType>;
    current: string | undefined;
    onSelect: (name: string) => void;
    onPin: (name: string) => void;
    onRemove: (name: string) => void;
}): JSX.Element {
    const { isMobile, setOpen } = useSidebar();
    const groups = [
        { label: "Pinned", items: threads.filter(({ pinned }) => pinned) },
        { label: "Threads", items: threads.filter(({ pinned }) => !pinned) },
    ].filter(({ items }) => items.length > 0);

    return (
        <Sidebar label="Threads" side="end">
            <SidebarContent>
                {groups.map(({ label, items }) => (
                    <SidebarGroup key={label} label={label}>
                        <SidebarMenu>
                            {items.map(({ name, pinned }) => (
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
                                        <MessageSquareIcon aria-hidden="true" />
                                        <span>{name}</span>
                                    </SidebarMenuButton>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            asChild
                                            variant="ghost"
                                            size="icon-xs"
                                        >
                                            <SidebarMenuAction
                                                aria-label={`More about ${name}`}
                                            >
                                                <EllipsisIcon aria-hidden="true" />
                                            </SidebarMenuAction>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-40">
                                            <DropdownMenuItem
                                                onSelect={() => onPin(name)}
                                            >
                                                {pinned ? (
                                                    <PinOffIcon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <PinIcon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                {pinned ? "Unpin" : "Pin"}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                tone="danger"
                                                onSelect={() => onRemove(name)}
                                            >
                                                <Trash2Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Remove
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>
        </Sidebar>
    );
}

export function SidebarEndDemo(): JSX.Element {
    const [threads, setThreads] = useState(allThreads);
    const [picked, setPicked] = useState("Dark mode colors");
    const thread = threads.find(({ name }) => name === picked) ?? threads[0];

    return (
        <div className="h-88 w-full overflow-hidden rounded-xl border">
            <SidebarProvider shortcut="" width="14rem">
                <SidebarInset>
                    <header className="sticky top-0 z-1 flex items-center gap-2 border-b bg-background p-3 ps-4">
                        <span className="flex-1 truncate text-sm font-medium">
                            {thread?.name ?? "All done"}
                        </span>
                        <SidebarTrigger aria-label="Toggle threads">
                            <PanelRightIcon
                                className="size-4 rtl:-scale-x-100"
                                aria-hidden="true"
                            />
                        </SidebarTrigger>
                    </header>
                    {thread ? (
                        <ul className="space-y-4 p-4 tablet:p-6">
                            {thread.messages.map(({ from, text }) => (
                                <li key={text} className="flex gap-2 text-sm">
                                    <Avatar
                                        size="sm"
                                        label={from.name}
                                        aria-hidden="true"
                                    >
                                        <AvatarImage src={from.image} alt="" />
                                        <AvatarFallback>
                                            {from.name}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0">
                                        <p className="font-medium">
                                            {from.name}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-sm text-muted-foreground">
                            <CheckIcon className="size-6" aria-hidden="true" />
                            No threads are left.
                        </div>
                    )}
                </SidebarInset>
                <ThreadsSidebar
                    threads={threads}
                    current={thread?.name}
                    onSelect={setPicked}
                    onPin={(name) =>
                        setThreads((all) =>
                            all.map((entry) =>
                                entry.name === name
                                    ? { ...entry, pinned: !entry.pinned }
                                    : entry,
                            ),
                        )
                    }
                    onRemove={(name) =>
                        setThreads((all) =>
                            all.filter((entry) => entry.name !== name),
                        )
                    }
                />
            </SidebarProvider>
        </div>
    );
}
