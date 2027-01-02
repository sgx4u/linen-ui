"use client";

import type { JSX } from "react";

import { LineChart } from "@/components/ui/chart";

const labels = [
    "Apr 1",
    "Apr 4",
    "Apr 7",
    "Apr 10",
    "Apr 13",
    "Apr 16",
    "Apr 19",
    "Apr 22",
    "Apr 25",
    "Apr 28",
];

const series = [
    { name: "First build", values: [48, 46, 52, 51, 44, 42, 43, 37, 35, 34] },
    { name: "With a cache", values: [21, 22, 19, 24, 20, 16, 17, 13, 12, 11] },
];

export function ChartLineDemo(): JSX.Element {
    return (
        <LineChart
            label="Build time of a project"
            labels={labels}
            series={series}
            formatValue={(value) => `${value}s`}
            showDots
            height={280}
        />
    );
}
