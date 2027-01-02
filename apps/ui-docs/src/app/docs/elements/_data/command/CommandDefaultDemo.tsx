"use client";

import type { JSX } from "react";
import { useRouter } from "next/navigation";
import {
    BlocksIcon,
    CalendarIcon,
    ChartPieIcon,
    MapIcon,
    PackageIcon,
    PaletteIcon,
    TagIcon,
    TerminalIcon,
} from "lucide-react";

import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

const GROUPS = [
    {
        label: "Pages",
        items: [
            {
                name: "Installation",
                Icon: PackageIcon,
                href: "/docs/installation",
                keywords: ["setup", "start"],
            },
            {
                name: "Styling",
                Icon: PaletteIcon,
                href: "/docs/styling",
                keywords: ["theme", "colors"],
            },
            {
                name: "Commands",
                Icon: TerminalIcon,
                href: "/docs/commands",
                keywords: ["cli", "add"],
            },
            {
                name: "Roadmap",
                Icon: MapIcon,
                href: "/docs/roadmap",
                keywords: ["plans"],
            },
            {
                name: "Releases",
                Icon: TagIcon,
                href: "/docs/releases",
                keywords: ["changelog", "version"],
            },
        ],
    },
    {
        label: "Elements",
        items: [
            {
                name: "Button",
                Icon: BlocksIcon,
                href: "/docs/elements/button",
                keywords: ["press"],
            },
            {
                name: "Calendar",
                Icon: CalendarIcon,
                href: "/docs/elements/calendar",
                keywords: ["date"],
            },
            {
                name: "Chart",
                Icon: ChartPieIcon,
                href: "/docs/elements/chart",
                keywords: ["graph"],
            },
        ],
    },
];

export function CommandDefaultDemo(): JSX.Element {
    const router = useRouter();

    return (
        <Command
            className="max-w-lg border shadow-md"
            onSelect={({ value }) => router.push(value)}
        >
            <CommandInput
                aria-label="Search the docs"
                placeholder="Search the docs..."
            />
            <CommandList aria-label="Pages and elements">
                <CommandEmpty>Nothing found. Try another word.</CommandEmpty>
                {GROUPS.map(({ label, items }, index) => [
                    index > 0 && <CommandSeparator key={`${label}-line`} />,
                    <CommandGroup key={label}>
                        <CommandGroupLabel>{label}</CommandGroupLabel>
                        {items.map(({ name, Icon, href, keywords }) => (
                            <CommandItem
                                key={href}
                                value={href}
                                keywords={keywords}
                            >
                                <Icon />
                                {name}
                            </CommandItem>
                        ))}
                    </CommandGroup>,
                ])}
            </CommandList>
            <div className="flex items-center gap-2 border-t p-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <KeyboardShortcut size="sm" keys="arrowup" />
                    <KeyboardShortcut size="sm" keys="arrowdown" />
                    Move
                </span>
                <span className="flex items-center gap-1.5">
                    <KeyboardShortcut size="sm" keys="enter" />
                    Open
                </span>
            </div>
        </Command>
    );
}
