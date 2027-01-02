import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

const SIZES = [
    { size: "sm", name: "Small", value: 40 },
    { size: "md", name: "Medium", value: 60 },
    { size: "lg", name: "Large", value: 80 },
] as const;

export function ProgressSizesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xs grid-cols-[auto_1fr] items-center gap-4 text-sm">
            {SIZES.map(({ size, name, value }) => (
                <div key={size} className="contents">
                    <span>{name}</span>
                    <Progress value={value} size={size} label={name} />
                </div>
            ))}
        </div>
    );
}
