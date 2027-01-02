"use client";

import { useState, type JSX } from "react";

import { Button } from "@/components/ui/button";
import { EmojiPickerModule } from "@/components/ui/emoji-picker-module";

export function EmojiPickerModuleDemo(): JSX.Element {
    const [icon, setIcon] = useState("📘");

    return (
        <div className="flex items-center gap-2">
            <EmojiPickerModule
                label="Icon of the page"
                name="icon"
                value={icon}
                onValueChange={setIcon}
            />
            <div className="text-sm">
                <p className="font-medium">Installation</p>
                <p className="text-muted-foreground">Pick an icon for it.</p>
            </div>
            <Button
                variant="ghost"
                size="sm"
                disabled={icon === ""}
                focusableWhenDisabled
                onClick={() => setIcon("")}
            >
                Remove icon
            </Button>
        </div>
    );
}
