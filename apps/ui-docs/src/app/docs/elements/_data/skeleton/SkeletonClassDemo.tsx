import type { JSX } from "react";

export function SkeletonClassDemo(): JSX.Element {
    return (
        <div
            role="status"
            aria-label="Loading the preview"
            className="grid w-full max-w-md grid-cols-3 gap-4"
        >
            <div className="col-span-3 h-32 shimmer-box rounded-xl" />
            <div className="h-16 shimmer-box rounded-md" />
            <div className="h-16 shimmer-box rounded-md" />
            <div className="h-16 shimmer-box rounded-md" />
        </div>
    );
}
