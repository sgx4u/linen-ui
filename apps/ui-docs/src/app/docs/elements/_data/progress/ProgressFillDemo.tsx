import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

const FILLS = [
    { fill: "solid", name: "Solid" },
    { fill: "striped", name: "Striped" },
    { fill: "gradient", name: "Gradient" },
    { fill: "shine", name: "Shine" },
] as const;

export function ProgressFillDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xs grid-cols-[auto_1fr] items-center gap-4 text-sm">
            {FILLS.map(({ fill, name }) => (
                <div key={fill} className="contents">
                    <span>{name}</span>
                    <Progress value={70} fill={fill} size="lg" label={name} />
                </div>
            ))}
            <span>Slide</span>
            <Progress indeterminate fill="slide" size="lg" label="Slide" />
        </div>
    );
}
