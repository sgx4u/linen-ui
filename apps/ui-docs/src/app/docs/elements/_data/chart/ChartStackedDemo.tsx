"use client";

import { type JSX, useState } from "react";

import { BarChart } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const series = [
    { name: "New", values: [14, 18, 9, 22, 16, 5, 4] },
    { name: "Changed", values: [21, 12, 17, 15, 24, 8, 6] },
    { name: "Fixed", values: [8, 11, 13, 6, 12, 3, 7] },
];

export function ChartStackedDemo(): JSX.Element {
    const [isShare, setIsShare] = useState(false);

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <ToggleGroup
                label="Numbers"
                size="sm"
                value={[isShare ? "share" : "count"]}
                onValueChange={([value]) => {
                    if (value !== undefined) setIsShare(value === "share");
                }}
            >
                <ToggleGroupItem value="count">Count</ToggleGroupItem>
                <ToggleGroupItem value="share">Share</ToggleGroupItem>
            </ToggleGroup>
            <BarChart
                label="Files touched this week"
                labels={labels}
                series={series}
                stacked={isShare ? "percent" : true}
                showValues={!isShare}
                height={280}
            />
        </div>
    );
}
