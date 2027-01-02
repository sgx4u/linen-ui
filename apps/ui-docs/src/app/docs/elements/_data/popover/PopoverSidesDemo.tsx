import type { JSX } from "react";
import { ComponentIcon, TerminalIcon } from "lucide-react";

import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";

const COMPONENTS = [
    {
        side: "top",
        align: "center",
        label: "Top",
        name: "Button",
        detail: "Actions and links",
        command: "add button",
    },
    {
        side: "top",
        align: "start",
        label: "Top Start",
        name: "Card",
        detail: "A box for one topic",
        command: "add card",
    },
    {
        side: "top",
        align: "end",
        label: "Top End",
        name: "Dialog",
        detail: "A window on the page",
        command: "add dialog",
    },
    {
        side: "right",
        align: "center",
        label: "Right",
        name: "Tabs",
        detail: "Views in one place",
        command: "add tabs",
    },
    {
        side: "right",
        align: "start",
        label: "Right Start",
        name: "Table",
        detail: "Rows and columns",
        command: "add table",
    },
    {
        side: "right",
        align: "end",
        label: "Right End",
        name: "Select",
        detail: "One pick from a list",
        command: "add select",
    },
    {
        side: "bottom",
        align: "center",
        label: "Bottom",
        name: "Switch",
        detail: "On or off at a press",
        command: "add switch",
    },
    {
        side: "bottom",
        align: "start",
        label: "Bottom Start",
        name: "Slider",
        detail: "A value on a track",
        command: "add slider",
    },
    {
        side: "bottom",
        align: "end",
        label: "Bottom End",
        name: "Calendar",
        detail: "Pick a day",
        command: "add calendar",
    },
    {
        side: "left",
        align: "center",
        label: "Left",
        name: "Toast",
        detail: "A short notice",
        command: "add toast",
    },
    {
        side: "left",
        align: "start",
        label: "Left Start",
        name: "Tooltip",
        detail: "A hint on hover",
        command: "add tooltip",
    },
    {
        side: "left",
        align: "end",
        label: "Left End",
        name: "Popover",
        detail: "A panel by its trigger",
        command: "add popover",
    },
] as const;

export function PopoverSidesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-3 gap-2">
            {COMPONENTS.map(({ side, align, label, name, detail, command }) => (
                <Popover key={label}>
                    <PopoverTrigger
                        variant="outline"
                        className="px-1 max-mobile:text-xs mobile:px-4"
                    >
                        {label}
                    </PopoverTrigger>
                    <PopoverContent side={side} align={align}>
                        <div className="flex items-center gap-2">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-secondary to-secondary-dark text-secondary-foreground">
                                <ComponentIcon
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <PopoverTitle className="text-sm">
                                    {name}
                                </PopoverTitle>
                                <PopoverDescription>
                                    {detail}
                                </PopoverDescription>
                                <p className="mbs-1.5 flex items-center gap-1.5 text-xs font-medium">
                                    <TerminalIcon
                                        className="size-3 text-warn-dark"
                                        aria-hidden="true"
                                    />
                                    {command}
                                </p>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>
            ))}
        </div>
    );
}
