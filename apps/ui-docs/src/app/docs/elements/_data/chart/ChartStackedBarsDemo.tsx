import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const labels = ["Forms", "Overlays", "Navigation", "Data and media"];

const series = [
    { name: "Ready", values: [18, 12, 11, 9] },
    { name: "In review", values: [4, 3, 2, 5] },
    { name: "Planned", values: [2, 5, 1, 4] },
];

export function ChartStackedBarsDemo(): JSX.Element {
    return (
        <BarChart
            label="Pages of the docs in each group"
            labels={labels}
            series={series}
            orientation="horizontal"
            stacked
            showValues
            height={240}
        />
    );
}
