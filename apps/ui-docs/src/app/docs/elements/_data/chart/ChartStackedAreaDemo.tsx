"use client";

import { type JSX, useState } from "react";

import { AreaChart } from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const labels = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];

const series = [
    { name: "Docs", values: [120, 180, 210, 260, 310, 340, 420] },
    { name: "Examples", values: [160, 170, 200, 190, 230, 220, 250] },
    { name: "Guides", values: [20, 40, 50, 90, 120, 160, 190] },
];

export function ChartStackedAreaDemo(): JSX.Element {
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
            <AreaChart
                label="Pages of a project, by kind"
                labels={labels}
                series={series}
                stacked={isShare ? "percent" : true}
                height={280}
            />
        </div>
    );
}
