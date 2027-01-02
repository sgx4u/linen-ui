"use client";

import { useRef, useState, type JSX } from "react";
import { SmilePlusIcon } from "lucide-react";

import {
    EmojiPicker,
    EmojiPickerList,
    EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Toggle } from "@/components/ui/toggle";

/** How many others gave each reaction. */
const OTHERS: Readonly<Record<string, number>> = { "👍": 1, "👀": 1 };

export function EmojiPickerReactionsDemo(): JSX.Element {
    const trigger = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [own, setOwn] = useState<readonly string[]>(["👍"]);
    const shown = [...new Set([...Object.keys(OTHERS), ...own])];

    /** Adds your reaction, or takes it back. */
    function react(emoji: string, isOn: boolean): void {
        const others = own.filter((one) => one !== emoji);
        setOwn(isOn ? [...others, emoji] : others);
        // One that nobody else gave leaves the page, and focus with it.
        if (!isOn && !(emoji in OTHERS)) trigger.current?.focus();
    }

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <p className="text-sm">The new dark theme is on the site.</p>
            <div className="flex flex-wrap items-center gap-2">
                {shown.map((emoji) => (
                    <Toggle
                        key={emoji}
                        variant="outline"
                        size="sm"
                        className="rounded-full text-base"
                        pressed={own.includes(emoji)}
                        onPressedChange={(isOn) => react(emoji, isOn)}
                    >
                        {emoji}
                        <span className="text-xs tabular-nums">
                            {(OTHERS[emoji] ?? 0) +
                                (own.includes(emoji) ? 1 : 0)}
                        </span>
                    </Toggle>
                ))}
                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger
                        ref={trigger}
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Add reaction"
                    >
                        <SmilePlusIcon aria-hidden="true" />
                    </PopoverTrigger>
                    <PopoverContent
                        aria-label="Emoji"
                        align="start"
                        className="p-2"
                    >
                        <EmojiPicker
                            onSelect={(emoji) => {
                                react(emoji, true);
                                setOpen(false);
                            }}
                        >
                            <EmojiPickerSearch />
                            <EmojiPickerList />
                        </EmojiPicker>
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    );
}
