import type { JSX } from "react";

import { Card } from "@/components/ui/card";
import { AreaChart, BarChart, LineChart } from "@/components/ui/chart";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const CARDS = [
    {
        title: "Builds",
        value: "31",
        Chart: AreaChart,
        values: [12, 28, 16, 34, 22, 40, 31],
        color: "var(--tone-2-dark)",
    },
    {
        title: "Slowest check",
        value: "84 s",
        Chart: LineChart,
        values: [96, 104, 88, 112, 92, 90, 84],
        color: "var(--tone-7-dark)",
    },
    {
        title: "Files changed",
        value: "17",
        Chart: BarChart,
        values: [43, 41, 39, 43, 52, 16, 17],
        color: "var(--tone-3-dark)",
    },
];

export function ChartSmallDemo(): JSX.Element {
    return (
        <div className="grid w-full gap-4 desktop:grid-cols-3">
            {CARDS.map(({ title, value, Chart, values, color }) => (
                <Card key={title} className="p-4">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {title} today
                        </p>
                        <p className="text-2xl font-semibold tabular-nums">
                            {value}
                        </p>
                    </div>
                    <Chart
                        label={`${title} this week`}
                        labelHidden
                        labels={labels}
                        series={[{ name: title, values, color }]}
                        showGrid={false}
                        height={120}
                    />
                </Card>
            ))}
        </div>
    );
}
