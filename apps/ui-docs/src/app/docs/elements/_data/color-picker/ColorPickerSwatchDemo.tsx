"use client";

import { type JSX, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    ColorPicker,
    ColorPickerContent,
    ColorPickerFields,
    ColorPickerTrigger,
    ColorSwatch,
} from "@/components/ui/color-picker";
import { Text } from "@/components/ui/text";

const COLORS = [
    { name: "Primary", use: "Buttons and links", color: "#4f46e5" },
    { name: "Success", use: "Saved and finished", color: "#16a34a" },
    { name: "Warning", use: "Needs a second look", color: "#f59e0b" },
    { name: "Danger", use: "Errors and deleting", color: "#dc2626" },
];

export function ColorPickerSwatchDemo(): JSX.Element {
    const [changed, setChanged] = useState<Record<string, string>>({});

    return (
        <ul className="w-full max-w-md divide-y rounded-xl border">
            {COLORS.map(({ name, use, color }) => {
                const value = changed[name] ?? color;

                return (
                    <li key={name} className="flex items-center gap-2 p-3">
                        <ColorPicker
                            aria-label={`${name} color`}
                            value={value}
                            onValueChange={(next) => {
                                setChanged({ ...changed, [name]: next });
                            }}
                        >
                            <ColorPickerTrigger
                                icon={null}
                                className="size-9 min-w-0 shrink-0 p-1"
                            >
                                <ColorSwatch
                                    color={value}
                                    className="size-6.5 rounded-[calc(var(--radius-md)/2)]"
                                />
                            </ColorPickerTrigger>
                            <ColorPickerContent aria-label={`${name} color`}>
                                <ColorPickerFields />
                            </ColorPickerContent>
                        </ColorPicker>
                        <div className="min-w-0 flex-1">
                            <Text variant="small" className="font-medium">
                                {name}
                            </Text>
                            <Text
                                variant="small"
                                className="text-muted-foreground"
                            >
                                {use}
                            </Text>
                        </div>
                        <code className="font-mono text-sm">{value}</code>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Reset ${name}`}
                            focusableWhenDisabled
                            disabled={value === color}
                            onClick={() => {
                                setChanged({ ...changed, [name]: color });
                            }}
                        >
                            <RotateCcwIcon />
                        </Button>
                    </li>
                );
            })}
        </ul>
    );
}
