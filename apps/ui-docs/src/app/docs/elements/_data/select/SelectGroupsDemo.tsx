import type { JSX } from "react";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    SelectTrigger,
} from "@/components/ui/select";

const GROUPS = [
    { title: "Forms", names: ["Checkbox", "Input", "Radio", "Switch"] },
    { title: "Menus", names: ["Command", "Dropdown Menu", "Menubar"] },
    { title: "Overlays", names: ["Dialog", "Popover", "Sheet", "Tooltip"] },
];

export function SelectGroupsDemo(): JSX.Element {
    return (
        <Select placeholder="Select a component">
            <SelectTrigger aria-label="Component" className="w-56" />
            <SelectContent>
                {GROUPS.map(({ title, names }) => (
                    <SelectGroup key={title}>
                        <SelectGroupLabel>{title}</SelectGroupLabel>
                        {names.map((name) => (
                            <SelectItem key={name} value={name}>
                                {name}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                ))}
            </SelectContent>
        </Select>
    );
}
