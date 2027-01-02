"use client";

import { type JSX, useState } from "react";
import {
    AppWindowIcon,
    BellIcon,
    CalendarIcon,
    ChartColumnIcon,
    CommandIcon,
    CreditCardIcon,
    ImagesIcon,
    MousePointerClickIcon,
    PanelLeftIcon,
    TextCursorInputIcon,
} from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const COMPONENTS = [
    { name: "Button", use: "Starts an action", icon: MousePointerClickIcon },
    { name: "Calendar", use: "Picks a day or a range", icon: CalendarIcon },
    { name: "Card", use: "Holds related content", icon: CreditCardIcon },
    { name: "Chart", use: "Draws data", icon: ChartColumnIcon },
    { name: "Command", use: "Finds and runs actions", icon: CommandIcon },
    { name: "Dialog", use: "Asks before going on", icon: AppWindowIcon },
    { name: "Gallery", use: "Shows many pictures", icon: ImagesIcon },
    { name: "Input", use: "Takes a line of text", icon: TextCursorInputIcon },
    { name: "Sidebar", use: "Lists the main pages", icon: PanelLeftIcon },
    { name: "Toast", use: "Shows a short message", icon: BellIcon },
];

export function SelectDefaultDemo(): JSX.Element {
    const [value, setValue] = useState("Button");
    const ChosenIcon =
        COMPONENTS.find(({ name }) => name === value)?.icon ??
        MousePointerClickIcon;

    return (
        <Select value={value} onValueChange={setValue}>
            <SelectTrigger aria-label="Component" className="w-64">
                <ChosenIcon className="size-4 shrink-0" aria-hidden="true" />
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {COMPONENTS.map(({ name, use, icon: Icon }) => (
                    <SelectItem key={name} value={name} textValue={name}>
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        <span>
                            <span className="block">{name}</span>
                            <span className="block text-xs text-muted-foreground">
                                {use}
                            </span>
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
