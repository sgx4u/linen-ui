"use client";

import { type JSX, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export function TextareaSizesDemo(): JSX.Element {
    const [size, setSize] = useState<(typeof sizes)[number]>("md");

    return (
        <div className="flex w-full max-w-md flex-col items-center gap-6">
            <div className="flex justify-center">
                <ToggleGroup
                    label="Size of the field"
                    value={[size]}
                    onValueChange={([next]) => {
                        const found = sizes.find((value) => value === next);
                        if (found) setSize(found);
                    }}
                >
                    {sizes.map((value) => (
                        <ToggleGroupItem key={value} value={value} size="md">
                            {value}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <div className="min-h-28 w-full mobile:min-h-22">
                <Textarea
                    aria-label="Release notes"
                    defaultValue="The theme is now in one file, so a new color is one change."
                    size={size}
                />
            </div>
        </div>
    );
}
