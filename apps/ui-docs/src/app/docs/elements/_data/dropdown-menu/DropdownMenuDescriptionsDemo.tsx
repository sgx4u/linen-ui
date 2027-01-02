"use client";

import { type JSX, useState } from "react";
import {
    FileTextIcon,
    ImageIcon,
    LayoutTemplateIcon,
    PlusIcon,
    TagIcon,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const KINDS = [
    { icon: FileTextIcon, name: "Guide", about: "Explain one topic in steps" },
    {
        icon: LayoutTemplateIcon,
        name: "Element page",
        about: "Show a component and its examples",
    },
    { icon: TagIcon, name: "Release note", about: "Tell what is new" },
    { icon: ImageIcon, name: "Gallery", about: "Collect pictures in a grid" },
];

const START = [
    { id: 2, name: "Dark mode in five steps", kind: KINDS[0]! },
    { id: 1, name: "Button", kind: KINDS[1]! },
    { id: 0, name: "Version 1.0.0", kind: KINDS[2]! },
];

export function DropdownMenuDescriptionsDemo(): JSX.Element {
    const [pages, setPages] = useState(START);

    return (
        <div className="w-full max-w-md rounded-xl border">
            <div className="flex items-center justify-between gap-2 border-b p-3">
                <p className="text-sm font-semibold">Pages</p>
                <DropdownMenu>
                    <DropdownMenuTrigger size="sm">
                        <PlusIcon aria-hidden="true" />
                        New page
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80">
                        <DropdownMenuLabel>Start with</DropdownMenuLabel>
                        {KINDS.map((kind) => (
                            <DropdownMenuItem
                                key={kind.name}
                                className="h-auto gap-2"
                                onSelect={() =>
                                    setPages([
                                        {
                                            id: pages.length,
                                            name: `New ${kind.name.toLowerCase()}`,
                                            kind,
                                        },
                                        ...pages,
                                    ])
                                }
                            >
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius-md)/2)] bg-muted-accent">
                                    <kind.icon
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </span>
                                <span>
                                    <span className="block font-medium">
                                        {kind.name}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {kind.about}
                                    </span>
                                </span>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <ul className="h-40 overflow-y-auto p-1">
                {pages.map(({ id, name, kind }) => (
                    <li
                        key={id}
                        className="flex min-h-8 items-center gap-2 px-2 py-1 text-sm"
                    >
                        <kind.icon
                            aria-hidden="true"
                            className="size-4 text-muted-foreground"
                        />
                        <span className="flex-1">{name}</span>
                        <span className="text-xs text-muted-foreground">
                            {id < START.length ? kind.name : "Draft"}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
