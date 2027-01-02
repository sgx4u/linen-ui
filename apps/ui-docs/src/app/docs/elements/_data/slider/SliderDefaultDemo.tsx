"use client";

import { type JSX, useState } from "react";
import {
    ContrastIcon,
    DropletIcon,
    PaletteIcon,
    RotateCcwIcon,
    SunIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const controls = [
    { name: "Brightness", icon: SunIcon, start: 100, max: 200, unit: "%" },
    { name: "Contrast", icon: ContrastIcon, start: 100, max: 200, unit: "%" },
    { name: "Color", icon: PaletteIcon, start: 100, max: 200, unit: "%" },
    { name: "Blur", icon: DropletIcon, start: 0, max: 12, unit: "px" },
];

const starts = controls.map(({ start }) => start);

export function SliderDefaultDemo(): JSX.Element {
    const [values, setValues] = useState(starts);
    const [brightness, contrast, color, blur] = values;

    return (
        <div className="grid w-full max-w-3xl items-center gap-6 tablet:grid-cols-2">
            <div className="overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/77.webp`}
                    alt="A glass shape that floats above a lake"
                    className="h-52 w-full object-cover tablet:h-80"
                    style={{
                        filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${color}%) blur(${blur}px)`,
                    }}
                />
            </div>
            <div className="space-y-4">
                {controls.map(
                    ({ name, icon: Icon, start, max, unit }, index) => (
                        <div key={name} className="space-y-1.5">
                            <div
                                aria-hidden="true"
                                className="flex items-center gap-1.5 text-sm"
                            >
                                <Icon className="size-4 text-muted-foreground" />
                                <span className="flex-1 font-medium">
                                    {name}
                                </span>
                                <span className="text-muted-foreground tabular-nums">
                                    {values[index]}
                                    {unit}
                                </span>
                            </div>
                            <Slider
                                label={name}
                                labelHidden
                                max={max}
                                value={values[index]}
                                defaultValue={start}
                                resetOnDoubleClick
                                valueText={(value) => `${value}${unit}`}
                                onValueChange={(value) =>
                                    setValues(
                                        values.with(index, value as number),
                                    )
                                }
                            />
                        </div>
                    ),
                )}
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setValues(starts)}
                >
                    <RotateCcwIcon aria-hidden="true" />
                    Reset
                </Button>
            </div>
        </div>
    );
}
