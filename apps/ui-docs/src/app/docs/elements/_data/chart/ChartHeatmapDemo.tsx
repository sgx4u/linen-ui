import type { JSX } from "react";

import { Heatmap } from "@/components/ui/chart";

const hours = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00"];

/** Example edits in the docs of an app, by weekday and hour. */
const edits = [
    { day: "Mon", values: [6, 21, 14, 25, 18, 4] },
    { day: "Tue", values: [9, 27, 16, 31, 22, 7] },
    { day: "Wed", values: [7, 24, 12, 29, 26, 9] },
    { day: "Thu", values: [8, 19, 15, 23, 17, 5] },
    { day: "Fri", values: [5, 16, 9, 13, 8, null] },
    { day: "Sat", values: [null, 3, 4, 2, null, null] },
];

export function ChartHeatmapDemo(): JSX.Element {
    return (
        <Heatmap
            className="max-w-xl"
            label="Docs edits by hour"
            valueName="edits"
            rows={edits.map(({ day }) => day)}
            columns={hours}
            values={edits.map(({ values }) => values)}
            showValues
        />
    );
}
