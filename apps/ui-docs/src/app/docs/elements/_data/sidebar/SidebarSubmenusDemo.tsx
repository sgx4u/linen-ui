"use client";

import { type JSX, useState } from "react";
import Link from "next/link";
import {
    ArrowRightIcon,
    BlocksIcon,
    BookOpenIcon,
    HeartHandshakeIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";

const sections = [
    {
        name: "Guides",
        icon: BookOpenIcon,
        pages: [
            {
                name: "Installation",
                href: "/docs/installation",
                text: "Set up a project, then add your first component.",
                topics: ["Before you start", "Run the command", "First use"],
            },
            {
                name: "Commands",
                href: "/docs/commands",
                text: "Add, update and compare the files you own.",
                topics: ["Add a component", "Update it", "See what changed"],
            },
            {
                name: "Styling",
                href: "/docs/styling",
                text: "Give the library your own look, in light and dark mode.",
                topics: ["Colors", "Corners", "Dark mode"],
            },
        ],
    },
    {
        name: "Parts",
        icon: BlocksIcon,
        pages: [
            {
                name: "Button",
                href: "/docs/elements/button",
                text: "Starts an action, with words, an icon or both.",
                topics: ["Variants", "Sizes", "As a link"],
            },
            {
                name: "Dialog",
                href: "/docs/elements/dialog",
                text: "Asks something before the page goes on.",
                topics: ["Open and close", "Focus", "Long content"],
            },
            {
                name: "Select",
                href: "/docs/elements/select",
                text: "Picks one or many from a list.",
                topics: ["Groups", "Many choices", "Keyboard"],
            },
        ],
    },
    {
        name: "Project",
        icon: HeartHandshakeIcon,
        pages: [
            {
                name: "Releases",
                href: "/docs/releases",
                text: "What each version brings, newest first.",
                topics: ["Added", "Changed", "Fixed"],
            },
            {
                name: "Roadmap",
                href: "/docs/roadmap",
                text: "What comes next, and what may come later.",
                topics: ["Now", "Next", "Later"],
            },
        ],
    },
];

export function SidebarSubmenusDemo(): JSX.Element {
    const [current, setCurrent] = useState("Installation");
    const section = sections.find(({ pages }) =>
        pages.some(({ name }) => name === current),
    )!;
    const page = section.pages.find(({ name }) => name === current)!;

    return (
        <div className="h-105 w-full overflow-hidden rounded-xl border">
            <SidebarProvider
                shortcut=""
                breakpoint={0}
                width="clamp(9.5rem, 42vw, 14rem)"
            >
                <Sidebar label="Docs">
                    <SidebarContent>
                        <SidebarGroup label="Docs">
                            <SidebarMenu>
                                {sections.map(
                                    ({ name, icon: Icon, pages }, index) => (
                                        <SidebarMenuItem key={name}>
                                            <Collapsible
                                                defaultOpen={index < 2}
                                            >
                                                <SidebarMenuButton asChild>
                                                    <CollapsibleTrigger className="min-h-8 font-normal">
                                                        <span className="flex items-center gap-2">
                                                            <Icon
                                                                className="size-4"
                                                                aria-hidden="true"
                                                            />
                                                            {name}
                                                        </span>
                                                    </CollapsibleTrigger>
                                                </SidebarMenuButton>
                                                <CollapsibleContent className="p-0">
                                                    <SidebarMenuSub>
                                                        {pages.map((entry) => (
                                                            <SidebarMenuSubItem
                                                                key={entry.name}
                                                            >
                                                                <SidebarMenuSubButton
                                                                    active={
                                                                        entry.name ===
                                                                        current
                                                                    }
                                                                    aria-current={
                                                                        entry.name ===
                                                                        current
                                                                            ? "page"
                                                                            : undefined
                                                                    }
                                                                    onClick={() =>
                                                                        setCurrent(
                                                                            entry.name,
                                                                        )
                                                                    }
                                                                >
                                                                    <span>
                                                                        {
                                                                            entry.name
                                                                        }
                                                                    </span>
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </Collapsible>
                                        </SidebarMenuItem>
                                    ),
                                )}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                </Sidebar>
                <SidebarInset>
                    <header className="sticky top-0 z-1 flex items-center gap-2 border-b bg-background p-3">
                        <SidebarTrigger />
                        <span className="truncate text-sm text-muted-foreground">
                            {section.name}
                        </span>
                    </header>
                    <div className="space-y-3 p-3 text-sm tablet:p-6">
                        <div>
                            <h3 className="text-lg leading-6 font-semibold">
                                {page.name}
                            </h3>
                            <p className="text-muted-foreground">{page.text}</p>
                        </div>
                        <ol className="divide-y divide-border border-y">
                            {page.topics.map((topic, index) => (
                                <li key={topic} className="flex gap-2 py-3">
                                    <span className="text-muted-foreground tabular-nums">
                                        {index + 1}
                                    </span>
                                    {topic}
                                </li>
                            ))}
                        </ol>
                        <Button asChild size="sm" variant="outline">
                            <Link href={page.href}>
                                Read it
                                <ArrowRightIcon aria-hidden="true" />
                            </Link>
                        </Button>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
