"use client";

import { type JSX, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { OverflowList } from "@/components/ui/overflow-list";
import { Slider } from "@/components/ui/slider";

const TOPICS = [
    "Installation",
    "Styling",
    "Dark mode",
    "Forms",
    "Tables",
    "Overlays",
    "Right to left",
    "Accessibility",
];

export function OverflowListResizeDemo(): JSX.Element {
    const [width, setWidth] = useState(70);

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <Slider
                label="Width of the box"
                min={20}
                max={100}
                value={width}
                onValueChange={(value) => {
                    setWidth(value as number);
                }}
                valueText={(value) => `${value}%`}
            />
            <div
                className="rounded-xl border p-3"
                style={{ width: `${width}%` }}
            >
                <OverflowList
                    items={TOPICS}
                    moreProps={{ size: "xs", className: "rounded-full" }}
                    renderItem={(topic) => <Badge>{topic}</Badge>}
                />
            </div>
        </div>
    );
}
