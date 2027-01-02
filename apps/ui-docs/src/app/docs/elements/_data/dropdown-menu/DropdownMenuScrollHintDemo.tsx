"use client";

import { type JSX, useRef } from "react";
import { ChevronDownIcon } from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollAreaHints } from "@/components/ui/scroll-area";

const ELEMENTS = [
    "Accordion",
    "Avatar",
    "Badge",
    "Button",
    "Calendar",
    "Card",
    "Carousel",
    "Chart",
    "Checkbox",
    "Color Picker",
    "Command",
    "Data Table",
    "Dialog",
    "Drawer",
    "Field",
    "Gallery",
    "Input",
    "Popover",
    "Select",
    "Switch",
];

export function DropdownMenuScrollHintDemo(): JSX.Element {
    const list = useRef<HTMLDivElement>(null);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger variant="outline">
                Go to a component
                <ChevronDownIcon aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 p-0">
                <div className="relative">
                    <DropdownMenuGroup
                        ref={list}
                        aria-label="Components"
                        tabIndex={-1}
                        className="max-h-80 overflow-y-auto p-1"
                    >
                        {ELEMENTS.map((element) => (
                            <DropdownMenuItem
                                key={element}
                                href={`/docs/elements/${element.toLowerCase().replace(" ", "-")}`}
                            >
                                {element}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                    <ScrollAreaHints region={list} orientation="vertical" />
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
