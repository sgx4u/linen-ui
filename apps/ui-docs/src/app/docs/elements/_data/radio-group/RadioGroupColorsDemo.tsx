"use client";

import { type JSX, useState } from "react";
import { CheckIcon } from "lucide-react";

import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";

// The `!` keeps the color when a card is hovered or chosen.
const COLORS = [
    {
        value: "primary",
        name: "Neutral",
        color: "bg-primary! text-primary-foreground",
    },
    {
        value: "secondary",
        name: "Violet",
        color: "bg-secondary! text-secondary-foreground",
    },
    {
        value: "success",
        name: "Green",
        color: "bg-success! text-success-foreground",
    },
    { value: "warn", name: "Orange", color: "bg-warn! text-warn-foreground" },
    {
        value: "danger",
        name: "Red",
        color: "bg-danger! text-danger-foreground",
    },
] as const;

type ColorType = (typeof COLORS)[number]["value"];

export function RadioGroupColorsDemo(): JSX.Element {
    const [color, setColor] = useState<ColorType>("secondary");

    return (
        <div className="flex flex-wrap items-end justify-center gap-6">
            <div>
                <RadioGroup
                    label="Button color"
                    variant="card"
                    orientation="horizontal"
                    value={color}
                    onValueChange={(next) => setColor(next as ColorType)}
                >
                    {COLORS.map(({ value, name, color: background }) => (
                        <RadioGroupCard
                            key={value}
                            value={value}
                            title={name}
                            className={cn(
                                "size-9 min-h-0 min-w-0 rounded-full border-0 p-0 transition-opacity not-has-checked:hover:opacity-80",
                                background,
                            )}
                        >
                            <span className="sr-only">{name}</span>
                            {color === value && (
                                <CheckIcon
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            )}
                        </RadioGroupCard>
                    ))}
                </RadioGroup>
            </div>
            <Button variant={color}>Get started</Button>
        </div>
    );
}
