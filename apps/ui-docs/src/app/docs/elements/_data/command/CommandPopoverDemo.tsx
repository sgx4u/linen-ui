"use client";

import { type JSX, useState } from "react";
import { CheckIcon, TagIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Badge } from "@/components/ui/badge";
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

const LABELS = [
    { name: "Accessibility", dot: "bg-tone-2" },
    { name: "Bug", dot: "bg-danger" },
    { name: "Dark mode", dot: "bg-muted-dark" },
    { name: "Documentation", dot: "bg-success" },
    { name: "Good first issue", dot: "bg-tone-10" },
    { name: "New element", dot: "bg-warn" },
    { name: "Theme", dot: "bg-tone-8" },
];

export function CommandPopoverDemo(): JSX.Element {
    const [chosen, setChosen] = useState(["Documentation", "Theme"]);

    return (
        <div className="flex flex-col items-center gap-3">
            <Popover>
                <PopoverTrigger>
                    <TagIcon aria-hidden="true" />
                    Labels
                </PopoverTrigger>
                <PopoverContent aria-label="Labels" className="w-64 p-0">
                    <Command
                        onSelect={({ value }) => {
                            setChosen(
                                chosen.includes(value)
                                    ? chosen.filter((name) => name !== value)
                                    : [...chosen, value],
                            );
                        }}
                    >
                        <CommandInput
                            aria-label="Find a label"
                            placeholder="Find a label..."
                        />
                        <CommandList aria-label="Labels">
                            <CommandEmpty>No such label.</CommandEmpty>
                            {LABELS.map(({ name, dot }) => (
                                <CommandItem key={name} value={name}>
                                    <span
                                        className={cn(
                                            "size-2.5 rounded-full",
                                            dot,
                                        )}
                                    />
                                    {name}
                                    {chosen.includes(name) && (
                                        <CheckIcon
                                            aria-label="Chosen"
                                            className="ms-auto"
                                        />
                                    )}
                                </CommandItem>
                            ))}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            <div className="flex min-h-6 flex-wrap justify-center gap-2">
                {LABELS.filter(({ name }) => chosen.includes(name)).map(
                    ({ name, dot }) => (
                        <Badge key={name} variant="outline">
                            <span className={cn("size-2 rounded-full", dot)} />
                            {name}
                        </Badge>
                    ),
                )}
            </div>
        </div>
    );
}
