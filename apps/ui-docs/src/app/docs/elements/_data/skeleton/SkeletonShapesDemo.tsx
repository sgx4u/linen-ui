import type { JSX } from "react";

import { Skeleton } from "@/components/ui/skeleton";

const shapes = [
    { shape: "circle" },
    { shape: "square" },
    { shape: "rectangle" },
    { shape: "line", className: "w-40" },
    { shape: "block", className: "w-40" },
] as const;

export function SkeletonShapesDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end justify-center gap-4">
            {shapes.map((item) => (
                <div
                    key={item.shape}
                    className="flex flex-col items-center gap-1.5"
                >
                    <Skeleton {...item} />
                    <span className="text-sm text-muted-foreground capitalize">
                        {item.shape}
                    </span>
                </div>
            ))}
        </div>
    );
}
