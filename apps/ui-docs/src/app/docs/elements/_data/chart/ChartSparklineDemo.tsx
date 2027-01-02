import type { JSX } from "react";

import { Sparkline } from "@/components/ui/chart";

export function ChartSparklineDemo(): JSX.Element {
    return (
        <div className="flex max-w-md flex-col gap-3 text-sm">
            <p>
                Visits to your docs{" "}
                <Sparkline
                    label="Visits went up over ten days"
                    values={[12, 18, 15, 22, 19, 27, 24, 31, 29, 36]}
                    showLast
                />{" "}
                tripled in ten days.
            </p>
            <p>
                Search time{" "}
                <Sparkline
                    label="Search time moved between 42 and 80 milliseconds"
                    kind="area"
                    color="var(--tone-7-dark)"
                    values={[64, 71, 80, 66, 58, 61, 42, 49, 45, 52]}
                    showHigh
                    showLow
                />{" "}
                reached its lowest point near the end.
            </p>
            <p>
                Comments resolved minus opened{" "}
                <Sparkline
                    label="Balance of comments, above and below zero"
                    kind="bar"
                    color="var(--tone-3-dark)"
                    values={[5, -2, 4, -6, -1, 2, 7]}
                    showLast
                />{" "}
                ended the week ahead.
            </p>
        </div>
    );
}
