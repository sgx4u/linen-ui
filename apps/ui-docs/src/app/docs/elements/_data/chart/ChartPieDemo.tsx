import type { JSX } from "react";

import { PieChart } from "@/components/ui/chart";

const items = [
    { name: "Components", value: 275 },
    { name: "Pages", value: 200 },
    { name: "Styles", value: 187 },
    { name: "Tests", value: 173 },
    { name: "Other", value: 90 },
];

export function ChartPieDemo(): JSX.Element {
    return (
        <PieChart
            items={items}
            label="Files of a project"
            showLabels
            height={280}
        />
    );
}
