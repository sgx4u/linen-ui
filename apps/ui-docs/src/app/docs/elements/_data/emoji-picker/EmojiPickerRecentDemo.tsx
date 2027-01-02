"use client";

import { useState, type JSX } from "react";

import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerPreview,
} from "@/components/ui/emoji-picker";

export function EmojiPickerRecentDemo(): JSX.Element {
    // An app would keep this list, such as in localStorage.
    const [recent, setRecent] = useState<readonly string[]>(["🎉", "👍", "🚀"]);

    return (
        <EmojiPicker
            className="rounded-xl border p-2"
            recent={recent}
            onSelect={(emoji) =>
                setRecent(
                    [emoji, ...recent.filter((one) => one !== emoji)].slice(
                        0,
                        16,
                    ),
                )
            }
        >
            <EmojiPickerGroups />
            <EmojiPickerList />
            <EmojiPickerPreview />
        </EmojiPicker>
    );
}
