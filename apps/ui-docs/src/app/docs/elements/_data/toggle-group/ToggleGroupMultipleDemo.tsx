"use client";

import {
    BoldIcon,
    ItalicIcon,
    StrikethroughIcon,
    UnderlineIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "linen-ui";

const FORMATS = [
    { value: "Bold", icon: BoldIcon },
    { value: "Italic", icon: ItalicIcon },
    { value: "Underline", icon: UnderlineIcon },
    { value: "Strikethrough", icon: StrikethroughIcon },
];

export function ToggleGroupMultipleDemo(): JSX.Element {
    const [formats, setFormats] = useState<readonly string[]>([
        "Bold",
        "Underline",
    ]);

    return (
        <div className="mx-auto grid w-full max-w-md justify-items-center gap-3">
            <ToggleGroup
                multiple
                label="Text formatting"
                value={formats}
                onValueChange={setFormats}
            >
                {FORMATS.map(({ value, icon: FormatIcon }) => (
                    <ToggleGroupItem
                        key={value}
                        value={value}
                        aria-label={value}
                    >
                        <FormatIcon aria-hidden="true" className="size-4" />
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <p
                className={cn(
                    "text-center text-lg text-balance",
                    formats.includes("Bold") && "font-bold",
                    formats.includes("Italic") && "italic",
                )}
                // Both lines can be on at once, which two classes cannot do.
                style={{
                    textDecorationLine:
                        [
                            formats.includes("Underline") && "underline",
                            formats.includes("Strikethrough") && "line-through",
                        ]
                            .filter(Boolean)
                            .join(" ") || "none",
                }}
            >
                Good words make a page easy to use.
            </p>
        </div>
    );
}
