import type { JSX } from "react";

import { PieChart } from "@/components/ui/chart";
import { Text } from "@/components/ui/text";

const items = [
    { name: "Published", value: 64 },
    { name: "In review", value: 18 },
    { name: "Draft", value: 26 },
    { name: "Planned", value: 12 },
];

const total = items.reduce((sum, item) => sum + item.value, 0);

export function ChartDonutDemo(): JSX.Element {
    return (
        <PieChart
            label="Pages by status"
            items={items}
            hole={0.68}
            showLabels
            height={280}
        >
            <Text className="text-2xl font-semibold">{total}</Text>
            <Text variant="small">Pages</Text>
        </PieChart>
    );
}
