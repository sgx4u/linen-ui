"use client";

import { type JSX, useState } from "react";

import { Chart } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const kinds = [
    { value: "bar", name: "Bar" },
    { value: "line", name: "Line" },
    { value: "area", name: "Area" },
    { value: "radar", name: "Radar" },
] as const;

/** One row for each day: its name, then a number for each column. */
const rows = [
    ["Mon", "12", "7"],
    ["Tue", "18", "9"],
    ["Wed", "15", "14"],
    ["Thu", "22", "11"],
    ["Fri", "19", "16"],
];

export function ChartTableDemo(): JSX.Element {
    const [kind, setKind] = useState<(typeof kinds)[number]["value"]>("bar");

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <ToggleGroup
                label="Kind of chart"
                size="sm"
                value={[kind]}
                onValueChange={([value]) => {
                    const next = kinds.find((item) => item.value === value);
                    if (next) setKind(next.value);
                }}
            >
                {kinds.map(({ value, name }) => (
                    <ToggleGroupItem key={value} value={value}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            <Chart
                label="Pages built this week"
                kind={kind}
                columns={["Day", "Docs", "App"]}
                rows={rows.flat()}
            />
        </div>
    );
}
