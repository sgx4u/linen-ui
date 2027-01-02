import type { JSX } from "react";

import { BarChart } from "@/components/ui/chart";

const data = [
    { label: "Button", value: 314 },
    { label: "Text", value: 286 },
    { label: "Card", value: 203 },
    { label: "Dropdown Menu", value: 148 },
    { label: "Dialog", value: 117 },
    { label: "Tabs", value: 92 },
    { label: "Color Picker", value: 41 },
];

export function ChartBarHorizontalDemo(): JSX.Element {
    return (
        <BarChart
            label="Elements used most in a project"
            labels={data.map((element) => element.label)}
            series={[
                {
                    name: "Places",
                    values: data.map((element) => element.value),
                },
            ]}
            orientation="horizontal"
            showValues
            height={320}
        />
    );
}
