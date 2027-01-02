"use client";

import { useState, type JSX } from "react";

import {
    EmojiPicker,
    EmojiPickerList,
    EmojiPickerSearch,
} from "@/components/ui/emoji-picker";

export function EmojiPickerCompactDemo(): JSX.Element {
    const [icon, setIcon] = useState("📘");

    return (
        <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-medium">
                <span className="me-1.5 text-2xl">{icon}</span>
                Styling guide
            </p>
            <EmojiPicker
                columns={6}
                className="h-64 w-64 rounded-xl border p-2"
                onSelect={setIcon}
            >
                <EmojiPickerSearch />
                <EmojiPickerList />
            </EmojiPicker>
        </div>
    );
}
