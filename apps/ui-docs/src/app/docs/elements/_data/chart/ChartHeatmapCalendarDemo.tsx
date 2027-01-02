import type { JSX } from "react";

import { CalendarHeatmap } from "@/components/ui/chart";

/** Example edits of an imaginary writer: quiet weekends and a few busy days. */
const days = Array.from({ length: 181 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 0, 1 + index));
    const weekend = date.getUTCDay() % 6 === 0;
    const busy = (index * 37 + Math.floor(index / 7) * 11) % 13;

    return {
        date: date.toISOString().slice(0, 10),
        value: weekend ? Math.max(0, busy - 9) : Math.max(0, busy - 2),
    };
});

export function ChartHeatmapCalendarDemo(): JSX.Element {
    return (
        <CalendarHeatmap
            className="w-fit max-w-full"
            label="Pages edited each day in your docs"
            valueName="edits"
            days={days}
        />
    );
}
