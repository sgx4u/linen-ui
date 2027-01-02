import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const labels = ["Button", "Card", "Dialog", "Select", "Table"];

const series = [
    { name: "Desktop", values: [92, 64, 48, 71, 58] },
    { name: "Phone", values: [74, 81, 39, 52, 23] },
];

export function ChartGroupedDemo(): JSX.Element {
    return (
        <BarChart
            label="Times each element was opened today"
            labels={labels}
            series={series}
            height={280}
        />
    );
}
