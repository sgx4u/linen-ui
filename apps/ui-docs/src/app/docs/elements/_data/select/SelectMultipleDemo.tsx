"use client";

import { type JSX, useState } from "react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const COMPONENTS = ["Button", "Card", "Dialog", "Input", "Select", "Tabs"];

export function SelectMultipleDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>(["Button", "Card"]);

    return (
        <Select
            multiple
            placeholder="Select components"
            value={chosen}
            onValueChange={setChosen}
        >
            <SelectTrigger aria-label="Components to add" className="w-60">
                {/* From three on, it shows how many instead of the names. */}
                <SelectValue>
                    {chosen.length > 2
                        ? `${chosen.length} components`
                        : undefined}
                </SelectValue>
            </SelectTrigger>
            <SelectContent>
                {COMPONENTS.map((name) => (
                    <SelectItem key={name} value={name}>
                        {name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
