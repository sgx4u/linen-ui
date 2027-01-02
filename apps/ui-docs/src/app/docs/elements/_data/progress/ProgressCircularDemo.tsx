import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

export function ProgressCircularDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <Progress shape="ring" value={25} size="sm" label="Pages written" />
            <Progress shape="ring" value={60} label="Components added" />
            <Progress
                shape="ring"
                value={90}
                size="lg"
                variant="success"
                label="Checks passed"
            />
            <Progress
                shape="ring"
                indeterminate
                size="lg"
                label="Looking for updates"
            />
            {/* A ring follows the text size, so bigger text makes it bigger. */}
            <div className="relative">
                <Progress
                    shape="ring"
                    value={75}
                    size="lg"
                    variant="secondary"
                    label="Theme ready"
                    className="text-5xl"
                />
                <span className="absolute inset-0 flex items-center justify-center font-medium tabular-nums">
                    75%
                </span>
            </div>
        </div>
    );
}
