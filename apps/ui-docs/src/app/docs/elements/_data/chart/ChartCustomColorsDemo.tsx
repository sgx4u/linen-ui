import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const series = [
    {
        name: "Passed",
        values: [186, 205, 237, 173, 209, 114],
        color: "var(--success-dark)",
    },
    {
        name: "Failed",
        values: [22, 41, 18, 34, 12, 6],
        color: "var(--danger-dark)",
    },
];

export function ChartCustomColorsDemo(): JSX.Element {
    return (
        <BarChart
            label="Checks passed and failed"
            labels={labels}
            series={series}
            showValues
            height={280}
        />
    );
}
