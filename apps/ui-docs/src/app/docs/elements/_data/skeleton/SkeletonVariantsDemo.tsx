import type { JSX } from "react";

import { Skeleton } from "@/components/ui/skeleton";

const animations = ["pulse", "wave", "none"] as const;

export function SkeletonVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl gap-4 mobile:grid-cols-3">
            {animations.map((animation) => (
                <div key={animation} className="space-y-3">
                    <Skeleton
                        shape="block"
                        animation={animation}
                        className="rounded-xl"
                    />
                    <div className="flex items-center gap-2">
                        <Skeleton shape="circle" animation={animation} />
                        <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton animation={animation} />
                            <Skeleton
                                animation={animation}
                                className="h-3 w-2/3"
                            />
                        </div>
                    </div>
                    <p className="text-center text-sm text-muted-foreground capitalize">
                        {animation}
                    </p>
                </div>
            ))}
        </div>
    );
}
