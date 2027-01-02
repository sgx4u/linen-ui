"use client";

import { useRef, useState, type JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerPreview,
    EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import { Toggle } from "@/components/ui/toggle";

export function EmojiPickerDefaultDemo(): JSX.Element {
    const reactions = useRef<HTMLDivElement>(null);
    const [picked, setPicked] = useState<readonly string[]>(["🎉", "🚀"]);

    const remove = (emoji: string): void => {
        // The button goes with its emoji, so focus moves to another one.
        const buttons = reactions.current?.querySelectorAll("button");
        const at = picked.indexOf(emoji);
        (buttons?.[at + 1] ?? buttons?.[at - 1] ?? reactions.current)?.focus();
        setPicked(picked.filter((one) => one !== emoji));
    };

    return (
        <div className="flex w-full flex-wrap items-start justify-center gap-6">
            <div className="flex w-full max-w-72 flex-col gap-3">
                <div className="flex gap-1.5">
                    <AvatarModule
                        name="Docs Writer"
                        aria-hidden="true"
                        className="shrink-0"
                    />
                    <div className="min-w-0 text-sm">
                        <p className="font-medium">Docs Writer</p>
                        <p className="text-muted-foreground">
                            The new Styling page is ready to read.
                        </p>
                    </div>
                </div>
                <div
                    ref={reactions}
                    className="ms-11.5 flex flex-wrap gap-2"
                    aria-label="Reactions"
                    role="group"
                    tabIndex={-1}
                >
                    {picked.map((emoji) => (
                        <Toggle
                            key={emoji}
                            variant="outline"
                            size="sm"
                            className="rounded-full text-base"
                            aria-label={`Remove ${emoji}`}
                            pressed
                            onPressedChange={() => remove(emoji)}
                        >
                            {emoji}
                        </Toggle>
                    ))}
                </div>
            </div>

            <EmojiPicker
                className="rounded-xl border p-2"
                onSelect={(emoji) =>
                    setPicked([...picked.filter((one) => one !== emoji), emoji])
                }
            >
                <EmojiPickerSearch />
                <EmojiPickerGroups />
                <EmojiPickerList />
                <EmojiPickerPreview />
            </EmojiPicker>
        </div>
    );
}
