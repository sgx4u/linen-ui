"use client";

import { type JSX, useState } from "react";

import { LineChart } from "@/components/ui/chart";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const series = [{ name: "Builds", values: [12, 28, 16, 34, 22, 40, 31] }];

const CURVES = ["smooth", "linear", "step"] as const;

export function ChartCurvesDemo(): JSX.Element {
    const [curve, setCurve] = useState<(typeof CURVES)[number]>("smooth");
    const [showDots, setShowDots] = useState(true);

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
                <ToggleGroup
                    label="Line"
                    size="sm"
                    value={[curve]}
                    onValueChange={(value) => {
                        const next = CURVES.find((name) => name === value[0]);
                        if (next !== undefined) setCurve(next);
                    }}
                >
                    {CURVES.map((name) => (
                        <ToggleGroupItem
                            key={name}
                            value={name}
                            className="capitalize"
                        >
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <Switch
                    label="Dots"
                    checked={showDots}
                    onCheckedChange={setShowDots}
                />
            </div>
            <LineChart
                key={curve}
                label="Builds each day"
                labels={labels}
                series={series}
                curve={curve}
                showDots={showDots}
                height={260}
            />
        </div>
    );
}
