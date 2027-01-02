"use client";

import { type JSX, useState } from "react";
import { XIcon } from "lucide-react";
import { cn } from "linen-ui";

import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "@/components/ui/auto-complete";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const labels = [
    { name: "accessibility", color: "bg-success" },
    { name: "bug", color: "bg-danger" },
    { name: "docs", color: "bg-secondary" },
    { name: "new component", color: "bg-tone-1" },
    { name: "theme", color: "bg-warn" },
];

export function AutoCompleteLabelsDemo(): JSX.Element {
    const [text, setText] = useState("");
    const [chosen, setChosen] = useState<readonly string[]>(["docs"]);

    const add = (name: string): void => {
        const label = name.trim().toLowerCase();
        setText("");
        if (label !== "" && !chosen.includes(label)) {
            setChosen([...chosen, label]);
        }
    };

    return (
        // Enter takes an option, or sends the form with a label of your own.
        <form
            className="flex w-full max-w-sm flex-col gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                add(text);
            }}
        >
            <AutoComplete
                value={text}
                onValueChange={setText}
                onSelect={({ label }) => add(label)}
            >
                <AutoCompleteInput
                    label="Labels of the issue"
                    placeholder="Pick one, or type your own"
                />
                <AutoCompleteContent aria-label="Labels">
                    {labels
                        .filter(({ name }) => !chosen.includes(name))
                        .map(({ name, color }) => (
                            <AutoCompleteItem key={name} value={name}>
                                <span
                                    className={cn(
                                        "size-2.5 rounded-full",
                                        color,
                                    )}
                                />
                                {name}
                            </AutoCompleteItem>
                        ))}
                </AutoCompleteContent>
            </AutoComplete>

            <ul aria-label="Chosen labels" className="flex flex-wrap gap-2">
                {chosen.map((name) => (
                    <li key={name}>
                        <Badge
                            variant="muted-outline"
                            size="xl"
                            className="gap-1.5 pe-1.5"
                        >
                            <span
                                className={cn(
                                    "size-2.5 rounded-full",
                                    labels.find((label) => label.name === name)
                                        ?.color ?? "bg-muted-foreground",
                                )}
                            />
                            {name}
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                className="size-5 rounded-full"
                                aria-label={`Remove ${name}`}
                                onClick={() =>
                                    setChosen(
                                        chosen.filter((one) => one !== name),
                                    )
                                }
                            >
                                <XIcon className="size-3" aria-hidden="true" />
                            </Button>
                        </Badge>
                    </li>
                ))}
            </ul>
        </form>
    );
}
