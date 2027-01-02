import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

function RingWithLabel({
    label,
    value,
}: {
    readonly label: string;
    readonly value: number;
}): JSX.Element {
    const almostFull = value >= 80 ? "warn" : "primary";

    return (
        <span className="flex items-center gap-1.5 text-sm tabular-nums">
            <Progress
                shape="ring"
                label={label}
                size="lg"
                value={value}
                variant={value >= 95 ? "danger" : almostFull}
            />
            {value}%
        </span>
    );
}

export function ProgressLabelDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <RingWithLabel label="Space for code" value={41} />
            <RingWithLabel label="Space for fonts" value={80} />
            <RingWithLabel label="Space for pictures" value={96} />
        </div>
    );
}
