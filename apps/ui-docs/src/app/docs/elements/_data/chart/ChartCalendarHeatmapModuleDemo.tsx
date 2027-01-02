import type { JSX } from "react";

import { CalendarHeatmapModule } from "@/components/ui/heatmap-module";

export function ChartCalendarHeatmapModuleDemo(): JSX.Element {
    return (
        <CalendarHeatmapModule
            className="w-fit max-w-full"
            label="Components added each day to your app"
            valueName="components"
            start="2026-10-01"
            end="2026-12-31"
            dates={[
                ...["2026-10-05", "2026-10-07", "2026-10-14", "2026-10-22"],
                ...["2026-11-03", "2026-11-04", "2026-11-12", "2026-11-19"],
                ...["2026-12-01", "2026-12-02", "2026-12-10", "2026-12-16"],
            ]}
            values={[
                ...["6", "3", "2", "4"],
                ...["1", "5", "3", "2"],
                ...["4", "6", "1", "3"],
            ]}
        />
    );
}
