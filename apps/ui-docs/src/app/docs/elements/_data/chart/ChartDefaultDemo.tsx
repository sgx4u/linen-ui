"use client";

import { type JSX, useState } from "react";

import { BarChart } from "@/components/ui/chart";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The pages built on each day of April. */
const pages = [
    399, 290, 439, 369, 405, 323, 226, 292, 348, 180, 235, 323, 515, 426, 277,
    322, 248, 376, 514, 493, 340, 441, 383, 498, 334, 253, 416, 451, 276, 355,
];

const ranges = [
    { days: 7, name: "7 days" },
    { days: 14, name: "14 days" },
    { days: 30, name: "30 days" },
];

export function ChartDefaultDemo(): JSX.Element {
    const [days, setDays] = useState(30);
    const values = pages.slice(-days);
    const total = values.reduce((sum, value) => sum + value, 0);

    return (
        <div className="flex w-full flex-col gap-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                    <Text variant="small">Pages built</Text>
                    <Text className="text-2xl font-semibold">
                        {total.toLocaleString("en")}
                    </Text>
                </div>
                <ToggleGroup
                    label="Days to show"
                    size="sm"
                    value={[String(days)]}
                    onValueChange={([value]) => {
                        // Pressing the chosen one again keeps it.
                        if (value) setDays(Number(value));
                    }}
                >
                    {ranges.map((range) => (
                        <ToggleGroupItem
                            key={range.days}
                            value={String(range.days)}
                        >
                            {range.name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>

            <BarChart
                key={days}
                label="Pages built each day"
                labelHidden
                labels={values.map(
                    (_, index) => `Apr ${pages.length - days + index + 1}`,
                )}
                series={[{ name: "Pages", values }]}
                height={280}
            />
        </div>
    );
}
