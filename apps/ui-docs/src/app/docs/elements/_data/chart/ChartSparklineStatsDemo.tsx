import type { JSX } from "react";

import { Sparkline } from "@/components/ui/chart";
import { Stats, StatsLabel, StatsValue } from "@/components/ui/stats";

/** Example numbers of a docs site for the last ten days. */
const stats = [
    {
        label: "Readers",
        value: "1,284",
        kind: "area",
        color: "var(--tone-2-dark)",
        values: [820, 910, 870, 990, 1040, 980, 1130, 1190, 1150, 1284],
    },
    {
        label: "Pages published",
        value: "36",
        kind: "bar",
        color: "var(--tone-3-dark)",
        values: [2, 5, 3, 6, 4, 1, 3, 5, 4, 3],
    },
    {
        label: "Open comments",
        value: "8",
        kind: "line",
        color: "var(--tone-7-dark)",
        values: [21, 19, 23, 17, 16, 18, 13, 11, 12, 8],
    },
] as const;

export function ChartSparklineStatsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl gap-4 tablet:grid-cols-3">
            {stats.map(({ label, value, kind, color, values }) => (
                <Stats key={label} className="rounded-xl border p-4">
                    <StatsLabel>{label}</StatsLabel>
                    <StatsValue className="tabular-nums">{value}</StatsValue>
                    <Sparkline
                        label={`${label} over the last ten days`}
                        kind={kind}
                        color={color}
                        values={values}
                        showLast
                        className="mt-2 h-10 w-full"
                    />
                </Stats>
            ))}
        </div>
    );
}
