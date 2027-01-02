import type { JSX } from "react";

import { RadarChart } from "@/components/ui/chart";

const labels = [
    "Accessibility",
    "Speed",
    "Search",
    "Content",
    "Mobile",
    "Security",
];

const series = [
    { name: "After", values: [96, 92, 88, 78, 94, 85] },
    { name: "Before", values: [64, 58, 70, 72, 49, 76] },
];

export function ChartRadarDemo(): JSX.Element {
    return (
        <RadarChart
            label="Page score before and after a redesign"
            labels={labels}
            series={series}
            showDots
            height={320}
        />
    );
}
