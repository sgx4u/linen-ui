"use client";

import { useState, type JSX } from "react";

import {
    EmojiPicker,
    EmojiPickerList,
    EmojiPickerPreview,
    EmojiPickerSearch,
    type EmojiPickerSkinToneType,
} from "@/components/ui/emoji-picker";

export function EmojiPickerSkinToneDemo(): JSX.Element {
    const [skinTone, setSkinTone] = useState<EmojiPickerSkinToneType>("medium");

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <EmojiPicker
                className="rounded-xl border p-2"
                skinTone={skinTone}
                onSkinToneChange={setSkinTone}
            >
                <EmojiPickerSearch />
                <EmojiPickerList />
                <EmojiPickerPreview />
            </EmojiPicker>
            <p className="text-sm text-muted-foreground">
                Skin tone: {skinTone}
            </p>
        </div>
    );
}
