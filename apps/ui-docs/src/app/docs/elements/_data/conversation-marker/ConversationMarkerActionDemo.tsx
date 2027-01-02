"use client";

import { type JSX, useState } from "react";
import { ArchiveIcon, PaletteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    ConversationMarker,
    ConversationMarkerContent,
    ConversationMarkerIcon,
} from "@/components/ui/conversation-marker";

export function ConversationMarkerActionDemo(): JSX.Element {
    const [theme, setTheme] = useState("Slate");
    const [isShort, setIsShort] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <ConversationMarker
                variant="row"
                className="[--button-corner:calc(var(--radius-md)/2)]"
            >
                <ConversationMarkerIcon>
                    <PaletteIcon />
                </ConversationMarkerIcon>
                <ConversationMarkerContent className="flex-1">
                    Theme changed to {theme}
                </ConversationMarkerContent>
                <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                        setTheme(theme === "Slate" ? "Zinc" : "Slate");
                    }}
                >
                    {theme === "Slate" ? "Undo" : "Redo"}
                </Button>
            </ConversationMarker>
            <ConversationMarker
                variant="row"
                className="[--button-corner:calc(var(--radius-md)/2)]"
            >
                <ConversationMarkerIcon>
                    <ArchiveIcon />
                </ConversationMarkerIcon>
                <ConversationMarkerContent className="flex-1">
                    {isShort
                        ? "Older messages are now a short summary"
                        : "This chat is getting long"}
                </ConversationMarkerContent>
                {!isShort && (
                    <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setIsShort(true)}
                    >
                        Shorten it
                    </Button>
                )}
            </ConversationMarker>
        </div>
    );
}
