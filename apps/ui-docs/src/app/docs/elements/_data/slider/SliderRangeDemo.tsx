"use client";

import { type JSX, useState } from "react";
import {
    LaptopIcon,
    MonitorIcon,
    SmartphoneIcon,
    TabletIcon,
} from "lucide-react";

import { cn } from "linen-ui";

import { Slider, type SliderValueType } from "@/components/ui/slider";

const screens = [
    { name: "Phone", width: 390, icon: SmartphoneIcon },
    { name: "Tablet", width: 768, icon: TabletIcon },
    { name: "Laptop", width: 1280, icon: LaptopIcon },
    { name: "Desktop", width: 1600, icon: MonitorIcon },
];

const start: SliderValueType = [700, 1400];

export function SliderRangeDemo(): JSX.Element {
    const [range, setRange] = useState<SliderValueType>(start);
    const [from, to] = range as [number, number];

    return (
        <div className="w-full max-w-md space-y-6">
            <div className="space-y-1.5">
                <div className="flex justify-between gap-4 text-sm">
                    <span className="font-medium">Show the sidebar</span>
                    <span className="text-muted-foreground tabular-nums">
                        {from} to {to}px
                    </span>
                </div>
                <Slider
                    label="Show the sidebar"
                    labelHidden
                    min={300}
                    max={1800}
                    step={10}
                    value={range}
                    defaultValue={start}
                    resetOnDoubleClick
                    onValueChange={setRange}
                    valueText={(value) => `${value} pixels`}
                    thumbLabels={["from", "to"]}
                />
            </div>
            <ul className="grid grid-cols-4 gap-4">
                {screens.map(({ name, width, icon: Icon }) => {
                    const shown = width >= from && width <= to;
                    return (
                        <li
                            key={name}
                            className={cn(
                                "flex flex-col items-center rounded-xl border py-3 text-xs transition-colors",
                                shown
                                    ? "border-primary bg-muted-accent font-medium"
                                    : "text-muted-foreground",
                            )}
                        >
                            <Icon
                                className="mb-1.5 size-5"
                                aria-hidden="true"
                            />
                            {name}
                            <span className="font-normal text-muted-foreground">
                                {shown ? "Shown" : "Hidden"}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
