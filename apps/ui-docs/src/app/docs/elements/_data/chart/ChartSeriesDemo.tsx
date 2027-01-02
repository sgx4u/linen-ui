"use client";

import { type JSX, useState } from "react";

import { Card } from "@/components/ui/card";
import { BarChart } from "@/components/ui/chart";

const days = Array.from({ length: 14 }, (_, index) => `Dec ${index + 1}`);

const SERIES = [
    {
        name: "Desktop",
        color: "var(--tone-2-dark)",
        values: [31, 42, 28, 55, 47, 19, 22, 58, 63, 51, 49, 70, 26, 30],
    },
    {
        name: "Phone",
        color: "var(--tone-7-dark)",
        values: [18, 25, 33, 21, 38, 44, 47, 29, 31, 40, 36, 28, 52, 57],
    },
];

/** Adds the numbers of a series. */
function getTotal(values: Array<number>): number {
    return values.reduce((sum, value) => sum + value, 0);
}

export function ChartSeriesDemo(): JSX.Element {
    const [name, setName] = useState("Desktop");
    const chosen = SERIES.find((series) => series.name === name);

    return (
        <Card className="w-full max-w-2xl gap-0 p-0">
            <div className="grid grid-cols-2 border-b">
                {SERIES.map((series) => (
                    <button
                        key={series.name}
                        type="button"
                        aria-pressed={series.name === name}
                        onClick={() => setName(series.name)}
                        className="cursor-pointer px-6 py-4 text-start transition-colors first:rounded-ss-xl last:rounded-se-xl hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-pressed:bg-muted-light [&+&]:border-s"
                    >
                        <span className="block text-xs text-muted-foreground">
                            {series.name}
                        </span>
                        <span className="text-2xl font-semibold tabular-nums">
                            {getTotal(series.values)}
                        </span>
                    </button>
                ))}
            </div>
            <div className="p-6">
                <BarChart
                    key={name}
                    label={`Pages opened on a ${name.toLowerCase()}`}
                    labels={days}
                    series={chosen === undefined ? [] : [chosen]}
                    height={220}
                />
            </div>
        </Card>
    );
}
