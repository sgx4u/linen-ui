"use client";

import { type JSX, useState } from "react";

import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
    SignaturePadUndo,
} from "@/components/ui/signature-pad";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const SIZES = { sm: "Fine", md: "Medium", lg: "Bold" } as const;
const COLORS = {
    Text: "currentColor",
    Green: "var(--color-success)",
    Red: "var(--color-danger)",
};

const SAMPLE = "M80 130Q95 60 120 55Q150 50 130 100Q105 150 125 145Q150 135 175 95Q190 80 185 115Q182 150 215 120Q240 90 245 120Q250 145 290 110Q320 85 330 115Q340 140 385 105L430 90M110 165Q300 140 470 150";

export function SignaturePadPenDemo(): JSX.Element {
    const [size, setSize] = useState<keyof typeof SIZES>("md");
    const [color, setColor] = useState<keyof typeof COLORS>("Green");

    return (
        <SignaturePad
            label="Signature"
            penSize={size}
            penColor={COLORS[color]}
            defaultValue={SAMPLE}
            className="mx-auto max-w-xl"
        >
            <div className="flex flex-wrap justify-between gap-2">
                <ToggleGroup
                    label="Pen size"
                    size="sm"
                    variant="outline"
                    value={[size]}
                    onValueChange={([next]) => {
                        if (next) setSize(next as keyof typeof SIZES);
                    }}
                >
                    {Object.entries(SIZES).map(([value, name]) => (
                        <ToggleGroupItem key={value} value={value}>
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <ToggleGroup
                    label="Pen color"
                    size="sm"
                    variant="outline"
                    value={[color]}
                    onValueChange={([next]) => {
                        if (next) setColor(next as keyof typeof COLORS);
                    }}
                >
                    {Object.keys(COLORS).map((name) => (
                        <ToggleGroupItem key={name} value={name}>
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
            <SignaturePadArea />
            <div className="flex gap-2">
                <SignaturePadUndo />
                <SignaturePadClear />
            </div>
        </SignaturePad>
    );
}
