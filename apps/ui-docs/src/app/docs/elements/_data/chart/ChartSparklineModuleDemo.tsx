import type { JSX } from "react";

import { SparklineModule } from "@/components/ui/heatmap-module";

export function ChartSparklineModuleDemo(): JSX.Element {
    return (
        <p className="text-sm">
            Example edits in your docs{" "}
            <SparklineModule
                label="Example edits in your docs went from 4 to 21 in eight days"
                values={["4", "9", "7", "12", "10", "16", "14", "21"]}
                showLast
            />
        </p>
    );
}
