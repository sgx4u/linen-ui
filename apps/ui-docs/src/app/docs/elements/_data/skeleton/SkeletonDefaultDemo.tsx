import type { JSX } from "react";

import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonDefaultDemo(): JSX.Element {
    return (
        <div
            role="status"
            aria-label="Loading the post"
            className="grid w-full max-w-2xl gap-6 tablet:grid-cols-2"
        >
            <Skeleton shape="block" className="h-48 rounded-xl tablet:h-full" />
            <div className="space-y-6">
                <div className="flex items-center gap-2">
                    <Skeleton shape="circle" className="size-12" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="w-32" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                </div>
                <div className="space-y-3">
                    <Skeleton className="h-6 w-4/5" />
                    <Skeleton />
                    <Skeleton />
                    <Skeleton className="w-2/3" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton shape="rectangle" className="w-28" />
                    <Skeleton shape="rectangle" />
                    <Skeleton shape="square" className="ms-auto" />
                </div>
            </div>
        </div>
    );
}
