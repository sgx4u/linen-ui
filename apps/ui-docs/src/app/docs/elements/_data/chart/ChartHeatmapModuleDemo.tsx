import type { JSX } from "react";

import { HeatmapModule } from "@/components/ui/heatmap-module";

export function ChartHeatmapModuleDemo(): JSX.Element {
    return (
        <HeatmapModule
            className="max-w-xl"
            label="Example edits in your docs"
            valueName="edits"
            showValues
            columns={["", "Mon", "Tue", "Wed", "Thu"]}
            rows={[
                ...["Guides", "12", "18", "9", "15"],
                ...["Examples", "7", "21", "14", "11"],
                ...["Changelog", "2", "", "5", "8"],
            ]}
        />
    );
}
