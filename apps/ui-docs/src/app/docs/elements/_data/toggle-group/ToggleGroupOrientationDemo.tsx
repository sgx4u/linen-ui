"use client";

import {
    AlignCenterHorizontalIcon,
    AlignCenterVerticalIcon,
    AlignEndHorizontalIcon,
    AlignEndVerticalIcon,
    AlignStartHorizontalIcon,
    AlignStartVerticalIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const ROWS = [
    { value: "Top", icon: AlignStartHorizontalIcon, place: "items-start" },
    { value: "Middle", icon: AlignCenterHorizontalIcon, place: "items-center" },
    { value: "Bottom", icon: AlignEndHorizontalIcon, place: "items-end" },
];

const COLUMNS = [
    { value: "Left", icon: AlignStartVerticalIcon, place: "justify-start" },
    { value: "Center", icon: AlignCenterVerticalIcon, place: "justify-center" },
    { value: "Right", icon: AlignEndVerticalIcon, place: "justify-end" },
];

export function ToggleGroupOrientationDemo(): JSX.Element {
    const [row, setRow] = useState("Bottom");
    const [column, setColumn] = useState("Left");

    return (
        <div className="mx-auto grid w-full max-w-md grid-cols-[auto_1fr] items-center gap-3">
            <ToggleGroup
                orientation="vertical"
                label="Up and down"
                value={[row]}
                onValueChange={([next]) => {
                    if (next !== undefined) setRow(next);
                }}
            >
                {ROWS.map(({ value, icon: PlaceIcon }) => (
                    <ToggleGroupItem
                        key={value}
                        value={value}
                        aria-label={value}
                    >
                        <PlaceIcon aria-hidden="true" className="size-4" />
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <div className="relative aspect-video overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/10.webp`}
                    alt="Forest in the fog"
                    className="size-full object-cover"
                />
                <div
                    className={cn(
                        "absolute inset-0 flex p-3",
                        ROWS.find(({ value }) => value === row)?.place,
                        COLUMNS.find(({ value }) => value === column)?.place,
                    )}
                >
                    <span className="rounded-full bg-light px-3 py-1 text-sm font-medium text-dark">
                        Forest
                    </span>
                </div>
            </div>
            <ToggleGroup
                label="Left and right"
                value={[column]}
                onValueChange={([next]) => {
                    if (next !== undefined) setColumn(next);
                }}
                className="col-start-2 justify-self-center"
            >
                {COLUMNS.map(({ value, icon: PlaceIcon }) => (
                    <ToggleGroupItem
                        key={value}
                        value={value}
                        aria-label={value}
                    >
                        <PlaceIcon aria-hidden="true" className="size-4" />
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
