"use client";

import type { JSX } from "react";

import { RadialChart } from "@/components/ui/chart";
import { Text } from "@/components/ui/text";

const items = [
    { name: "Design", value: 100 },
    { name: "Pages", value: 82 },
    { name: "Tests", value: 64 },
    { name: "Translations", value: 38 },
];

const average = items.reduce((sum, item) => sum + item.value, 0) / items.length;

export function ChartRadialDemo(): JSX.Element {
    return (
        <RadialChart
            label="Progress of a website"
            items={items}
            max={100}
            formatValue={(value) => `${value}%`}
            height={280}
        >
            <Text className="text-2xl font-semibold">{average}%</Text>
            <Text variant="small">Done</Text>
        </RadialChart>
    );
}
