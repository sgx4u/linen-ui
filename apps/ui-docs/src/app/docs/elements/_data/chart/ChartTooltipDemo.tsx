"use client";

import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const series = [
    { name: "Lint", values: [24, 26, 22, 25, 21] },
    { name: "Types", values: [48, 52, 47, 45, 44] },
    { name: "Tests", values: [96, 104, 88, 112, 84] },
];

/** Gives a number of seconds as minutes and seconds, such as `1m 36s`. */
function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);

    return minutes === 0 ? `${seconds}s` : `${minutes}m ${seconds % 60}s`;
}

export function ChartTooltipDemo(): JSX.Element {
    return (
        <BarChart
            label="Time of each check this week"
            labels={labels}
            series={series}
            formatValue={formatTime}
            height={280}
        />
    );
}
