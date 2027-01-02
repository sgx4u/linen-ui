"use client";

import { type JSX, useState } from "react";
import {
    BoldIcon,
    HighlighterIcon,
    ItalicIcon,
    UnderlineIcon,
} from "lucide-react";
import { cn } from "linen-ui";

import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { Toggle } from "@/components/ui/toggle";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const STYLES = [
    { name: "Bold", keys: "mod+b", look: "font-bold", Icon: BoldIcon },
    { name: "Italic", keys: "mod+i", look: "italic", Icon: ItalicIcon },
    {
        name: "Underline",
        keys: "mod+u",
        look: "underline",
        Icon: UnderlineIcon,
    },
    {
        name: "Highlight",
        keys: "mod+shift+h",
        look: "bg-muted-light",
        Icon: HighlighterIcon,
    },
];

export function KeyboardShortcutTooltipDemo(): JSX.Element {
    const [active, setActive] = useState(["Bold"]);

    return (
        <div className="w-full max-w-lg rounded-xl border">
            <div
                role="group"
                aria-label="Text style"
                className="flex gap-1 border-b p-2"
            >
                {STYLES.map(({ name, keys, Icon }) => (
                    <Tooltip key={name}>
                        <TooltipTrigger>
                            <Toggle
                                size="sm"
                                aria-label={name}
                                pressed={active.includes(name)}
                                onPressedChange={(pressed) =>
                                    setActive((previous) =>
                                        pressed
                                            ? [...previous, name]
                                            : previous.filter(
                                                  (item) => item !== name,
                                              ),
                                    )
                                }
                            >
                                <Icon className="size-4" aria-hidden="true" />
                                {/* This one listens, and the tooltip shows it. */}
                                <KeyboardShortcut keys={keys} hidden />
                            </Toggle>
                        </TooltipTrigger>
                        <TooltipContent className="items-center gap-2 open:flex">
                            {name}
                            <KeyboardShortcut
                                keys={keys}
                                className="text-current opacity-70"
                            />
                        </TooltipContent>
                    </Tooltip>
                ))}
            </div>
            <p className="p-6 text-sm">
                Every component is{" "}
                <span
                    className={cn(
                        "rounded-md box-decoration-clone px-0.5",
                        STYLES.filter(({ name }) => active.includes(name)).map(
                            ({ look }) => look,
                        ),
                    )}
                >
                    yours to change
                </span>
                , because its code is copied into your project.
            </p>
        </div>
    );
}
