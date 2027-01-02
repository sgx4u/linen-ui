import type { JSX } from "react";

import { AreaChart } from "@/components/ui/chart";

const labels = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
];

const series = [
    {
        name: "This year",
        values: [
            420, 510, 640, 590, 720, 860, 810, 940, 1080, 1020, 1190, 1340,
        ],
    },
    {
        name: "Last year",
        values: [180, 220, 260, 340, 310, 390, 450, 430, 520, 560, 610, 680],
    },
];

export function ChartAreaDemo(): JSX.Element {
    return (
        <AreaChart
            label="Pages built this year and last year"
            labels={labels}
            series={series}
            height={280}
        />
    );
}
