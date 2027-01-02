import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

export function ProgressDefaultDemo(): JSX.Element {
    return (
        <div className="w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between gap-2">
                <span className="font-medium">Adding components</span>
                <span className="tabular-nums">60%</span>
            </div>
            <Progress value={60} label="Adding components" />
        </div>
    );
}
