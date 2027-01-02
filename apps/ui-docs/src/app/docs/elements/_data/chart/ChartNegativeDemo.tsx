import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

const series = [
    { name: "Added", values: [42, 58, 31, 66, 24, 73, 48, 60] },
    { name: "Removed", values: [-18, -12, -44, -20, -39, -16, -52, -27] },
];

export function ChartNegativeDemo(): JSX.Element {
    return (
        <BarChart
            label="Files added and removed each month"
            labels={labels}
            series={series}
            stacked
            height={280}
        />
    );
}
